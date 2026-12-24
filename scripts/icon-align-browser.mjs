/**
 * PURPOSE
 *
 *   An icon beside words should sit level with them. Rounding of a fractional line height left
 *   the sidebar's, the way switch's and the drawing tools' icons about a pixel and a half below
 *   their words, and the About and Next steps lists' icons a whole line low (owner, 2026-11-21).
 *   This watches the built app so neither comes back.
 *
 * SUMMARY
 *
 *   - At 1440 and 390 wide, every sidebar row, way, Look up, Choose file and drawing tool: the icon's middle within
 *     half a pixel of the middle of its words' capital letters.
 *   - The About and Next steps lists: each icon level with its item's first line, within 1.5
 *     pixels.
 *   - It cannot say how alignment looks to a person: it measures boxes and font metrics.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run `npm run build` first, then `node scripts/icon-align-browser.mjs`.
 *   capMid
 *     The words' baseline is their text box's top plus the font's ascent, as the canvas reports
 *     it for the same font; the capitals' middle is half a cap height above the baseline.
 *
 * → ./shoot.mjs, ../src/app/globals.css (svg[data-glyph]), ../src/components/page-looks.ts
 */
import assert from 'node:assert/strict'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3166, chrome: 9366 }

/** For each element the selector finds: the icon's middle less the words' capital middle, in px. */
const OFFSETS = (selector) => `JSON.stringify((() => {
  const c = document.createElement('canvas').getContext('2d')
  return [...document.querySelectorAll(${JSON.stringify(selector)})].filter((e) => e.getClientRects().length && e.querySelector('svg')?.getBoundingClientRect().width).map((e) => {
    const r = e.querySelector('svg').getBoundingClientRect()
    const t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.textContent.trim() && n.parentElement.checkVisibility() ? 1 : 2 }).nextNode()
    if (!t) return null
    const range = document.createRange(); range.selectNodeContents(t)
    const line = range.getClientRects()[0]
    // An icon drawn above its words, as the About page's principles have on a desktop, is not beside them.
    if (r.bottom <= line.top) return null
    const cs = getComputedStyle(t.parentElement); c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily
    const m = c.measureText('H')
    const capMid = line.top + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent / 2
    return { words: t.textContent.trim().slice(0, 24), off: Math.round(((r.top + r.bottom) / 2 - capMid) * 10) / 10 }
  }).filter(Boolean)
})())`

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        await page.onNewDocument(WATCH_ERRORS)
        for (const width of [1440, 390]) {
          await page.resize(width, 900)
          await page.go(`${base}/lookup`)
          const rows = [...JSON.parse(await page.run(OFFSETS('[data-rail] a, main fieldset label')))]
          rows.push(...JSON.parse(await page.run(OFFSETS('[data-look-up]'))))
          await page.run(`document.querySelector('input[name=way][value=file]').click()`)
          await page.wait(`document.querySelector('[data-choose-file]')`)
          rows.push(...JSON.parse(await page.run(OFFSETS('[data-choose-file]'))))
          await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
          await page.wait(`document.querySelector('main:not([data-start]) [role=toolbar] button')`, { timeout: 10_000 })
          rows.push(...JSON.parse(await page.run(OFFSETS('main [role=toolbar] button'))).filter((r) => r.words))
          assert.ok(rows.length >= 3, `only ${rows.length} icon rows found at ${width}`)
          const off = rows.filter((r) => Math.abs(r.off) > 0.5)
          assert.deepEqual(off, [], `icons off their words' capitals at ${width}`)
          for (const [path, selector] of [['/about', 'main li'], ['/next-steps', 'main ol li']]) {
            await page.go(`${base}${path}`)
            const items = JSON.parse(await page.run(OFFSETS(selector)))
            assert.ok(items.length >= 3, `no list items found on ${path}`)
            const low = items.filter((r) => Math.abs(r.off) > 1.5)
            assert.deepEqual(low, [], `list icons off their first line on ${path} at ${width}`)
          }
          console.log(`ok   at ${width}: ${rows.length} sidebar, way and tool icons level with their words; About and Next steps icons on their first line`)
        }
        assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
      },
      { port: PORTS.chrome },
    )
  },
  { port: PORTS.server },
)
