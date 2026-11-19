/**
 * PURPOSE
 *
 *   The app's typeface, Public Sans, is meant to come from the app's own address, never from
 *   Google while a person reads the page, and its digits are meant to line up in tables. This
 *   check opens the built app and shows both, with a picture of a column of figures.
 *
 * SUMMARY
 *
 *   - The page's text is drawn in Public Sans, and every font file the page loaded came from the
 *     app's own address.
 *   - A column of figures set in it has every digit the same width, while the same figures with
 *     tabular digits switched off do not: the feature is really in the file, not assumed.
 *   - Saves a screenshot of the column, if a folder is named.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run `npm run build` first, then `node scripts/font-browser.mjs [folder]`. It serves the
 *   production build and drives a sealed headless Chrome, both through ./shoot.mjs.
 *   The column
 *     Put into the page by the check, not part of the app, so it costs the app nothing.
 *
 * → ./shoot.mjs, ../src/app/layout.tsx, ../src/app/globals.css
 * → ../docs/plans/5-interface/libraries.md#typeface
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3158, chrome: 9358 }
const SHOTS = process.argv[2]
const FIGURES = ['1 111.11', '8 888.88', '2 024.07', '17.4', '0.03']

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        await page.onNewDocument(WATCH_ERRORS)
        await page.resize(1440, 900)
        await page.go(`${base}/lookup`)
        const state = await page.run(`(async () => {
          await document.fonts.ready
          const family = getComputedStyle(document.body).fontFamily
          const fonts = performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /\\.(woff2?|ttf|otf)(\\?|$)/.test(n))
          const column = document.createElement('div')
          column.id = 'digits'
          column.style.cssText = 'position:fixed;inset:16px auto auto 16px;padding:16px;background:var(--color-surface);z-index:9;display:flex;gap:32px'
          const make = (numeric) => {
            const box = document.createElement('div')
            box.style.fontVariantNumeric = numeric
            box.style.textAlign = 'right'
            box.style.fontSize = '17px'
            box.innerHTML = '<div style="font-size:12px;color:var(--color-muted)">' + numeric + '</div>' + ${JSON.stringify(FIGURES)}.map((f) => '<div>' + f + '</div>').join('')
            column.append(box)
            return box
          }
          const tabular = make('tabular-nums')
          const proportional = make('proportional-nums')
          document.body.append(column)
          await document.fonts.ready
          const widths = (box) => [...'0123456789'].map((d) => { const s = document.createElement('span'); s.textContent = d.repeat(10); box.append(s); const w = s.getBoundingClientRect().width; s.remove(); return Math.round(w * 100) / 100 })
          return {
            errors: window.__errors,
            family,
            loaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family),
            fonts,
            tabular: widths(tabular),
            proportional: widths(proportional),
          }
        })()`)
        assert.deepEqual(state.errors, [], 'script errors')
        assert.match(state.family, /Public Sans/i, `the body is not set in Public Sans: ${state.family}`)
        assert.ok(state.loaded.some((f) => /Public Sans/i.test(f)), `Public Sans did not load: ${state.loaded}`)
        assert.ok(state.fonts.length > 0, 'no font file was requested at all')
        assert.deepEqual(state.fonts.filter((u) => !u.startsWith(base)), [], 'a font came from another address')
        assert.equal(new Set(state.tabular).size, 1, `tabular digits differ in width: ${state.tabular}`)
        assert.ok(new Set(state.proportional).size > 1, 'proportional digits are all one width, so the test shows nothing')
        if (SHOTS) {
          await page.resize(1440, 900)
          await page.shot(path.join(SHOTS, 'task-2-digits.png'))
        }
        console.log(`ok   Public Sans from ${state.fonts.length} file(s) on the app's own address`)
        console.log(`ok   tabular digits one width (${state.tabular[0]}px for ten), proportional ones not (${Math.min(...state.proportional)} to ${Math.max(...state.proportional)})`)
      },
      { port: PORTS.chrome },
    )
  },
  { port: PORTS.server },
)
