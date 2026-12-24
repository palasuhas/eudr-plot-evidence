/**
 * PURPOSE
 *
 *   Drawing a plot's outline should work the way map and CAD tools do (owner, P10D-7): a click
 *   adds a corner, a double-click, Enter or a click on the first corner finishes, Backspace or
 *   Ctrl+Z takes back a corner, Escape drops the outline, a corner can be dragged while drawing and
 *   a drag elsewhere still moves the map. This draws outlines with real mouse and key presses and
 *   checks each of those, by what shows on the map and what the lookup is sent.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/outline-browser.mjs [folder for screenshots]
 *   - Corners count up as they are clicked; Backspace and Ctrl+Z each take one back.
 *   - Enter finishes; a double-click finishes without zooming the map in; Escape drops the outline.
 *   - A corner dragged while drawing moves, and a drag away from the corners pans the map and
 *     keeps the corners.
 *   - Plan 11 removed the Hand tool, and Outline cannot be put down while corners are placed, so
 *     the old step "under the hand a drag on an open outline's corner pans the map" has no way
 *     in any more and is dropped. A drag away from the corners still pans, as above.
 *   - Undo after finishing opens the outline again without its last corner, also after a drag
 *     was undone, and also when the outline is small on screen.
 *   - An outline crossing itself is refused with its message, beside a good one finishing.
 *   - Look up sends the outline drawn, corner for corner.
 *   - The cross beside the last corner drops the outline, and the tick waits for three corners,
 *     then finishes; neither places a corner (owner, 2026-11-22).
 *   - The zoom bar follows the zoom buttons, and moving it zooms the map.
 *   - A drag under a drawing tool shows the closed hand while it lasts.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   What is on the map is read by colour (./map-pixels.mjs). Corners are placed at known offsets
 *   from the map's centre. The double-click's zoom is judged by size: the same four corners
 *   finished by Enter and by a double-click give the same number of outline pixels, where a zoom
 *   would double it. The lookup's body is read from the request the page sends; its answer is the
 *   made-up plot in ./fixtures/plot-answer.mjs. Snapping to the outline's own corners is set in
 *   PlotMap.tsx and not checked here.
 *
 * → ../src/components/PlotMap.tsx, ../src/components/PlotLookup.tsx, ./circle-browser.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, zoomToFarm, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'
import { accentBox, accentPixels } from './map-pixels.mjs'

const PORTS = { server: 3179, chrome: 9379 }
const SHOTS = process.argv[2]
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const FAINT = 150
const STATUS = `document.querySelector('[role=status].font-medium')?.textContent`
const centre = (selector) => `(() => { const r = document.querySelector('${selector}').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })()`
/** Four corners of a box 160 by 120 round the map's centre, clockwise from the top left. */
const BOX = [[-80, -60], [80, -60], [80, 60], [-80, 60]]

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    await fakeAnswers(page)
    let sent = null
    page.on(({ method, params }) => {
      if (method === 'Fetch.requestPaused' && params.request.url.includes('/api/lookup')) sent = JSON.parse(params.request.postData ?? 'null')
    })
    const status = () => page.run(STATUS)
    const move = (x, y) => page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
    const click = async (x, y, clickCount = 1) => {
      await move(x, y)
      await sleep(50)
      await page.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount })
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount })
      await sleep(180)
    }
    const drag = async (from, to) => {
      await move(from.x, from.y)
      await sleep(50)
      await page.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: from.x, y: from.y, button: 'left', clickCount: 1 })
      for (let step = 1; step <= 10; step++) {
        await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: from.x + ((to.x - from.x) * step) / 10, y: from.y + ((to.y - from.y) * step) / 10, button: 'left', buttons: 1 })
        await sleep(30)
      }
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: to.x, y: to.y, button: 'left', clickCount: 1 })
      await sleep(250)
    }
    const key = async (key, code, vk, modifiers = 0) => {
      for (const type of ['keyDown', 'keyUp']) await page.cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, modifiers, ...(key === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) })
      await sleep(200)
    }
    const ENTER = ['Enter', 'Enter', 13], ESCAPE = ['Escape', 'Escape', 27], BACKSPACE = ['Backspace', 'Backspace', 8], CTRL_Z = ['z', 'KeyZ', 90, 2]
    let c
    const open = async () => {
      await page.go(`${base}/lookup`)
      await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
      await page.wait(`document.querySelector('[data-map-ready] canvas')`, { timeout: 30_000 })
      await page.wait(`!document.documentElement.dataset.motion && !document.getAnimations().some((a) => a.playState === 'running')`)
      await zoomToFarm(page)
      await sleep(1500)
      c = await page.run(centre('[data-plot-map] canvas'))
    }
    const tool = async (label) => { const at = await page.run(centre(`[aria-label="${label}"]`)); await page.press(at.x, at.y); await sleep(250) }
    const corners = async (offsets) => { for (const [dx, dy] of offsets) await click(c.x + dx, c.y + dy) }
    const near = { x: 0, y: 0, width: 0, height: 0 }
    const around = () => Object.assign(near, { x: c.x - 160, y: c.y - 130, width: 320, height: 260 })

    // Corners count up; Backspace and Ctrl+Z each take one back; Enter finishes.
    await open()
    await corners(BOX.slice(0, 3))
    assert.equal(await status(), '3 corners placed')
    // While an outline is open, Circle waits for it, and Outline cannot be put down, which would
    // drop the corners (plan 10, task 6; review of PR #50, M3).
    assert.deepEqual(await page.run(`['Circle', 'Outline'].map((name) => document.querySelector('[aria-label="' + name + '"]').disabled)`), [true, true], 'Circle and Outline are greyed out while an outline is open')
    await move(c.x - 80, c.y + 60)
    await sleep(200)
    if (SHOTS) await page.shot(path.join(SHOTS, 'outline-open.png'))
    await key(...BACKSPACE)
    assert.equal(await status(), '2 corners placed', 'Backspace takes back a corner')
    await key(...CTRL_Z)
    assert.equal(await status(), '1 corner placed', 'Ctrl+Z takes back a corner')
    await corners(BOX.slice(1))
    assert.equal(await status(), '4 corners placed')
    await key(...ENTER)
    await page.wait(`${STATUS} === 'Boundary ready'`, { timeout: 2000 })
    // Finishing puts the drawing tool down, so the shape can be reshaped at once (owner, P10D-8);
    // plan 11 took the Pointer button away, so no tool shows as chosen.
    assert.equal(await page.run(`document.querySelectorAll('[data-draw-toolbar] [aria-pressed=true]').length`), 0, 'a finished outline leaves a tool chosen')
    const byEnter = await accentPixels(page)
    assert.ok(byEnter > 400, `the outline finished by Enter does not show: ${byEnter} pixels`)
    console.log(`ok   corners count up as clicked, Backspace and Ctrl+Z each take one back, and Enter finishes and puts the tool down (${byEnter} pixels)`)

    // Ready to reshape at once: a drag on a corner moves that corner, where with no tool chosen it
    // would pan the map and move the whole outline (P10D-8, review R51-2).
    const finished = (await accentBox(page, around())).box
    await drag({ x: c.x + 80, y: c.y + 60 }, { x: c.x + 130, y: c.y + 100 })
    const reshaped = (await accentBox(page, Object.assign({}, near, { width: 360, height: 300 }))).box
    assert.ok(reshaped.right >= finished.right + 35 && reshaped.bottom >= finished.bottom + 25, `the finished outline's corner did not move: ${JSON.stringify({ finished, reshaped })}`)
    assert.ok(Math.abs(reshaped.left - finished.left) < 10 && Math.abs(reshaped.top - finished.top) < 10, `the drag moved the whole outline, not its corner: ${JSON.stringify({ finished, reshaped })}`)
    console.log('ok   a finished outline is ready to reshape: a drag on its corner moves that corner')

    // Look up sends the outline drawn, corner for corner.
    await page.run(`[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent && !b.disabled).click()`)
    await page.wait(`document.querySelector('[data-area-tag]')`, { timeout: 15_000 })
    const ring = sent?.geojson?.coordinates?.[0]
    assert.ok(Array.isArray(ring) && ring.length === 5 && ring[0].join() === ring[4].join(), `the lookup was not sent the four corners closed: ${JSON.stringify(sent)}`)
    console.log('ok   Look up sends the outline as drawn: four corners, closed')

    // A double-click finishes without zooming in: the same box gives the same outline.
    await open()
    await corners(BOX.slice(0, 3))
    await click(c.x + BOX[3][0], c.y + BOX[3][1])
    await click(c.x + BOX[3][0], c.y + BOX[3][1], 2)
    await page.wait(`${STATUS} === 'Boundary ready'`, { timeout: 2000 })
    await sleep(700)
    const byDouble = await accentPixels(page)
    assert.ok(byDouble > byEnter * 0.7 && byDouble < byEnter * 1.4, `a double-click zoomed the map: ${byDouble} outline pixels against ${byEnter} by Enter`)
    console.log(`ok   a double-click finishes the outline and does not zoom in (${byDouble} pixels against ${byEnter})`)

    // Escape drops the outline.
    await open()
    await corners(BOX.slice(0, 2))
    await key(...ESCAPE)
    assert.equal(await status(), '0 corners placed', 'Escape drops the outline')
    assert.ok((await accentPixels(page)) < FAINT, 'Escape leaves the outline on the map')
    console.log('ok   Escape drops an outline half drawn')

    // A corner dragged while drawing moves; a drag away from the corners pans and keeps them.
    await open()
    await corners(BOX.slice(0, 3))
    const before = (await accentBox(page, around())).box
    await drag({ x: c.x + 80, y: c.y + 60 }, { x: c.x + 130, y: c.y + 100 })
    assert.equal(await status(), '3 corners placed', 'dragging a corner added or lost one')
    const dragged = (await accentBox(page, Object.assign({}, near, { width: 360, height: 300 }))).box
    assert.ok(dragged.right >= before.right + 35 && dragged.bottom >= before.bottom + 25, `the dragged corner did not move: ${JSON.stringify({ before, dragged })}`)
    await drag({ x: c.x - 200, y: c.y + 150 }, { x: c.x - 140, y: c.y + 150 })
    assert.equal(await status(), '3 corners placed', 'panning lost the corners')
    // Read round where the outline was, so the background map's own stray pixels stay out.
    const panned = (await accentBox(page, { x: dragged.left - 30, y: dragged.top - 30, width: dragged.right - dragged.left + 130, height: dragged.bottom - dragged.top + 60 })).box
    // The right edge: the line to the cursor follows the pointer left, so the left edge does not.
    assert.ok(panned.right >= dragged.right + 40, `a drag away from the corners did not pan: ${JSON.stringify({ dragged, panned })}`)
    console.log('ok   a corner dragged while drawing moves, and a drag elsewhere pans the map and keeps the corners')

    // Undo of a drag puts the corner back, and reopening later still drops the corner placed last (review DR-2).
    await open()
    await corners(BOX.slice(0, 3))
    await drag({ x: c.x + 80, y: c.y + 60 }, { x: c.x + 120, y: c.y + 90 })
    await key(...CTRL_Z)
    assert.equal(await status(), '3 corners placed', 'Undo after a drag took a corner instead of the move')
    await key(...ENTER)
    await page.wait(`${STATUS} === 'Boundary ready'`, { timeout: 2000 })
    await page.press(...Object.values(await page.run(centre('[aria-label="Undo corner"]'))))
    await page.wait(`${STATUS} === '2 corners placed'`, { timeout: 2000 })
    await click(c.x + BOX[2][0], c.y + BOX[2][1])
    assert.equal(await status(), '3 corners placed', 'reopening after an undone drag dropped another corner than the last placed')
    console.log('ok   Undo takes back a drag before a corner, and the outline reopens without the corner placed last')

    // A plot small on screen reopens whole: replayed corners never count as a closing click (review DR-1).
    await open()
    await corners([[-90, -70], [0, -95], [90, -70], [70, 70], [-70, 70]])
    await key(...ENTER)
    await page.wait(`${STATUS} === 'Boundary ready'`, { timeout: 2000 })
    for (let turn = 0; turn < 4; turn++) {
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: c.x, y: c.y, deltaX: 0, deltaY: 400 })
      await sleep(250)
    }
    await sleep(600)
    await page.press(...Object.values(await page.run(centre('[aria-label="Undo corner"]'))))
    await page.wait(`${STATUS} === '4 corners placed'`, { timeout: 3000 })
    console.log('ok   an outline zoomed small on screen reopens with all but its last corner')

    // Undo after finishing opens the outline again without its last corner.
    await open()
    await corners(BOX)
    await key(...ENTER)
    await page.wait(`${STATUS} === 'Boundary ready'`, { timeout: 2000 })
    const undo = await page.run(centre('[aria-label="Undo corner"]'))
    await page.press(undo.x, undo.y)
    await page.wait(`${STATUS} === '3 corners placed'`, { timeout: 2000 })
    await click(c.x - 60, c.y + 80)
    await key(...ENTER)
    await page.wait(`${STATUS} === 'Boundary ready'`, { timeout: 2000 })
    console.log('ok   Undo after finishing opens the outline again at three corners, and it finishes again')

    // A crossing outline is refused with its message; the good one beside it finished above.
    await open()
    await corners([[-80, -60], [80, 60], [80, -60], [-80, 60]])
    await key(...ENTER)
    await sleep(300)
    const refused = await page.run(`JSON.stringify({ status: ${STATUS}, alert: document.querySelector('[data-map-notes] [role=alert]')?.textContent ?? null })`)
    assert.deepEqual(JSON.parse(refused), { status: '4 corners placed', alert: 'Undo a corner and adjust the boundary before finishing.' }, 'a crossing outline')
    console.log('ok   an outline crossing itself is not finished, and the map says to adjust it')

    // The tick and cross beside the last corner (owner, 2026-11-22). A press on either places no
    // corner, or the cross would leave one behind; the tick waits for three corners.
    await open()
    await corners(BOX.slice(0, 2))
    assert.equal(await page.run(`document.querySelector('[data-draw-finish]')?.disabled`), true, 'the tick, with two corners')
    if (SHOTS) await page.shot(path.join(SHOTS, 'outline-actions.png'))
    let at = await page.run(centre('[data-draw-discard]'))
    await page.press(at.x, at.y)
    await page.wait(`${STATUS} === '0 corners placed' && !document.querySelector('[data-draw-actions]')`, { timeout: 2000 })
    await corners(BOX)
    at = await page.run(centre('[data-draw-finish]'))
    await page.press(at.x, at.y)
    await page.wait(`${STATUS} === 'Boundary ready' && !document.querySelector('[data-draw-actions]')`, { timeout: 2000 })
    console.log('ok   the cross drops an outline half drawn, and the tick waits for three corners, then finishes')

    // A double-click on the tick, as a person used to double-clicking to finish might: it finishes
    // once, and the second click, landing on the map where the tick was, neither zooms the map
    // nor drops the outline (review PR43-11).
    await open()
    await corners(BOX)
    const zoomAt = `document.querySelector('[data-zoom-bar] input').value`
    const zoomed = await page.run(zoomAt)
    at = await page.run(centre('[data-draw-finish]'))
    await click(at.x, at.y)
    await click(at.x, at.y, 2)
    await page.wait(`${STATUS} === 'Boundary ready'`, { timeout: 2000 })
    await sleep(700)
    const doubled = { zoom: await page.run(zoomAt), pixels: await accentPixels(page), status: await status() }
    assert.ok(doubled.zoom === zoomed && doubled.pixels > 400 && doubled.status === 'Boundary ready', `a double-click on the tick: ${JSON.stringify({ zoomed, ...doubled })}`)
    console.log(`ok   a double-click on the tick finishes the outline once, without zooming (${doubled.pixels} pixels)`)

    // The zoom bar under the zoom buttons follows the map, and moving it zooms the map.
    const BAR = `document.querySelector('[data-zoom-bar] input')`
    const zoomBefore = Number(await page.run(`${BAR}.value`))
    const plus = await page.run(centre('.maplibregl-ctrl-zoom-in'))
    await page.press(plus.x, plus.y)
    await page.wait(`Number(${BAR}.value) > ${zoomBefore + 0.5}`, { timeout: 3000 })
    const big = await accentPixels(page)
    await page.run(`(() => { const bar = ${BAR}; bar.value = String(Number(bar.value) - 2); bar.dispatchEvent(new Event('input', { bubbles: true })) })()`)
    await sleep(600)
    const small = await accentPixels(page)
    assert.ok(small < big * 0.6, `the zoom bar did not zoom out: ${small} outline pixels against ${big}`)
    console.log(`ok   the zoom bar follows the zoom buttons, and moving it zooms the map (${big} pixels to ${small})`)

    // A drag shows the closed hand, over the drawing tool's crosshair, and only while it lasts.
    await tool('Outline')
    const CURSOR = `getComputedStyle(document.querySelector('[data-plot-map] canvas')).cursor`
    await move(c.x + 150, c.y + 100)
    await page.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: c.x + 150, y: c.y + 100, button: 'left', clickCount: 1 })
    for (let step = 1; step <= 6; step++) {
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c.x + 150 + step * 10, y: c.y + 100, button: 'left', buttons: 1 })
      await sleep(30)
    }
    const dragging = await page.run(CURSOR)
    await page.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: c.x + 210, y: c.y + 100, button: 'left', clickCount: 1 })
    await sleep(250)
    assert.equal(dragging, 'grabbing', 'the cursor while the map is dragged')
    assert.notEqual(await page.run(CURSOR), 'grabbing', 'the cursor after the drag')
    console.log('ok   a drag under a drawing tool shows the closed hand, and only while it lasts')
    assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
  }, { port: PORTS.chrome, width: 1280, height: 900 })
}, { port: PORTS.server })
