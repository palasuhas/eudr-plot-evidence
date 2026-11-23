/**
 * PURPOSE
 *
 *   Checks, in a real browser on a narrow touch screen, the drawing tools that float over the map:
 *   they all fit inside their bar, a tap on the map with no tool chosen draws nothing, pressing a
 *   tool again puts it down, and Outline cannot be put down while its corners are placed, so a
 *   half-drawn outline is never thrown away by accident.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/drawing-tools-browser.mjs [folder for pictures]
 *   - No lookup or AI is asked; nothing needs .env.local.
 *   - Checks at 320 wide with touch: no Hand or Pointer tool; every control inside the bar; Outline
 *     pressed twice is put down; a tap with no tool places no corner; with Outline picked, two taps
 *     place two corners and leave Outline unable to be put down (review of PR #50, M3).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The corner count is read from the toolbar's status line. Taps go through ./shoot.mjs `press`.
 *   Not in `npm test`: it needs a build and Chrome.
 *
 * → ../src/components/PlotLookup.tsx, ../src/components/PlotMap.tsx
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome } from './shoot.mjs'

const SHOTS = process.argv[2]
const OUTLINE = '[aria-label=Outline]'
const status = `document.querySelector('[data-draw-toolbar] [role=status]').textContent`
const pressed = `document.querySelector('${OUTLINE}').getAttribute('aria-pressed')`

await withServer((origin) => withChrome(async (page) => {
  await page.resize(320, 844)
  await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: true })
  await page.go(origin + '/lookup')
  await page.run(`document.querySelector('[name=way][value=draw]').click()`)
  await page.wait(`document.querySelector('[data-map-ready] canvas')`, { timeout: 30000 })
  await page.wait(`!document.getAnimations().some((a) => a.playState === 'running')`)

  assert.equal(await page.run(`!!document.querySelector('[aria-label=Hand], [aria-label=Pointer]')`), false, 'no Hand or Pointer tool')
  assert.equal(await page.run(`(() => {
    const bar = document.querySelector('[data-draw-toolbar]').getBoundingClientRect()
    return [...document.querySelectorAll('[data-draw-toolbar] button')].filter((b) => b.offsetParent).every((b) => {
      const r = b.getBoundingClientRect()
      return r.left >= bar.left && r.right <= bar.right + 1 && r.top >= bar.top && r.bottom <= bar.bottom + 1
    })
  })()`), true, 'the bar holds every touch control')

  /* Outline starts picked; pressed again it is put down, and a tap then draws nothing. */
  await page.run(`document.querySelector('${OUTLINE}').click()`)
  assert.equal(await page.run(pressed), 'false')
  const [x, y] = await page.run(`(() => {
    const r = document.querySelector('[data-plot-map]').getBoundingClientRect()
    return [r.x + r.width / 2, r.y + r.height / 2]
  })()`)
  await page.press(x, y)
  assert.equal(await page.run(status), '0 corners placed')
  if (SHOTS) await page.shot(path.join(SHOTS, 'narrow-toolbar.png'))

  /* Picked again, two taps place two corners, and Outline can no longer be put down. */
  await page.run(`document.querySelector('${OUTLINE}').click()`)
  assert.equal(await page.run(pressed), 'true')
  await page.press(x - 40, y)
  await page.press(x + 40, y)
  await page.wait(`${status} === '2 corners placed'`)
  assert.equal(await page.run(`document.querySelector('${OUTLINE}').disabled`), true, 'Outline cannot be put down with corners placed')
  assert.equal(await page.run(`document.querySelector('[aria-label=Circle]').disabled`), true, 'Circle waits too')
  console.log('PASS neutral tool toggle, outline kept while drawing, and 320px touch toolbar containment')
}, { port: 9465 }), { port: 3265 })
