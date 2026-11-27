/**
 * PURPOSE
 *
 *   Under Draw on map the drawing's one button, Finish boundary and then the Look up that takes
 *   its place, sits below the map and centred under it (owner, 2026-11-22, plan 10 task 14). This
 *   measures it there at the widths people use, and that its keyboard ring has room.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/finish-place-browser.mjs [folder for screenshots]
 *   - At 390 (touch), 768, 1024, 1440 and 1920 wide: Finish boundary is below the map, its middle
 *     within 2 pixels of the map's middle, with at least 4 pixels of the map's area round it.
 *   - The corner count is kept: in the "How to draw" note, where plan 11 moved it from above the
 *     map, and in a status line a screen reader announces (plan 13, task 5).
 *   - Once a circle is finished, Look up is in the same place.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The map's area (`.area-map`) clips what spills from it, so the ring's room is measured inside
 *   it. The circle is drawn with real mouse events; no lookup is made.
 *
 * → ../src/components/PlotLookup.tsx, ../src/components/LookupWorkspace.module.css
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3189, chrome: 9389 }
const SHOTS = process.argv[2]
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const BUTTON = `[...document.querySelectorAll('.area-map button')].find((b) => b.offsetParent && /Finish boundary|Look up/.test(b.textContent))`
const MEASURE = `JSON.stringify((() => {
  const button = ${BUTTON}, area = document.querySelector('.area-map:not([hidden])').getBoundingClientRect()
  const map = document.querySelector('[data-plot-map]').getBoundingClientRect(), b = button.getBoundingClientRect()
  const status = document.querySelector('.area-map [role=status]').textContent.trim()
  const note = document.getElementById(document.querySelector('.area-map [aria-label="How to draw"]').getAttribute('popovertarget'))
  const counted = /^([0-9]+ corners? placed|Boundary ready)$/
  return { name: button.innerText.trim(), offset: Math.round(b.left + b.width / 2 - (map.left + map.width / 2)), below: b.top >= map.bottom,
    room: Math.min(b.left - area.left, area.right - b.right, b.top - area.top, area.bottom - b.bottom),
    count: [status, note.querySelector('p').textContent.trim()], countKept: counted.test(status) && counted.test(note.querySelector('p').textContent.trim()) }
})())`

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    for (const [width, touch] of [[390, true], [768, false], [1024, false], [1440, false], [1920, false]]) {
      await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: touch, maxTouchPoints: 5 })
      await page.resize(width, width < 768 ? 844 : 900)
      await page.go(`${base}/lookup`)
      await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
      await page.wait(`document.querySelector('[data-map-ready] canvas')`, { timeout: 30_000 })
      await page.wait(`!document.documentElement.dataset.motion && !document.getAnimations().some((a) => a.playState === 'running')`)
      const seen = JSON.parse(await page.run(MEASURE))
      assert.equal(seen.name, 'Finish boundary', `${width}: the button below the map`)
      assert.ok(seen.below, `${width}: Finish boundary is not below the map`)
      assert.ok(Math.abs(seen.offset) <= 2, `${width}: Finish boundary is ${seen.offset} pixels off the map's middle`)
      assert.ok(seen.room >= 4, `${width}: Finish boundary has ${seen.room} pixels round it for its keyboard ring`)
      assert.ok(seen.countKept, `${width}: the corner count is not in the "How to draw" note and the status line: ${JSON.stringify(seen.count)}`)
      if (SHOTS) await page.shot(path.join(SHOTS, `finish-${width}.png`))
      console.log(`ok   at ${width}${touch ? ' under touch' : ''}: Finish boundary below the map, ${seen.offset} pixels off its middle, ${seen.room} pixels of room, the count in the note and the status line`)
    }
    // A circle finished: Look up in the same place.
    await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: false })
    const circle = await page.run(`(() => { const r = document.querySelector('[aria-label="Circle"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })()`)
    await page.press(circle.x, circle.y)
    const c = await page.run(`(() => { const r = document.querySelector('[data-plot-map] canvas').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })()`)
    await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c.x, y: c.y })
    await page.press(c.x, c.y)
    for (let step = 1; step <= 6; step++) { await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c.x + step * 12, y: c.y }); await sleep(40) }
    await page.press(c.x + 72, c.y)
    await page.wait(`document.querySelector('.area-map [role=status]').textContent === 'Boundary ready'`)
    const after = JSON.parse(await page.run(MEASURE))
    assert.equal(after.name, 'Look up', 'Look up takes Finish boundary\'s place once a shape is finished')
    assert.ok(after.below && Math.abs(after.offset) <= 2 && after.room >= 4, `Look up is not centred below the map: ${JSON.stringify(after)}`)
    console.log(`ok   once a circle is finished Look up takes the same place, ${after.offset} pixels off the middle`)
    assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
  }, { port: PORTS.chrome, width: 1440, height: 900 })
}, { port: PORTS.server })
