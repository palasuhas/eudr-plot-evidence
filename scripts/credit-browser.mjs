/**
 * PURPOSE
 *
 *   The map's credit names whose maps are under the plot, so it must be there when the map
 *   appears; it then folds behind its i button so it stops covering the map (owner, P10D-11). This
 *   checks both, and that a person who opens it again keeps it open.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/credit-browser.mjs
 *   - The credit is open a second after the map appears, and folds about 5 seconds after the map
 *     loads, not before.
 *   - Opened again with the i button, it is still open 6.5 seconds later.
 *   - On a fresh page, the first drag folds it at once, before the 5 seconds are up.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Open means MapLibre's `maplibregl-compact-show` class on `.maplibregl-ctrl-attrib`. A
 *   MutationObserver in the page records when it comes and goes, measured from when the credit
 *   first opens, about when the map loads, so the fold comes about 5 seconds after it.
 *   The clicks and the drag are real mouse events (scripts/shoot.mjs). Uses the live background
 *   map through the app's own relay; no lookup is made.
 *
 * → ../src/components/PlotMap.tsx, ../docs/plans/10-lookup-layout/lookup-layout-tasks.md
 */
import assert from 'node:assert/strict'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3173, chrome: 9373 }
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const OPEN = `!!document.querySelector('.maplibregl-ctrl-attrib.maplibregl-compact-show')`
const WATCH = `(() => {
  const credit = document.querySelector('.maplibregl-ctrl-attrib')
  const start = performance.now(), log = window.__credit = [[0, credit.classList.contains('maplibregl-compact-show')]]
  new MutationObserver(() => {
    const open = credit.classList.contains('maplibregl-compact-show')
    if (open !== log.at(-1)[1]) log.push([Math.round(performance.now() - start), open])
  }).observe(credit, { attributes: true, attributeFilter: ['class'] })
})()`

async function openMap(page, base) {
  await page.go(`${base}/lookup`)
  await page.wait(`document.querySelector('main[data-start] input[name=way][value=draw]')`)
  await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
  await page.wait(`document.querySelector('[data-plot-map] .maplibregl-ctrl-attrib')`, { timeout: 30_000 })
  await page.run(WATCH)
}

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    await openMap(page, base)
    await sleep(1000)
    assert.ok(await page.run(OPEN), 'the credit is not open a second after the map appears')
    console.log('ok   the credit is open when the map appears')

    await page.wait(`!${OPEN}`, { timeout: 15_000 })
    const shown = await page.run('window.__credit'), opened = shown.findIndex(([, open]) => open)
    const openFor = shown[opened + 1]?.[0] - shown[opened]?.[0]
    assert.ok(opened >= 0 && openFor >= 4900, `the credit folded too soon: ${JSON.stringify(shown)}`)
    // From the map's load, not much later than 5 seconds (review LL-R4).
    assert.ok(openFor <= 7000, `the credit folded too late: ${JSON.stringify(shown)}`)
    console.log(`ok   the credit folds by itself ${openFor} ms after it opened, 5 seconds after the map loaded`)

    // Closed and opened again with its i button before the timer runs out, it stays open past it
    // (review LL-R3: pressed after the fold, the timer would already be spent).
    await openMap(page, base)
    await page.wait(`document.querySelector('.maplibregl-ctrl-attrib-button')?.offsetParent && ${OPEN}`)
    // The button's own click: open, the credit's links lie over where a press on it would land.
    await page.run(`document.querySelector('.maplibregl-ctrl-attrib-button').click()`)
    await page.wait(`!${OPEN}`, { timeout: 2000 })
    await page.run(`document.querySelector('.maplibregl-ctrl-attrib-button').click()`)
    await page.wait(OPEN, { timeout: 2000 })
    const pressedAt = (await page.run('window.__credit')).at(-1)[0]
    assert.ok(pressedAt < 4900, `the i button was pressed too late to test the timer: ${pressedAt} ms`)
    await sleep(6500)
    assert.ok(await page.run(OPEN), 'the credit opened by its i button folded again by itself')
    console.log(`ok   closed and opened again with the i button ${pressedAt} ms in, the credit stays open past the 5 seconds`)

    await openMap(page, base)
    await page.wait(`document.querySelector('[data-plot-map] canvas')`)
    // The start page glides into the workspace first, and a press during the glide reaches no map.
    await page.wait(`!document.documentElement.dataset.motion && !document.getAnimations().some((a) => a.playState === 'running')`)
    await sleep(300)
    const canvas = await page.run(`(() => { const r = document.querySelector('[data-plot-map] canvas').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })()`)
    assert.ok(await page.run(OPEN), 'the credit is not open on a fresh map')
    await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: canvas.x, y: canvas.y })
    await page.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: canvas.x, y: canvas.y, button: 'left', clickCount: 1 })
    for (let step = 1; step <= 8; step++) {
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: canvas.x + step * 15, y: canvas.y + step * 5, button: 'left', buttons: 1 })
      await sleep(30)
    }
    await page.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: canvas.x + 120, y: canvas.y + 40, button: 'left', clickCount: 1 })
    await page.wait(`!${OPEN}`, { timeout: 1000 })
    const log = await page.run('window.__credit'), first = log.findIndex(([, open]) => open)
    const before = log.at(-1)[0] - log[first][0]
    assert.ok(before < 4900, `the drag did not fold the credit before the timer: ${JSON.stringify(log)}`)
    console.log(`ok   the first drag folds the credit at once, ${before} ms after it opened`)
    assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
  }, { port: PORTS.chrome, width: 1280, height: 900 })
}, { port: PORTS.server })
