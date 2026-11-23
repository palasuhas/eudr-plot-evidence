/**
 * PURPOSE
 *
 *   The owner reported on 2026-11-22 that a circle could not be drawn on a phone, and that on a
 *   desktop a circle stayed on the map after Clear. This draws circles the way a person does, by
 *   mouse and by finger, and checks what is on the map afterwards by its colour, not by what the
 *   code believes it drew.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/circle-browser.mjs [folder for screenshots]
 *   - Desktop, by mouse: a circle is drawn, looked up and cleared; Clear takes the drawn circle,
 *     the looked-up outline and its area tag off the map, and "Boundary ready" and Look up go.
 *   - A circle half drawn, with only its centre placed, can be cleared too.
 *   - Beside them, Clear on a finished outline still works.
 *   - A phone-sized touch screen: two taps draw a circle, which is then looked up.
 *   - Picked up with the Pointer, a circle is one ring with no dot on its corners, and dragging
 *     its edge still resizes it; an outline picked up beside it still shows its corner dots
 *     (owner, 2026-11-23).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Pixels
 *     ./map-pixels.mjs counts the map's pixels near the page's accent, the colour of the plot and
 *     its drawing. Fewer than FAINT counts as nothing on the map.
 *   Answers
 *     Lookups are answered with the made-up plot in ./fixtures/plot-answer.mjs: what is checked is
 *     the map, not the server.
 *   Pointer
 *     Real mouse events and real touch events through the DevTools Protocol, which Chrome turns
 *     into the pointer events Terra Draw listens for. A finger sends no movement between taps.
 *
 * → ../src/components/PlotMap.tsx, ../src/components/PlotLookup.tsx, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'
import { accentBox, accentPixels } from './map-pixels.mjs'

const PORTS = { server: 3175, chrome: 9375 }
const SHOTS = process.argv[2]
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
/** Fewer accent pixels than this is nothing drawn: the background map shows a few dozen near it
 *  (46 at the world view), against several hundred for the smallest shape drawn here. */
const FAINT = 150

const centre = (selector) => `(() => { const r = document.querySelector('${selector}').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })()`
const STATUS = `document.querySelector('[role=status].font-medium')?.textContent`
const LOOK_UP = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`

async function openDraw(page, base) {
  await page.go(`${base}/lookup`)
  await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
  await page.wait(`document.querySelector('[data-map-ready] canvas')`, { timeout: 30_000 })
  await page.wait(`!document.documentElement.dataset.motion && !document.getAnimations().some((a) => a.playState === 'running')`)
  // The map's first tiles, so the counts compare like with like.
  await sleep(2000)
  return page.run(centre('[data-plot-map] canvas'))
}

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    await fakeAnswers(page)
    const tool = async (label) => { const at = await page.run(centre(`[aria-label="${label}"]`)); await page.press(at.x, at.y); await sleep(250) }
    const click = async (x, y) => {
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
      await sleep(60)
      await page.press(x, y)
      await sleep(200)
    }
    const glide = async (from, to) => {
      for (let step = 1; step <= 6; step++) {
        await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: from.x + ((to.x - from.x) * step) / 6, y: from.y + ((to.y - from.y) * step) / 6 })
        await sleep(40)
      }
    }

    // Desktop, by mouse: draw, look up, clear.
    let c = await openDraw(page, base)
    const empty = await accentPixels(page)
    assert.ok(empty < FAINT, `the map shows the accent before anything is drawn: ${empty} pixels`)
    await tool('Circle')
    await click(c.x, c.y)
    await glide(c, { x: c.x + 90, y: c.y })
    await click(c.x + 90, c.y)
    await page.wait(`${STATUS} === 'Boundary ready'`)
    const drawnCircle = await accentPixels(page)
    assert.ok(drawnCircle > 500, `a circle drawn by mouse does not show: ${drawnCircle} pixels`)
    // Picked up: one ring, no dots, so hardly more of the accent than as drawn; its edge still
    // resizes it, by a drag outward from where the ring crosses the centre's row.
    await tool('Pointer')
    await sleep(400)
    const picked = await accentBox(page)
    if (SHOTS) await page.shot(path.join(SHOTS, 'circle-picked-up.png'))
    assert.ok(picked.count < drawnCircle * 1.3, `a picked-up circle draws dots on its corners: ${picked.count} accent pixels against ${drawnCircle} as drawn`)
    await glide({ x: c.x + 40, y: c.y }, { x: c.x + 90, y: c.y })
    await sleep(300)
    const cursor = await page.run(`document.querySelector('[data-plot-map] canvas').style.cursor`)
    await page.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: c.x + 90, y: c.y, button: 'left', clickCount: 1 })
    await glide({ x: c.x + 90, y: c.y }, { x: c.x + 150, y: c.y })
    await page.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: c.x + 150, y: c.y, button: 'left', clickCount: 1 })
    await sleep(400)
    const resized = await accentBox(page)
    if (SHOTS) await page.shot(path.join(SHOTS, 'circle-resized.png'))
    assert.ok(resized.box && picked.box && resized.box.right - resized.box.left > picked.box.right - picked.box.left + 80, `dragging the ring's edge does not resize it: ${JSON.stringify({ before: picked.box, after: resized.box })}`)
    assert.equal(cursor, 'nwse-resize', 'the pointer turns to a resize arrow over the ring')
    assert.equal(await page.run(STATUS), 'Boundary ready', 'the resized circle is still ready to look up')
    console.log(`ok   picked up, a circle is one ring (${picked.count} accent pixels, ${drawnCircle} as drawn); its edge shows a resize arrow and a drag widens it from ${Math.round(picked.box.right - picked.box.left)} to ${Math.round(resized.box.right - resized.box.left)} pixels`)
    await page.run(`${LOOK_UP}.click()`)
    await page.wait(`document.querySelector('[data-area-tag]')`, { timeout: 15_000 })
    await sleep(600)
    const looked = await accentPixels(page)
    assert.ok(looked > 500, `the looked-up outline does not show: ${looked} pixels`)
    if (SHOTS) await page.shot(path.join(SHOTS, 'circle-looked-up.png'))
    await tool('Clear drawing')
    await sleep(400)
    const cleared = await accentPixels(page)
    const after = JSON.parse(await page.run(`JSON.stringify({ status: ${STATUS}, tag: !!document.querySelector('[data-area-tag]'), lookUp: ${LOOK_UP}?.disabled ?? true })`))
    if (SHOTS) await page.shot(path.join(SHOTS, 'circle-cleared.png'))
    assert.ok(cleared < FAINT, `Clear leaves the circle or its looked-up outline on the map: ${cleared} pixels`)
    assert.deepEqual(after, { status: '0 corners placed', tag: false, lookUp: true }, 'after Clear: no "Boundary ready", no area tag, no Look up')
    console.log(`ok   by mouse a circle draws (${drawnCircle} pixels) and is looked up; Clear takes it and its outline off the map (${cleared} left), with "Boundary ready" and Look up`)

    // A circle half drawn: its centre placed, the pointer moved, not finished.
    c = await openDraw(page, base)
    await tool('Circle')
    await click(c.x, c.y)
    await glide(c, { x: c.x + 80, y: c.y })
    await sleep(200)
    const half = await accentPixels(page)
    assert.ok(half > 300, `a circle half drawn does not show: ${half} pixels`)
    assert.equal(await page.run(`document.querySelector('[aria-label="Clear drawing"]').disabled`), false, 'Clear is greyed out under a circle half drawn')
    await tool('Clear drawing')
    await sleep(300)
    const halfCleared = await accentPixels(page)
    assert.ok(halfCleared < FAINT, `Clear leaves a circle half drawn on the map: ${halfCleared} pixels`)
    console.log(`ok   a circle half drawn shows (${half} pixels) and Clear takes it off (${halfCleared} left)`)

    // Beside them: Clear on a finished outline still works.
    c = await openDraw(page, base)
    for (const [dx, dy] of [[-70, -60], [70, -60], [70, 60]]) await click(c.x + dx, c.y + dy)
    await page.run(`[...document.querySelectorAll('button')].find((b) => b.textContent.includes('Finish boundary')).click()`)
    await page.wait(`${STATUS} === 'Boundary ready'`)
    const outline = await accentPixels(page)
    assert.ok(outline > 300, `a finished outline does not show: ${outline} pixels`)
    // The control for the circle's missing dots: an outline put down with the Hand, then picked up
    // with the Pointer, still shows its corners.
    await tool('Hand')
    await sleep(400)
    const outlineDown = await accentPixels(page)
    await tool('Pointer')
    await sleep(400)
    const outlinePicked = await accentPixels(page)
    assert.ok(outlinePicked > outlineDown + 40, `a picked-up outline shows no corner dots: ${outlinePicked} accent pixels against ${outlineDown} put down`)
    console.log(`ok   beside it, a picked-up outline still shows its corner dots (${outlineDown} pixels put down, ${outlinePicked} picked up)`)
    await tool('Clear drawing')
    await sleep(300)
    const outlineCleared = await accentPixels(page)
    assert.ok(outlineCleared < FAINT && (await page.run(STATUS)) === '0 corners placed', `Clear leaves the outline: ${outlineCleared} pixels`)
    console.log(`ok   beside them, Clear on a finished outline still works (${outline} pixels, then ${outlineCleared})`)

    // A phone-sized touch screen: two taps draw a circle, which is then looked up.
    await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
    await page.resize(390, 844)
    c = await openDraw(page, base)
    const tap = async (point) => {
      await page.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
      await page.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await sleep(350)
    }
    await tap(await page.run(centre('[aria-label="Circle"]')))
    await tap(c)
    await tap({ x: c.x + 80, y: c.y })
    await page.wait(`${STATUS} === 'Boundary ready'`)
    const tapped = await accentPixels(page)
    if (SHOTS) await page.shot(path.join(SHOTS, 'circle-phone.png'))
    assert.ok(tapped > 300, `two taps do not draw a circle that shows: ${tapped} pixels`)
    await tap(await page.run(centre('[data-look-up]:not([disabled])')))
    await page.wait(`document.querySelector('[data-sheet] [data-plot-answer]')`, { timeout: 15_000 })
    console.log(`ok   on a phone-sized touch screen two taps draw a circle (${tapped} pixels), and it is looked up`)
    await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: false })
    assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
  }, { port: PORTS.chrome, width: 1280, height: 900 })
}, { port: PORTS.server })
