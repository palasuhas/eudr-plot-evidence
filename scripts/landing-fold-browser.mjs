/**
 * PURPOSE
 *
 *   On a desktop screen the landing page's first screen is one map: the headline, the two
 *   buttons and the legend of the three sources, on cards over it (owner, 2026-12-24). This check
 *   opens the page at common desktop sizes and fails if the map is cut off at the bottom of the
 *   window or its title card and legend run into each other, or if the page's equal buttons or its
 *   footer's edges drift at any size.
 *
 * SUMMARY
 *
 *   - Serves the production build and opens it in a sealed headless Chrome (./shoot.mjs).
 *   - At each desktop size, fails if the bottom of the map falls below the window, or if the
 *     title card and the legend overlap. The three steps start under the map (owner, 2026-12-15,
 *     replacing 2026-11-23's rule that they fit the first screen).
 *   - At every size, fails if the two equal buttons differ in size, wrap a label or are missing, if
 *     either edge of the footer is off the page's, or if the page scrolls sideways.
 *   - Takes a screenshot at every size, phones and tablets too, and prints each section's box, so
 *     a phone or tablet layout can be compared before and after a change. The map unfolds into
 *     one column at those sizes and may run below the window.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Usage: `npm run build`, then `node scripts/landing-fold-browser.mjs [shots-dir] [prefix]`.
 *   Each size is the visible page, not the screen: 1366x657 and 1280x600 stand for a laptop's
 *   screen once Chrome's tabs, address bar and the taskbar have taken their share (review PR44-R7).
 *   The window height is the viewport height (setDeviceMetricsOverride), so `svh` units resolve
 *   to it.
 *
 * → ./shoot.mjs, ../src/app/page.tsx
 */
import { withServer, withChrome } from './shoot.mjs'

const PORTS = { server: 3184, chrome: 9384 }
const [SHOTS = 'shots', PREFIX = 'landing'] = process.argv.slice(2)
const DESKTOP = [[1025, 608], [1055, 672], [1100, 640], [1200, 700], [1280, 740], [1280, 600], [1366, 657], [1280, 720], [1280, 800], [1366, 768], [1440, 709], [1440, 900], [1536, 864], [1920, 1080], [2560, 1440]]
const OTHER = [[320, 640], [390, 844], [472, 900], [486, 900], [768, 1024], [820, 1180], [1024, 768]]

const MEASURE = `JSON.stringify((() => {
  const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round) }
  const buttons = ['/lookup', '/check'].map((href) => { const r = document.querySelector('main section:first-child a[href="' + href + '"]').getBoundingClientRect(); return [r.width, r.height, r.top] })
  /* How many lines each label takes, counted from its words: a taller label can still fit the button's
   * least height, so the button's own height would not show it. */
  const lines = ['/lookup', '/check'].map((href) => {
    const words = [...document.querySelector('main section:first-child a[href="' + href + '"]').childNodes].find((node) => node.nodeType === 3)
    const range = document.createRange(); range.selectNodeContents(words)
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size
  })
  /* Both edges of the footer's two rows, the logo with its links and the last line, each measured
   * from the page's own edge. */
  const edges = (element) => { const r = element.getBoundingClientRect(); return [r.left, r.right] }
  const page = edges(document.querySelector('#how'))
  const footer = [document.querySelector('footer nav').parentElement, [...document.querySelectorAll('footer p')].at(-1)].flatMap((row) => edges(row).map((edge, i) => Math.round(edge - page[i])))
  /* The app's own pane scrolls, not the document, so sideways scroll is read from both. */
  const pane = document.querySelector('[data-pane]')
  const scrollX = Math.max(document.documentElement.scrollWidth - innerWidth, pane.scrollWidth - pane.clientWidth)
  const title = document.querySelector('#intro').closest('.animate-rise').getBoundingClientRect(), legend = document.querySelector('#sources').getBoundingClientRect()
  const overlap = title.right > legend.left && title.bottom > legend.top
  return { overlap, bar: box('header'), hero: box('main section'), image: box('main figure img'), how: box('#how'), h1: getComputedStyle(document.querySelector('h1')).fontSize, buttons, lines, footer, scrollX }
})())`

let failures = 0
await withServer(async (base) => {
  await withChrome(async (page) => {
    for (const [width, height] of [...DESKTOP, ...OTHER]) {
      await page.resize(width, height)
      await page.go(`${base}/`)
      await page.wait('[...document.images].every((img) => img.complete)')
      const m = JSON.parse(await page.run(MEASURE))
      /* The map fits the window on a desktop screen; the steps start under it (owner, 2026-12-15). */
      const bottom = m.hero[1] + m.hero[3]
      const desktop = DESKTOP.some(([w, h]) => w === width && h === height)
      const fits = bottom <= height
      const faults = [
        desktop && !fits && `the map is cut off by ${bottom - height}px`,
        desktop && m.overlap && 'the title card and the legend overlap',
        m.buttons.some(([w]) => w === 0) && 'a button is missing',
        [0, 1].some((i) => Math.abs(m.buttons[0][i] - m.buttons[1][i]) > 1) && 'the two buttons differ in size',
        m.lines.some((count) => count !== 1) && 'a button’s label wraps',
        m.footer.some((gap) => Math.abs(gap) > 1) && 'the footer is off the page’s edges',
        m.scrollX > 0 && 'the page scrolls sideways',
      ].filter(Boolean)
      failures += faults.length
      if (faults.length) console.log(`${width}x${height} FAILED: ${faults.join('; ')}`)
      console.log(`${width}x${height}`, desktop ? (fits ? 'fits' : 'cut off') : 'not desktop', JSON.stringify(m))
      await page.shot(`${SHOTS}/${PREFIX}-${width}x${height}.png`)
    }
  }, { port: PORTS.chrome, width: 1440, height: 900 })
}, { port: PORTS.server })
if (failures) process.exitCode = 1
