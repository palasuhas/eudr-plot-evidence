/**
 * PURPOSE
 *
 *   On a desktop screen the landing page should show its introduction and all three steps
 *   ("Choose a place", "Read the evidence", "Keep a record") without scrolling. This check opens
 *   the page at common desktop sizes and fails if any step is cut off at the bottom of the window.
 *
 * SUMMARY
 *
 *   - Serves the production build and opens it in a sealed headless Chrome (./shoot.mjs).
 *   - At each desktop size, fails if the bottom of the three steps falls below the window.
 *   - At every size, fails if the two equal buttons differ in width, if the footer does not line
 *     up with the page above it, or if the page scrolls sideways.
 *   - Takes a screenshot at every size, phones and tablets too, and prints each section's box, so
 *     a phone or tablet layout can be compared before and after a change. The steps may fall below
 *     the window at those sizes.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Usage: `npm run build`, then `node scripts/landing-fold-browser.mjs [shots-dir] [prefix]`.
 *   Each size is the visible page, not the screen: 1366x657 and 1280x600 stand for a laptop's
 *   screen once Chrome's tabs, address bar and the taskbar have taken their share (review PR44-R7).
 *   The window height is the viewport height (setDeviceMetricsOverride), so `svh` units resolve
 *   to it.
 *
 * → ./shoot.mjs, ../src/app/landing.module.css
 */
import { withServer, withChrome } from './shoot.mjs'

const PORTS = { server: 3184, chrome: 9384 }
const [SHOTS = 'shots', PREFIX = 'landing'] = process.argv.slice(2)
const DESKTOP = [[1280, 600], [1366, 657], [1280, 720], [1280, 800], [1366, 768], [1440, 709], [1440, 900], [1536, 864], [1920, 1080], [2560, 1440]]
const OTHER = [[320, 640], [390, 844], [768, 1024], [820, 1180], [1024, 768]]

const MEASURE = `JSON.stringify((() => {
  const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round) }
  const left = (element) => element.getBoundingClientRect().left
  const buttons = ['/lookup', '/check'].map((href) => document.querySelector('main a[href="' + href + '"]').getBoundingClientRect().width)
  /* The footer's logo and its last line, each measured from the page's own left edge. */
  const footer = [document.querySelector('footer a'), [...document.querySelectorAll('footer p')].at(-1)].map((element) => Math.round(left(element) - left(document.querySelector('#how'))))
  /* The app's own pane scrolls, not the document, so sideways scroll is read from both. */
  const pane = document.querySelector('[data-pane]')
  const scrollX = Math.max(document.documentElement.scrollWidth - innerWidth, pane.scrollWidth - pane.clientWidth)
  return { bar: box('header'), hero: box('main section'), image: box('main figure img'), how: box('#how'), h1: getComputedStyle(document.querySelector('h1')).fontSize, buttons, footer, scrollX }
})())`

let failures = 0
await withServer(async (base) => {
  await withChrome(async (page) => {
    for (const [width, height] of [...DESKTOP, ...OTHER]) {
      await page.resize(width, height)
      await page.go(`${base}/`)
      await page.wait('[...document.images].every((img) => img.complete)')
      const m = JSON.parse(await page.run(MEASURE))
      const bottom = m.how[1] + m.how[3]
      const desktop = DESKTOP.some(([w, h]) => w === width && h === height)
      const fits = bottom <= height
      const faults = [
        desktop && !fits && 'the steps are cut off',
        Math.abs(m.buttons[0] - m.buttons[1]) > 1 && 'the two buttons differ in width',
        m.footer.some((gap) => Math.abs(gap) > 1) && 'the footer is off the page’s left edge',
        m.scrollX > 0 && 'the page scrolls sideways',
      ].filter(Boolean)
      failures += faults.length
      if (faults.length) console.log(`${width}x${height} FAILED: ${faults.join('; ')}`)
      console.log(`${width}x${height}`, desktop ? (fits ? 'fits' : `CUT OFF by ${bottom - height}px`) : 'not desktop', JSON.stringify(m))
      await page.shot(`${SHOTS}/${PREFIX}-${width}x${height}.png`)
    }
  }, { port: PORTS.chrome, width: 1440, height: 900 })
}, { port: PORTS.server })
if (failures) process.exitCode = 1
