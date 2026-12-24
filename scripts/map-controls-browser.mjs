/**
 * PURPOSE
 *
 *   Checks, in a real browser, the two buttons floating on the map: the forest-cover layer, which
 *   shows its panel briefly and then folds to an icon, and "Zoom to plot", which brings the plot
 *   back into view after a person has zoomed away. Neither ever asks for the device's location.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/map-controls-browser.mjs [folder for pictures]
 *   - The lookup's answer is a fixture; nothing needs .env.local.
 *   - Checks: Zoom to plot is off with nothing drawn and on once a corner is; the layer panel folds
 *     by itself; turning the layer off sticks; after zooming far out, Zoom to plot puts the plot's
 *     area tag back inside the map without turning the layer back on; no location request.
 *   - MapLibre's zoom buttons, their box, the credit and its i take the app's surface and ink in all
 *     four palettes, light and dark, and the forest button's hover stays solid (plan 12, P12-3,
 *     P12-4, P12-13). The credit's i stays in the map's corner, closed and opened, and the opened
 *     credit stays clear of the drawing bar (P12-6).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The page's geolocation calls are replaced before load and counted in `window.__gps`.
 *   Not in `npm test`: it needs a build and Chrome.
 *
 * → ../src/components/PlotMap.tsx, ../src/lib/map-focus.ts
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'

const SHOTS = process.argv[2]
const PLOT = '-9.900, -63.000\n-9.900, -62.991\n-9.909, -62.991'
const ZOOM = `document.querySelector('[data-zoom-to-plot]')`

await withServer((origin) => withChrome(async (page) => {
  await page.onNewDocument(WATCH_ERRORS)
  await page.onNewDocument(`window.__gps = 0
    navigator.geolocation.getCurrentPosition = () => { window.__gps++ }
    navigator.geolocation.watchPosition = () => { window.__gps++ }`)
  await fakeAnswers(page)

  /* Drawing: off with nothing drawn, on once a corner is placed. */
  await page.go(origin + '/lookup')
  await page.run(`document.querySelector('[name=way][value=draw]').click()`)
  await page.wait(`document.querySelector('[data-map-ready]')`, { timeout: 30000 })
  assert.equal(await page.run(`${ZOOM}.disabled`), true, 'nothing to zoom to yet')
  const centre = await page.run(`(() => {
    const r = document.querySelector('[data-plot-map]').getBoundingClientRect()
    return [r.x + r.width / 2, r.y + r.height / 2]
  })()`)
  await page.press(...centre)
  await page.wait(`!${ZOOM}.disabled`)
  await page.run(`${ZOOM}.click()`)

  /* A looked-up plot: the layer panel folds by itself, and turning the layer off sticks. */
  await page.go(origin + '/lookup')
  await page.run(`(() => {
    const box = document.querySelector('textarea')
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(PLOT)})
    box.dispatchEvent(new Event('input', { bubbles: true }))
  })()`)
  await page.run(`document.querySelector('form[data-intake] [data-look-up]').click()`)
  await page.wait(`document.querySelector('[data-area-tag]') && document.querySelector('[data-layer-toggle]')`, { timeout: 30000 })
  await page.wait(`!document.querySelector('[data-layer-panel]:popover-open')`, { timeout: 7000 })
  await page.run(`document.querySelector('[data-layer-toggle]').click()`)
  await page.wait(`!!document.querySelector('[data-layer-panel]:popover-open')`)
  await page.run(`document.querySelector('[data-layer-panel] input').click()`)
  assert.equal(await page.run(`document.querySelector('[data-forest-baseline]').dataset.forestBaseline`), 'hidden')
  await page.key('Escape')

  /* Zoomed far out, Zoom to plot brings the plot back, and the layer stays off. */
  for (let i = 0; i < 9; i++) await page.run(`document.querySelector('.maplibregl-ctrl-zoom-out').click()`)
  await page.run(`${ZOOM}.click()`)
  await page.wait(`(() => {
    const tag = document.querySelector('[data-area-tag]').getBoundingClientRect()
    const map = document.querySelector('[data-plot-map]').getBoundingClientRect()
    return tag.left >= map.left && tag.right <= map.right && tag.top >= map.top && tag.bottom <= map.bottom
  })()`)
  await page.run(`document.querySelector('[data-layer-toggle]').click()`)
  assert.equal(await page.run(`document.querySelector('[data-layer-panel] input').checked`), false, 'zooming keeps the layer choice')
  await page.key('Escape')
  if (SHOTS) await page.shot(path.join(SHOTS, 'map-controls.png'))

  /* MapLibre's controls in the app's colours in every palette and mode, and a hover that stays
   * solid, so the forest button never shows the map through it (plan 12, P12-3, P12-4, P12-13). */
  const looks = `(() => {
    const css = (el, p) => getComputedStyle(el)[p]
    const surface = css(document.querySelector('[data-zoom-to-plot]'), 'backgroundColor')
    const ink = css(document.querySelector('[data-zoom-to-plot]'), 'color')
    return JSON.stringify({
      surface, ink,
      group: css(document.querySelector('.maplibregl-ctrl-group'), 'backgroundColor'),
      credit: css(document.querySelector('.maplibregl-ctrl-attrib'), 'backgroundColor'),
      plus: css(document.querySelector('.maplibregl-ctrl-zoom-in .maplibregl-ctrl-icon'), 'backgroundColor'),
      plusMask: css(document.querySelector('.maplibregl-ctrl-zoom-in .maplibregl-ctrl-icon'), 'maskImage'),
      i: css(document.querySelector('.maplibregl-ctrl-attrib-button'), 'backgroundColor'),
      hovered: css(document.querySelector('[data-layer-toggle]'), 'backgroundColor'),
    })
  })()`
  const [hx, hy] = await page.run(`(() => { const r = document.querySelector('[data-layer-toggle]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })()`)
  await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: hx, y: hy })
  for (const palette of ['moss', 'eucalyptus', 'pine', 'fog']) {
    for (const mode of ['light', 'dark']) {
      await page.run(`document.documentElement.setAttribute('data-theme', '${mode}'); ${palette === 'moss' ? `document.documentElement.removeAttribute('data-palette')` : `document.documentElement.setAttribute('data-palette', '${palette}')`}`)
      /* The app's map buttons fade their colours as every shared button does (ui.ts MAP_GLYPH), so
       * a colour is read once each fade has ended, not halfway through it. Fades only: the loading
       * ring turns for ever (plan 14, task 5). */
      await page.run(`Promise.all(document.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished)).then(() => true)`)
      const seen = JSON.parse(await page.run(looks))
      const where = `${palette} ${mode}`
      assert.equal(seen.group, seen.surface, `${where}: the zoom buttons' box is not the surface`)
      assert.equal(seen.credit, seen.surface, `${where}: the credit is not the surface`)
      assert.equal(seen.plus, seen.ink, `${where}: the plus is not drawn in the ink`)
      assert.equal(seen.i, seen.ink, `${where}: the credit's i is not drawn in the ink`)
      assert.match(seen.plusMask, /^url\(/, `${where}: the plus is MapLibre's fixed picture`)
      assert.doesNotMatch(seen.hovered, /rgba|\/ 0\.\d|, 0\.\d+\)$/, `${where}: the forest button turns see-through on hover (${seen.hovered})`)
      assert.notEqual(seen.hovered, seen.surface, `${where}: the forest button shows no hover`)
    }
  }
  await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 })
  console.log('ok   the zoom buttons, the credit and its i take each palette\'s colours; hover stays solid')

  /* The credit's i stays in the map's corner, open or closed, and the opened credit stays clear of
   * the drawing bar (plan 12, P12-6). */
  // Wide enough that the map beside the result has room for the credit next to the drawing bar.
  await page.resize(1440, 900)
  await page.run(`document.querySelector('[data-change-plot]').click()`)
  await page.run(`document.querySelector('[name=way][value=draw]').click()`)
  await page.wait(`document.querySelector('[data-draw-toolbar]')`)
  const corner = `(() => {
    const map = document.querySelector('[data-plot-map]').getBoundingClientRect()
    const i = document.querySelector('.maplibregl-ctrl-attrib-button').getBoundingClientRect()
    const credit = document.querySelector('.maplibregl-ctrl-attrib').getBoundingClientRect()
    const bar = document.querySelector('[data-draw-toolbar]').getBoundingClientRect()
    return JSON.stringify({ right: map.right - i.right, bottom: map.bottom - i.bottom, overlap: credit.left < bar.right && credit.top < bar.bottom && credit.bottom > bar.top })
  })()`
  for (const open of [false, true]) {
    await page.run(`(() => { const d = document.querySelector('.maplibregl-ctrl-attrib'); if (d.classList.contains('maplibregl-compact-show') !== ${open}) d.querySelector('.maplibregl-ctrl-attrib-button').click() })()`)
    await page.wait(`document.querySelector('.maplibregl-ctrl-attrib').classList.contains('maplibregl-compact-show') === ${open}`)
    const at = JSON.parse(await page.run(corner))
    assert.ok(at.right >= 0 && at.right <= 16 && at.bottom >= 0 && at.bottom <= 16, `the credit's i is ${at.right}px from the right and ${at.bottom}px from the bottom (${open ? 'open' : 'closed'})`)
    assert.equal(at.overlap, false, `the ${open ? 'opened' : 'closed'} credit runs under the drawing bar`)
  }
  if (SHOTS) await page.shot(path.join(SHOTS, 'map-credit-open.png'))
  console.log('ok   the credit\'s i stays in the corner, and the opened credit stays clear of the drawing bar')
  assert.equal(await page.run('window.__gps'), 0, 'no location request')
  assert.deepEqual(await page.run('window.__errors'), [])
  console.log('PASS empty focus disabled, initial layer fold, toggle, return-to-plot, no geolocation')
}, { port: 9466 }), { port: 3266 })
