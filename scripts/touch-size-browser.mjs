/**
 * PURPOSE
 *
 *   Under a finger the lookup's controls are 36 pixels tall and its drawing toggles square, so a
 *   switch's knob no longer reads as a tall box round a small glyph (owner, 2026-11-22, plan 10
 *   task 13). This measures every control a person can press on the lookup, the result included,
 *   and that a mouse still gets the smaller sizes it had.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/touch-size-browser.mjs
 *   - Under touch at 390 and 768 pixels wide: the start page, Draw on map, and a plot's result,
 *     every button and switch 36 tall; the drawing tools 36 square. The map's own zoom buttons
 *     are MapLibre's 29, not held to 36; a glyph button in the result is the app's 32 or 36 square.
 *   - With a mouse at 1440: the switches' knobs 28 and the drawing tools 28 square, as before.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Touch is the DevTools Protocol's touch emulation, which makes `(pointer: coarse)` match. The
 *   lookups are answered with ./fixtures/plot-answer.mjs. Sizes are rounded to whole pixels.
 *
 * → ../src/components/LookupWorkspace.module.css, ../src/components/PlotChat.module.css
 */
import assert from 'node:assert/strict'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'

const PORTS = { server: 3177, chrome: 9377 }
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
/** Every visible control in the page's main area or an open dialog: its name, width and height.
 *  A field is measured by its frame, the label round it, as a person sees it. */
const CONTROLS = `JSON.stringify([...document.querySelectorAll('main :is(button, label:has(> input[type=radio]), form[data-intake] > label:not(:has(textarea)), select), dialog[open] :is(button, select)')]
  .filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden], .sr-only, .maplibregl-ctrl-attrib'))
  .map((e) => { const r = e.getBoundingClientRect(); return [(e.getAttribute('aria-label') || e.innerText || e.name || '').trim().slice(0, 30), Math.round(r.width), Math.round(r.height), !!e.closest('[role=toolbar] [class*=modeTools]'), e.matches('button') && !e.innerText.trim() && !e.closest('[role=toolbar]')] })
  .filter(([, w, h]) => w && h))`
/* Not held to 36: the map's own zoom buttons, MapLibre's 29, and a link inside a sentence, which
 * WCAG 2.5.8 exempts. */
const MAP_ZOOM = ['Zoom in', 'Zoom out', 'Swap latitude and longitude']

function check(controls, where) {
  const held = controls.filter(([name]) => !MAP_ZOOM.includes(name))
  // A glyph button (the result's close, a source's note, and the radius box's plus and minus, which
  // sit inside the 36-pixel box: plan 13, Q1) keeps the app's glyph square, 32 to 36. Everything
  // else is 36 tall.
  const off = held.filter(([, width, height, , glyph]) => glyph ? !(width === height && height >= 32 && height <= 36) : height !== 36)
  assert.deepEqual(off, [], `${where}: controls not 36 tall, or a glyph not square`)
  const tools = held.filter(([, , , tool]) => tool)
  for (const [name, width] of tools) assert.equal(width, 36, `${where}: the ${name} tool is ${width} wide, not square`)
  return held.length
}

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    await fakeAnswers(page)
    await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
    for (const width of [390, 768]) {
      await page.resize(width, 844)
      await page.go(`${base}/lookup`)
      await page.wait(`matchMedia('(pointer: coarse)').matches && document.querySelector('main[data-start] form[data-intake]')`)
      let counted = check(JSON.parse(await page.run(CONTROLS)), `${width}, start page`)
      await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
      await page.wait(`document.querySelector('[data-plot-map] canvas')`, { timeout: 30_000 })
      await sleep(800)
      counted += check(JSON.parse(await page.run(CONTROLS)), `${width}, Draw on map`)
      // A plot's result, by a circle typed in the Coordinates box.
      await page.run(`document.querySelector('input[name=way][value=coordinates]').click()`)
      await page.wait(`document.querySelector('main[data-start] form[data-intake=coordinates] [name=coordinates]')`)
      await page.run(`(() => { const set = (name, value) => { const box = document.querySelector('form[data-intake] [name="' + name + '"]'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }; set('coordinates', '-9.905, -63.005'); set('radius', '600') })()`)
      await page.run(`[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent && !b.disabled).click()`)
      await page.wait(`document.querySelector('[data-plot-answer] [data-line=hansen] table')`, { timeout: 30_000 })
      await sleep(800)
      counted += check(JSON.parse(await page.run(CONTROLS)), `${width}, a plot's result`)
      console.log(`ok   under touch at ${width}: ${counted} controls on the start page, Draw on map and a result, every one 36 tall, the drawing tools square`)
    }
    await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: false })
    await page.resize(1440, 900)
    await page.go(`${base}/lookup`)
    await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
    await page.wait(`document.querySelector('[data-plot-map] canvas')`, { timeout: 30_000 })
    const mouse = JSON.parse(await page.run(`JSON.stringify([...document.querySelectorAll('.area-ways label, [role=toolbar] [aria-pressed]')].map((e) => [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height), e.matches('button')]))`))
    for (const [w, h, tool] of mouse) assert.ok(h === 28 && (!tool || w === 28), `with a mouse a knob is ${w} by ${h}, not 28 tall${tool ? ' and square' : ''}`)
    console.log(`ok   with a mouse at 1440 the ${mouse.length} knobs keep their 28 pixels, the tools square`)
    assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
  }, { port: PORTS.chrome, width: 390, height: 844 })
}, { port: PORTS.server })
