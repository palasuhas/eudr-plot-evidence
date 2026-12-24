/**
 * PURPOSE
 *
 *   The lookup's map is costly to build: it fetches its style, tiles and fonts again and loses what
 *   the person drew. It must be built once and then kept while the person types, looks up, widens
 *   the result and switches ways. This counts how many maps the page builds while the lookup is
 *   used, so a change to how the page re-renders (the React Compiler, plan 13, task 6) cannot
 *   quietly rebuild it.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/map-rebuild-browser.mjs
 *   - The lookup's answers are made up (./fixtures/plot-answer.mjs), so no outside map is asked.
 *   - Fails if, after the first result's map appears, any of these builds another: the box typed
 *     in, the radius changed, Expand and Shrink, Draw on map, the "How to draw" note opened, and
 *     the window resized.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   A map is counted by its canvas: MapLibre adds one `canvas.maplibregl-canvas` per map it builds,
 *   and a MutationObserver installed before the page's own code counts each one added. Run in
 *   scripts/shoot.mjs's sealed headless Chrome, torn down by process id.
 *
 * → ../src/components/PlotMap.tsx, ../src/components/PlotLookup.tsx, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { withServer, withChrome, WATCH_ERRORS, CODE_READ } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'

const PORTS = { server: 3196, chrome: 9396 }
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const COUNT_MAPS = `window.__maps = 0; new MutationObserver((changes) => { for (const change of changes) for (const node of change.addedNodes)
  if (node.nodeType === 1) window.__maps += (node.matches('canvas.maplibregl-canvas') ? 1 : 0) + node.querySelectorAll('canvas.maplibregl-canvas').length
}).observe(document, { childList: true, subtree: true })`
const set = (name, value) => `(() => { const box = document.querySelector('form[data-intake] [name="${name}"]'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, ${JSON.stringify(value)}); box.dispatchEvent(new Event('input', { bubbles: true })) })()`
const LOOK_UP = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent && !b.disabled)`
const PANE = 'aside[data-result-pane]'

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    await page.onNewDocument(COUNT_MAPS)
    await fakeAnswers(page)
    await page.go(`${base}/lookup`)
    await page.wait("document.querySelector('main[data-start] form[data-intake=coordinates]')")
    const steps = []
    const step = async (name, act) => {
      await act()
      await sleep(600)
      steps.push([name, await page.run('window.__maps')])
    }
    await step('a circle looked up', async () => {
      await page.run(set('coordinates', '-9.905, -63.005'))
      await page.run(set('radius', '600'))
      await page.wait(CODE_READ)
      await page.run(`${LOOK_UP}.click()`)
      await page.wait(`document.querySelector('${PANE} [data-plot-answer]') && document.querySelector('[data-map-ready] canvas')`, { timeout: 30_000 })
    })
    await step('the box typed in', () => page.run(set('coordinates', '-9.905, -63.006')))
    await step('the radius changed', () => page.run(set('radius', '700')))
    await step('Change plot', () => page.run(`document.querySelector('[data-change-plot]').click()`))
    await step('the form put away', () => page.run(`document.querySelector('[data-change-plot]').click()`))
    await step('Draw on map', () => page.run("document.querySelector('[data-change-plot]').click(); document.querySelector('input[name=way][value=draw]').click()"))
    await step('the How to draw note', () => page.run(`document.querySelector('.area-map [aria-label="How to draw"]').click()`))
    await step('the window resized', () => page.resize(1100, 800))
    // The first result builds its maps (two canvases on 2026-11-27, before the compiler); every
    // later step must build none.
    const [first, ...rest] = steps.map(([, maps]) => maps)
    assert.ok(first >= 1, `no map built for the first result: ${JSON.stringify(steps)}`)
    assert.ok(rest.every((maps) => maps === first), `a map was built again: ${JSON.stringify(steps)}`)
    assert.deepEqual(await page.run('window.__errors'), [], 'no script error')
    console.log(`ok   ${first} map canvases built for the first result and none after, through ${steps.slice(1).map(([name]) => name).join(', ')}`)
  }, { port: PORTS.chrome, width: 1440, height: 900 })
}, { port: PORTS.server })
