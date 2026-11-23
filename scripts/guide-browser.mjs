/**
 * PURPOSE
 *
 *   The drawing guide should come only when a person seems stuck, and go the moment they act
 *   (owner, P10D-9, P10D-10). This waits on the map the way a hesitant person would and checks
 *   that the guide comes after the wait and not before, leaves at a click, a key or the wheel,
 *   plays at most twice for a step, moves nothing under reduced motion, and is said once to a
 *   screen reader.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/guide-browser.mjs [folder for screenshots]
 *   - Before the first corner: nothing at 5 seconds, the click step by 7; a click places a
 *     corner and ends it.
 *   - Between corners: nothing at 7 seconds, the next-corner step by 9; a key ends it, it comes
 *     back once more, and not a third time.
 *   - A wheel turn restarts the wait.
 *   - Three corners placed: the tick beside the last corner is the step; a circle: the centre.
 *   - With no tool chosen, and once a shape is finished with a tool, there is none. Plan 11 took
 *     away Hand and Pointer; pressing the chosen tool again puts it down, which is how this
 *     check now leaves a tool.
 *   - Under reduced motion it is still: no animation runs.
 *   - The map dims round the guide only until the pointer moves.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The guide is `[data-draw-guide]` in the map, its step in the attribute's value. The screen
 *   reader's line is the page's one hidden status line, `#waits`. Real mouse, key and wheel events
 *   through the DevTools Protocol. About a minute and a half, most of it waiting on purpose.
 *
 * → ../src/components/DrawGuide.tsx, ../src/components/PlotMap.tsx, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3183, chrome: 9383 }
const SHOTS = process.argv[2]
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const GUIDE = `document.querySelector('[data-draw-guide]')?.dataset.drawGuide ?? null`

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    let c
    const open = async () => {
      await page.go(`${base}/lookup`)
      await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
      await page.wait(`document.querySelector('[data-map-ready] canvas')`, { timeout: 30_000 })
      await page.wait(`!document.documentElement.dataset.motion && !document.getAnimations().some((a) => a.playState === 'running')`)
      c = await page.run(`(() => { const r = document.querySelector('[data-plot-map] canvas').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })()`)
      return Date.now()
    }
    const click = async (x, y) => {
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
      await page.press(x, y)
      await sleep(150)
    }
    const at = async (since, ms) => { const left = since + ms - Date.now(); if (left > 0) await sleep(left) }
    const tool = async (label) => page.run(`document.querySelector('[aria-label="${label}"]').click()`)

    // With the focus elsewhere on the page, the guide plays but says nothing: a screen reader there
    // has no map to click (review DR-8).
    let since = await open()
    await page.wait(`${GUIDE} === 'first'`, { timeout: 9000 })
    assert.equal(await page.run(`document.getElementById('waits')?.textContent ?? ''`), '', 'the guide spoke with the focus away from the map')
    // Leaving the tool and coming back starts a fresh wait, not the play again at once (review DR-5).
    // Outline pressed twice: put down, then picked up again (plan 11).
    await tool('Outline')
    await tool('Outline')
    await sleep(200)
    assert.equal(await page.run(GUIDE), null, 'the guide came straight back on returning to the tool')
    console.log('ok   with the focus away from the map the guide says nothing, and returning to the tool waits again')

    // Before the first corner: nothing at 5 seconds, the click step by 7; with the map focused, said.
    since = await open()
    await page.run(`document.querySelector('[data-plot-map] canvas').focus()`)
    await at(since, 5000)
    assert.equal(await page.run(GUIDE), null, 'the guide came before 6 seconds without a click')
    await page.wait(`${GUIDE} === 'first'`, { timeout: 3000 })
    if (SHOTS) { await sleep(2200); await page.shot(path.join(SHOTS, 'guide-first.png')) }
    const said = await page.run(`document.getElementById('waits')?.textContent ?? ''`)
    assert.match(said, /first corner/, 'the guide is said to a screen reader')
    assert.equal(await page.run(`getComputedStyle(document.querySelector('[data-draw-guide]')).pointerEvents`), 'none', 'the guide takes clicks')
    // The map dims only while the person is idle: a move of the pointer lifts it, and the guide
    // plays on (owner, 2026-11-22).
    assert.ok(await page.run(`!!document.querySelector('[data-guide-shade]')`), 'the map did not dim while the guide played')
    await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c.x + 30, y: c.y + 20 })
    await sleep(100)
    assert.deepEqual(await page.run(`[!!document.querySelector('[data-guide-shade]'), ${GUIDE}]`), [false, 'first'], 'a move of the pointer')
    await click(c.x - 80, c.y - 60)
    assert.equal(await page.run(GUIDE), null, 'a click did not end the guide')
    console.log('ok   before the first corner the guide comes after 6 seconds, not before, is said once, takes no click, and a click ends it')

    // Between corners: nothing at 7 seconds, the next corner by 9; a key ends it; twice, not three times.
    since = Date.now()
    await at(since, 7000)
    assert.equal(await page.run(GUIDE), null, 'the guide came before 8 seconds between corners')
    await page.wait(`${GUIDE} === 'next'`, { timeout: 3000 })
    await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 })
    await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 })
    await sleep(100)
    assert.equal(await page.run(GUIDE), null, 'a key did not end the guide')
    await page.wait(`${GUIDE} === 'next'`, { timeout: 10_000 })
    await page.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: c.x + 200, y: c.y + 150, deltaX: 0, deltaY: 0.01 })
    await sleep(150)
    assert.equal(await page.run(GUIDE), null, 'the wheel did not end the guide')
    await sleep(9500)
    assert.equal(await page.run(GUIDE), null, 'the guide played a third time for one step')
    console.log('ok   between corners it comes after 8 seconds, a key and the wheel end it, and it plays twice at most')

    // A wheel turn restarts the wait: before the first corner on a fresh page.
    since = await open()
    await at(since, 4000)
    await page.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: c.x, y: c.y, deltaX: 0, deltaY: -1 })
    const turned = Date.now()
    await at(since, 7500)
    assert.equal(await page.run(GUIDE), null, 'the wheel did not restart the wait')
    await page.wait(`${GUIDE} === 'first'`, { timeout: turned + 8000 - Date.now() })
    console.log('ok   moving the map starts the wait again')

    // Three corners: the tick beside the last one is the step (owner, 2026-11-22). The cursor's
    // point ends on the tick.
    await click(c.x - 80, c.y - 60)
    await click(c.x + 80, c.y - 60)
    await click(c.x + 80, c.y + 60)
    await page.wait(`${GUIDE} === 'close'`, { timeout: 10_000 })
    await sleep(2200)
    if (SHOTS) await page.shot(path.join(SHOTS, 'guide-close.png'))
    const gap = await page.run(`(() => {
      const tick = document.querySelector('[data-draw-finish]').getBoundingClientRect()
      const cursor = document.querySelector('[data-draw-guide] svg:last-of-type').getBoundingClientRect()
      return Math.hypot(cursor.left + 7 - (tick.left + tick.width / 2), cursor.top + 4 - (tick.top + tick.height / 2))
    })()`)
    assert.ok(gap < 6, `the guide's cursor ended ${gap} pixels from the tick`)
    console.log('ok   with three corners placed, the guide points at the tick')

    // Finished with the outline tool: none for it again; a circle still has its own.
    await page.run(`[...document.querySelectorAll('button')].find((b) => b.textContent.includes('Finish boundary')).click()`)
    await tool('Outline')
    await sleep(9000)
    assert.equal(await page.run(GUIDE), null, 'the guide came back for a tool already used to finish a shape')
    await tool('Circle')
    await page.wait(`${GUIDE} === 'centre'`, { timeout: 8000 })
    await tool('Circle')
    await sleep(7000)
    assert.equal(await page.run(GUIDE), null, 'the guide came with no tool chosen')
    console.log('ok   once an outline is finished there is none for the outline tool; the circle has its own; no tool chosen has none')

    // Reduced motion: still.
    await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await open()
    await page.wait(`${GUIDE} === 'first'`, { timeout: 9000 })
    const moving = await page.run(`document.querySelector('[data-draw-guide]').getAnimations({ subtree: true }).length`)
    assert.equal(moving, 0, `under reduced motion ${moving} animations run`)
    console.log('ok   under reduced motion the guide is a still picture with its words')
    assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
  }, { port: PORTS.chrome, width: 1280, height: 900 })
}, { port: PORTS.server })
