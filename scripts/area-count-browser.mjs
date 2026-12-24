/**
 * PURPOSE
 *
 *   Checks, in a real browser, that the map counts a plot's hectares while it is being drawn, and
 *   that a shape over 10,000 hectares cannot be sent while a smaller one can.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/area-count-browser.mjs [folder for pictures]
 *   - The limit shows before drawing; the count grows as the pointer moves, before any finish.
 *   - A huge circle: the count says it is too large and Look up is off. Zoomed in, a small circle:
 *     no warning, and Look up is on. An outline counts too.
 *   - The count sits just above the shape, or below it where the shape reaches the map's top.
 *   - No lookup or AI is asked.
 *
 * → ./shoot.mjs, ../src/components/AreaCount.tsx
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, zoomToFarm } from './shoot.mjs'

const SHOTS = process.argv[2]
const text = `document.querySelector('[data-area-count]')?.innerText ?? ''`
const over = `!!document.querySelector('[data-area-count][data-over]')`
const lookUp = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`
const figure = async (page) => Number((await page.run(text)).split(' ')[0].replaceAll(',', ''))

await withServer((origin) => withChrome(async (page) => {
  const shot = (name) => SHOTS && page.shot(path.join(SHOTS, name))
  const move = async (x, y) => {
    await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
    await new Promise((done) => setTimeout(done, 150))
  }
  const open = async () => {
    await page.go(origin + '/lookup')
    await page.run(`document.querySelector('[name=way][value=draw]').click()`)
    await page.wait(`document.querySelector('[data-map-ready] canvas')`, { timeout: 30000 })
    await page.wait(`!document.getAnimations().some((a) => a.playState === 'running')`)
    return page.run(`(() => { const r = document.querySelector('[data-plot-map]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })()`)
  }
  /* The count's gap from the shape, whose top and bottom are known here in pixels. */
  const beside = async (side, top, bottom) => {
    const at = JSON.parse(await page.run(`(() => { const e = document.querySelector('[data-area-count]'), r = e.getBoundingClientRect(); return JSON.stringify({ side: e.dataset.side, top: r.top, bottom: r.bottom }) })()`))
    assert.equal(at.side, side)
    const gap = side === 'above' ? top - at.bottom : at.top - bottom
    assert.ok(gap > 4 && gap < 20, `the count is ${gap} pixels ${side} the shape`)
  }
  const circle = async (x, y) => {
    await page.run(`document.querySelector('[aria-label=Circle]').click()`)
    await move(x, y)
    await page.press(x, y)
    await move(x + 40, y)
    const first = await figure(page)
    await move(x + 90, y)
    const second = await figure(page)
    assert.ok(second > first && first > 0, `the count did not grow while drawing: ${first}, then ${second}`)
    await page.press(x + 90, y)
    await page.wait(lookUp)
  }

  let [x, y] = await open()
  assert.equal((await page.run(text)).trim(), 'Up to 10,000 hectares')
  await shot('area-start.png')
  await circle(x, y)
  assert.equal(await page.run(over), true, 'a circle across countries is not called too large')
  assert.match(await page.run(text), /Too large to look up/)
  assert.equal(await page.run(`${lookUp}.disabled`), true, 'Look up takes a shape over the limit')
  await shot('area-over.png')

  ;[x, y] = await open()
  await zoomToFarm(page)
  await circle(x, y)
  assert.equal(await page.run(over), false)
  assert.equal(await page.run(`${lookUp}.disabled`), false, 'Look up refuses a shape under the limit')
  await beside('above', y - 90, y + 90)
  await shot('area-under.png')

  await page.run(`document.querySelector('[aria-label="Clear drawing"]').click()`)
  await page.run(`document.querySelector('[aria-label=Outline]').click()`)
  await page.press(x - 80, y - 60)
  await page.press(x + 60, y - 60)
  await move(x + 60, y + 60)
  assert.ok(await figure(page) > 0, 'an outline with two corners and the pointer has no area')
  await beside('below', y - 60, y + 60)
  await shot('area-outline.png')
  await page.key('Escape')
  /* Near the map's top edge there is no room above. */
  const edge = await page.run(`document.querySelector('[data-plot-map]').getBoundingClientRect().top`)
  await circle(x, edge + 110)
  await beside('below', edge + 20, edge + 200)
  await shot('area-top-edge.png')
  console.log('PASS the count grows while drawing, over the limit stops Look up, under it does not')
}, { port: 9481, limit: 120_000 }), { port: 3281 })
