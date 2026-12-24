/**
 * PURPOSE
 *
 *   When a lookup is refused, the red line saying why sits under the lookup box, and the box stays
 *   the size it was. It used to open inside the box and stretch it (owner, 2026-12-24).
 *
 * SUMMARY
 *
 *   - At 1280 and 390 wide: a lookup answered with an error shows its line below the box's bottom
 *     edge, inside the window's width, and the box's height is what it was before.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run `npm run build` first, then `node scripts/refusal-place-browser.mjs [folder for pictures]`.
 *   The page's own fetch is replaced for /api/lookup, so no outside map is asked.
 *
 * → ./shoot.mjs, ../src/components/PlotLookup.tsx, ../src/components/LookupWorkspace.module.css
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, CODE_READ } from './shoot.mjs'

const SHOTS = process.argv[2]
const REFUSED = "The test's own refusal, long enough to need a second line where the window is narrow."
const BOX = `document.querySelector('form[data-intake]').getBoundingClientRect()`

await withServer((origin) => withChrome(async (page) => {
  await page.onNewDocument(`{ const real = window.fetch; window.fetch = (url, ...rest) => String(url?.url ?? url).includes('/api/lookup')
    ? Promise.resolve(new Response(JSON.stringify({ error: ${JSON.stringify(REFUSED)} }), { status: 502, headers: { 'content-type': 'application/json' } })) : real(url, ...rest) }`)
  for (const width of [1280, 390]) {
    await page.resize(width, 800)
    await page.go(origin + '/lookup')
    await page.run(`{ const t = document.querySelector('form[data-intake] textarea')
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, '-9.9, -63.0')
      t.dispatchEvent(new Event('input', { bubbles: true })) }`)
    await page.wait(CODE_READ)
    const before = await page.run(`${BOX}.height`)
    await page.run(`document.querySelector('[data-look-up]').click()`)
    await page.wait(`document.querySelector('[data-refusal]')`)
    const seen = JSON.parse(await page.run(`JSON.stringify((() => { const line = document.querySelector('[data-refusal]').getBoundingClientRect(), box = ${BOX}
      return { words: document.querySelector('[data-refusal]').textContent, below: line.top >= box.bottom, fits: line.left >= 0 && line.right <= innerWidth, height: box.height } })())`))
    if (SHOTS) await page.shot(path.join(SHOTS, `refusal-${width}.png`))
    assert.deepEqual(seen, { words: REFUSED, below: true, fits: true, height: before })
    console.log(`ok   at ${width}: the refusal sits under the box, which stays ${Math.round(before)}px tall`)
  }
}, { port: 9474 }), { port: 3274 })
