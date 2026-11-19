/**
 * PURPOSE
 *
 *   The country result is laid out from the mockup the owner picked (plan 6, task 5): the
 *   background sentence above two yearly tables, side by side on a wide screen and stacked on a
 *   phone, each with its own source line under it. This checks that layout on the built app.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/country-browser.mjs [folder for screenshots]
 *   - Looks up Côte d'Ivoire through the page's own form, in a sealed headless Chrome, at 1440 by
 *     900 and 390 by 844, light and dark. The country data is the app's own, so no live map is
 *     asked.
 *   - At 1440 the two tables' tiles start at the same height, side by side, and the window does
 *     not scroll; at 390 the second sits below the first and nothing scrolls sideways.
 *   - Each table's tile holds a source line, its figures are right-aligned, and the background
 *     tile is labelled as background.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Not in `npm test`: it needs a build and Chrome. It uses scripts/shoot.mjs, the project's
 *   sealed headless instance, torn down by process id. The words themselves are held by
 *   result-text-browser.mjs --only=country.
 *
 * → ../src/components/CountryLookup.tsx
 * → ./shoot.mjs, ./result-text-browser.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3165, chrome: 9365 }
const SHOTS = process.argv[2]

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        await page.onNewDocument(WATCH_ERRORS)
        for (const [width, height] of [[1440, 900], [390, 844]]) {
          for (const theme of ['light', 'dark']) {
            await page.theme(theme)
            await page.resize(width, height)
            await page.go(`${base}/lookup`)
            await page.run(`(() => {
              document.querySelector('input[name=way][value=country]').click()
              const input = document.querySelector('input[name=country]')
              Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, "Côte d'Ivoire")
              input.dispatchEvent(new Event('input', { bubbles: true }))
              input.form.requestSubmit()
            })()`)
            await page.wait('document.querySelector("[data-country] [data-table=hansen] table")', { timeout: 20_000 })
            const seen = JSON.parse(await page.run(`JSON.stringify((() => {
              const box = (q) => document.querySelector(q).getBoundingClientRect()
              const tmf = box('[data-table=tmf]'), hansen = box('[data-table=hansen]')
              return {
                sideBySide: Math.abs(tmf.top - hansen.top) < 2 && hansen.left > tmf.right,
                stacked: hansen.top >= tmf.bottom,
                sourced: ['tmf', 'hansen'].map((t) => !!document.querySelector('[data-table=' + t + '] [data-source]')),
                right: [...document.querySelectorAll('[data-country] tbody td:last-child')].every((d) => getComputedStyle(d).textAlign === 'right'),
                background: document.querySelector('[data-background]').textContent.includes('Background for the country'),
                windowScrolls: document.scrollingElement.scrollHeight > innerHeight,
                sideways: document.scrollingElement.scrollWidth > innerWidth,
                errors: window.__errors,
              }
            })())`))
            if (width === 1440) {
              assert.ok(seen.sideBySide, 'the two tables are not side by side at 1440')
              assert.equal(seen.windowScrolls, false, 'the window scrolls at 1440 by 900')
            } else assert.ok(seen.stacked, 'the two tables are not stacked at 390')
            assert.deepEqual(seen.sourced, [true, true], 'each table carries its source line')
            assert.ok(seen.right, 'a figure is not right-aligned')
            assert.ok(seen.background, 'the background is not labelled as background')
            assert.equal(seen.sideways, false, `the page scrolls sideways at ${width}`)
            assert.deepEqual(seen.errors, [], 'script errors')
            console.log(`ok   ${theme} at ${width}: the tables ${width === 1440 ? 'side by side' : 'stacked'}, each with its source, figures right-aligned`)
            if (SHOTS) await page.shot(path.join(SHOTS, `task-5-country-${theme}-${width}.png`))
          }
        }
      },
      { port: PORTS.chrome, width: 1440, height: 900 },
    )
  },
  { port: PORTS.server },
)
