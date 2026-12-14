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
 *   - Opens Côte d'Ivoire's own page, /countries/CIV, in a sealed headless Chrome, at 1440 by
 *     900 and 390 by 844, light and dark. The country way left the lookup page (owner,
 *     2026-11-21); a country's page draws the same result. The country data is the app's own, so
 *     no live map is asked.
 *   - At 1440 the two tables' tiles start at the same height, side by side, and the window does
 *     not scroll; at 390 the second sits below the first and nothing scrolls sideways.
 *   - Each table's tile holds a source line, its figures are right-aligned, and the background
 *     tile is labelled as background.
 *   - "Background for the country" keeps its own smaller size inside the page frame, beside a plain
 *     heading put in the same frame, which still takes the frame's 17 (review of plan 14).
 *   - The country list, at 1440, 1024, 820 and 390 wide: a zero-loss country's figure reads 0, a
 *     country with no data reads Not available, the widest figure (Canada's) fits its cell, and
 *     on a wide screen each figure lines up with its column head (review PR37-1, PR37-3).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Not in `npm test`: it needs a build and Chrome. It uses scripts/shoot.mjs, the project's
 *   sealed headless instance, torn down by process id. The words themselves are held by
 *   result-text-browser.mjs --only=country.
 *
 * → ../src/components/CountryResult.tsx, ../src/components/page-looks.ts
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
            await page.go(`${base}/countries/CIV`)
            await page.wait('document.querySelector("[data-country] [data-table=hansen] table")', { timeout: 20_000 })
            const seen = JSON.parse(await page.run(`JSON.stringify((() => {
              const box = (q) => document.querySelector(q).getBoundingClientRect()
              const tmf = box('[data-table=tmf]'), hansen = box('[data-table=hansen]')
              return {
                sideBySide: Math.abs(tmf.top - hansen.top) < 2 && hansen.left > tmf.right,
                stacked: hansen.top >= tmf.bottom,
                sourced: ['tmf', 'hansen'].map((t) => !!document.querySelector('[data-table=' + t + '] [data-source]')),
                right: [...document.querySelectorAll('[data-country] tbody td:last-child')].every((d) => getComputedStyle(d).textAlign === 'right'),
                // Said once, above the three tiles, not in each (owner, 2026-11-21).
                background: document.querySelector('[data-country] > h2')?.textContent === 'Background for the country' && !document.querySelector('[data-background]').textContent.includes('Background for the country'),
                // The head leads with one figure box, its caption the map's label; the label also
                // sits beside the Hansen table (owner, 2026-11-21).
                figure: /hectares/.test(document.querySelector('[data-country-figure] strong')?.textContent ?? '') && !!document.querySelector('[data-country-figure] [data-label]'),
                tableLabel: !!document.querySelector('[data-table=hansen] [data-label]'),
                windowScrolls: document.scrollingElement.scrollHeight > innerHeight,
                sideways: document.scrollingElement.scrollWidth > innerWidth,
                // The page frame's title look is a fallback (page-looks.ts): the background heading's
                // own text-15 wins inside it, beside a plain h2 put in the same frame by this check,
                // which still takes the frame's 17 at 600. Each is compared with a span of that size,
                // since a phone draws every step a little larger: size and line height both, since
                // the frame once passed its line height on to a title that set only its size
                // (review PR75-R1).
                headings: (() => {
                  const own = document.querySelector('[data-country] > h2')
                  const probe = (html) => { const t = document.createElement('template'); t.innerHTML = html; const e = t.content.firstChild; own.after(e); return e }
                  const plain = probe('<h2>Plain heading</h2>'), at15 = probe('<span class="text-15">a</span>'), at17 = probe('<span class="text-17">a</span>')
                  const size = (e) => getComputedStyle(e).fontSize + ' / ' + getComputedStyle(e).lineHeight
                  const seen = { own: size(own), plain: size(plain), plainWeight: getComputedStyle(plain).fontWeight, at15: size(at15), at17: size(at17) }
                  for (const e of [plain, at15, at17]) e.remove()
                  return seen
                })(),
                errors: window.__errors,
              }
            })())`))
            assert.equal(seen.headings.own, seen.headings.at15, `the background heading's own text-15 (size / line height) lost to the page frame: ${JSON.stringify(seen.headings)}`)
            assert.equal(seen.headings.plain, seen.headings.at17, `a plain heading in the frame is not at the frame's 17: ${JSON.stringify(seen.headings)}`)
            assert.equal(seen.headings.plainWeight, '600', 'a plain heading in the frame is not at the frame\'s weight 600')
            assert.notEqual(seen.headings.at15, seen.headings.at17, 'the two sizes are the same, so the check shows nothing')
            if (width === 1440) {
              assert.ok(seen.sideBySide, 'the two tables are not side by side at 1440')
              assert.equal(seen.windowScrolls, false, 'the window scrolls at 1440 by 900')
            } else assert.ok(seen.stacked, 'the two tables are not stacked at 390')
            assert.deepEqual(seen.sourced, [true, true], 'each table carries its source line')
            assert.ok(seen.right, 'a figure is not right-aligned')
            assert.ok(seen.background, 'the background is not labelled as background')
            assert.ok(seen.figure, "the head does not lead with the loss figure and its map's label")
            assert.ok(seen.tableLabel, 'the label is not beside the Hansen table')
            assert.equal(seen.sideways, false, `the page scrolls sideways at ${width}`)
            assert.deepEqual(seen.errors, [], 'script errors')
            console.log(`ok   ${theme} at ${width}: the tables ${width === 1440 ? 'side by side' : 'stacked'}, each with its source, figures right-aligned`)
            console.log(`ok   ${theme} at ${width}: the background heading keeps its own ${seen.headings.own} inside the page frame, beside a plain heading at the frame's ${seen.headings.plain}`)
            if (SHOTS) await page.shot(path.join(SHOTS, `task-5-country-${theme}-${width}.png`))
          }
        }

        /* The list: Aruba's map shows no loss, Antarctica has no data, Canada's is the widest figure. */
        for (const [width, height] of [[1440, 900], [1024, 768], [820, 1180], [390, 844]]) {
          await page.theme('light')
          await page.resize(width, height)
          const rows = {}
          for (const q of ['Aruba', 'Antarctica', 'Canada']) {
            await page.go(`${base}/countries?q=${q}`)
            await page.wait(`document.querySelector("[aria-label='Country results'] li")`, { timeout: 20_000 })
            rows[q] = JSON.parse(await page.run(`JSON.stringify((() => {
              const row = document.querySelector("[aria-label='Country results'] li a")
              const loss = row.children[2], head = document.querySelector("[aria-label='Country results'] > div > span:nth-child(3)")
              // The figure as drawn, without the unit read aloud or the phone's unit.
              const drawn = loss.cloneNode(true)
              drawn.querySelectorAll('.sr-only, [aria-hidden]').forEach((e) => e.remove())
              const figure = drawn.textContent
              return {
                figure: figure.trim(),
                fits: loss.scrollWidth <= loss.clientWidth + 1,
                // The heads are hidden where the list folds to one column.
                lined: !head.getClientRects().length || Math.abs(head.getBoundingClientRect().right - loss.getBoundingClientRect().right) < 2,
                sideways: document.scrollingElement.scrollWidth > innerWidth,
                errors: window.__errors,
              }
            })())`))
            assert.deepEqual(rows[q].errors, [], `script errors on the list for ${q}`)
            assert.equal(rows[q].sideways, false, `the list scrolls sideways at ${width}`)
            assert.ok(rows[q].fits, `${q}'s figure is wider than its cell at ${width}`)
            assert.ok(rows[q].lined, `${q}'s figure does not line up with its column head at ${width}`)
          }
          assert.equal(rows.Aruba.figure, '0', `a zero-loss country reads ${rows.Aruba.figure} at ${width}`)
          assert.equal(rows.Antarctica.figure, 'Not available', `a country with no data reads ${rows.Antarctica.figure}`)
          assert.match(rows.Canada.figure, /^[\d,]+$/, `Canada's figure reads ${rows.Canada.figure}`)
          console.log(`ok   the list at ${width}: 0 for no loss, Not available for no data, ${rows.Canada.figure} fits its cell`)
          if (SHOTS) await page.shot(path.join(SHOTS, `country-list-${width}.png`))
        }
      },
      { port: PORTS.chrome, width: 1440, height: 900 },
    )
  },
  { port: PORTS.server },
)
