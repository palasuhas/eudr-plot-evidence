/**
 * PURPOSE
 *
 *   The design reference page must show on a laptop and on preview links, answer "page not
 *   found" on the public site, and print the values the app really uses. This checks all three
 *   on a production build, and takes the pictures for plan 14's task 3.
 *
 * SUMMARY
 *
 *   - Serves the build once as the public site (VERCEL_ENV=production): /design must answer 404
 *     while the home page answers 200.
 *   - Serves it again as a preview: /design must answer 200, with no script errors.
 *   - Reads the printed values at 1280 wide: the six fixed text sizes, the four named corners,
 *     the twelve gaps and four weights must match the scale; both shadows and every colour must
 *     print a value.
 *   - In dark mode, the `shadow-card` class must draw no shadow and `shadow-float` the deeper one.
 *   - At 390 wide, the page must not scroll sideways.
 *   - Given a folder, saves the whole page in light and dark, at 1280 and 390 wide.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run after `npm run build`:
 *     node scripts/design-page-browser.mjs [folder for pictures]
 *   Whole-page pictures
 *     The app scrolls inside its pane, not the window, so the window is made as tall as the pane's
 *     content before each picture. Past TALLEST, a second picture shows the page's end.
 *   VERCEL_ENV
 *     Set on this process before each server starts; the server inherits it.
 *
 * → ../src/app/design/page.tsx
 * → ../src/proxy.ts
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { GAPS, WEIGHT_SCALE } from './design-reader.mjs'

const PORTS = { live: 3201, preview: 3202, chrome: 9401 }
const SHOTS = process.argv[2]
/* About the tallest picture Chrome takes; a longer page gets a second picture of its end. */
const TALLEST = 16000

process.env.VERCEL_ENV = 'production'
await withServer(
  async (base) => {
    const hidden = await fetch(`${base}/design`)
    const home = await fetch(`${base}/`)
    assert.equal(hidden.status, 404, 'the design page shows on the public site')
    assert.equal(home.status, 200, 'the home page does not answer, so the 404 proves nothing')
    console.log('ok   public site: /design answers 404, beside / answering 200')
  },
  { port: PORTS.live },
)

delete process.env.VERCEL_ENV
await withServer(
  async (base) => {
    assert.equal((await fetch(`${base}/design`)).status, 200, 'the design page does not show on a preview')
    await withChrome(
      async (page) => {
        await page.onNewDocument(WATCH_ERRORS)
        await page.theme('light')
        await page.resize(1280, 900)
        await page.go(`${base}/design`)
        await page.wait(`[...document.querySelectorAll('[data-measured]')].every((c) => c.textContent)`)
        const read = (selector) => page.run(`[...document.querySelectorAll(${JSON.stringify(selector)})].map((c) => c.textContent)`)
        const sections = (id) => `#${id} ~ ul [data-measured]`
        const text = await read(sections('text'))
        const corners = await read(sections('corners'))
        const gaps = await read(sections('gaps'))
        const weights = await read(sections('weights'))
        const colours = await read(sections('colours'))
        const shadows = await read(sections('shadows'))
        assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
        assert.deepEqual(text.slice(2), ['32px', '24px', '17px', '15px', '13px', '12px'], 'the fixed text sizes')
        assert.deepEqual(corners.slice(0, 4), ['6px', '8px', '12px', '16px'], 'the named corners')
        assert.deepEqual(gaps, GAPS.map((g) => `${g}px`), 'the gaps')
        assert.deepEqual(weights, WEIGHT_SCALE.map(String), 'the weights')
        assert.ok(shadows.length === 3 && shadows.every((s) => s !== 'none'), `all three shadows draw in light mode: ${shadows}`)
        assert.ok(colours.length > 30 && colours.every((c) => /^#[0-9a-f]{6}/.test(c)), `a colour did not print a value: ${colours}`)
        console.log(`ok   preview: /design answers 200; ${text.length} text sizes, ${corners.length} corners, ${gaps.length} gaps, ${weights.length} weights, ${colours.length} colours, ${shadows.length} shadows read as the scale says`)

        await page.theme('dark')
        await page.wait(`document.querySelector('#shadows ~ ul [data-measured]').textContent === 'none'`, { timeout: 5000 }).catch(() => {})
        const [card, float] = await read(sections('shadows'))
        assert.equal(card, 'none', 'the card shadow class stays on in dark mode')
        assert.match(float, /at 75%/, `the float shadow class is not dark mode's deeper shadow: ${float}`)
        console.log('ok   dark mode: the card shadow class is off, the float shadow class takes the deeper shadow')
        await page.theme('light')

        await page.resize(390, 844)
        await page.go(`${base}/design`)
        const sideways = await page.run(`(() => { const pane = document.querySelector('[data-pane]'); return pane.scrollWidth - pane.clientWidth })()`)
        assert.equal(sideways, 0, `the page scrolls sideways at 390 wide, by ${sideways} pixels`)
        console.log('ok   390 wide: no sideways scroll')

        if (SHOTS) {
          for (const theme of ['light', 'dark']) {
            for (const width of [1280, 390]) {
              await page.theme(theme)
              await page.resize(width, 900)
              await page.go(`${base}/design`)
              await page.wait(`[...document.querySelectorAll('[data-measured]')].every((c) => c.textContent)`)
              const tall = await page.run(`document.querySelector('[data-pane]').scrollHeight + 120`)
              await page.resize(width, Math.min(tall, TALLEST))
              await page.shot(path.join(SHOTS, `task-3-reference-${theme}-${width}.png`))
              if (tall > TALLEST) {
                await page.run(`document.querySelector('[data-pane]').scrollTop = 1e6`)
                await page.shot(path.join(SHOTS, `task-3-reference-${theme}-${width}-end.png`))
              }
            }
          }
          console.log(`ok   pictures in ${SHOTS}`)
        }
      },
      { port: PORTS.chrome },
    )
  },
  { port: PORTS.preview },
)
