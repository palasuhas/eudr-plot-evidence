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
  assert.equal(await page.run('window.__gps'), 0, 'no location request')
  assert.deepEqual(await page.run('window.__errors'), [])
  console.log('PASS empty focus disabled, initial layer fold, toggle, return-to-plot, no geolocation')
}, { port: 9466 }), { port: 3266 })
