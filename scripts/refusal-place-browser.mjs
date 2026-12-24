/**
 * PURPOSE
 *
 *   The red line saying why a lookup was refused, the grey line for text code cannot read, the line
 *   saying Look up will use the AI and the one saying the AI is reading all sit under the lookup box, and the box stays the size it
 *   was. They used to open inside the box and stretch it (owner, 2026-12-24).
 *
 * SUMMARY
 *
 *   - At 1280 and 390 wide: a lookup answered with an error shows its line below the box's bottom
 *     edge, inside the window's width, and the box's height is what it was before. The same holds
 *     for the grey line and the AI's line, beside a coordinate that shows neither.
 *   - While the AI reads, its line and Cancel sit under the box; Cancel brings the AI's notice back.
 *   - Draw on map shows no line about the box's text; going back to Coordinates shows it again.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run `npm run build` first, then `node scripts/refusal-place-browser.mjs [folder for pictures]`.
 *   The page's own fetch is replaced for /api/lookup, so no outside map is asked. For the last line
 *   the page's data is told an account is signed in and /api/ai never answers, so no database, no
 *   account and no AI is used; the server itself would still refuse that visitor.
 *
 * → ./shoot.mjs, ../src/components/PlotLookup.tsx, ../src/components/LookupWorkspace.module.css
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, CODE_READ } from './shoot.mjs'

const SHOTS = process.argv[2]
const FIND = { unread: ['[data-code-unread]', "Hello, it's Maria"], notice: ['[data-ai-notice]', 'The farm is at -9.9, -63.0'] }
const REFUSED = "The test's own refusal, long enough to need a second line where the window is narrow."
const BOX = `document.querySelector('form[data-intake]').getBoundingClientRect()`

await withServer((origin) => withChrome(async (page) => {
  await page.onNewDocument(`{ const real = window.fetch; window.fetch = (url, ...rest) => String(url?.url ?? url).includes('/api/lookup')
    ? Promise.resolve(new Response(JSON.stringify({ error: ${JSON.stringify(REFUSED)} }), { status: 502, headers: { 'content-type': 'application/json' } })) : real(url, ...rest) }`)
  for (const width of [1280, 390]) {
    await page.resize(width, 800)
    await page.go(origin + '/lookup')
    const type = (words) => page.run(`{ const t = document.querySelector('form[data-intake] textarea')
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, ${JSON.stringify(words)})
      t.dispatchEvent(new Event('input', { bubbles: true })) }`)
    await type('-9.9, -63.0')
    await page.wait(CODE_READ)
    const before = await page.run(`${BOX}.height`)
    assert.equal(await page.run(`!!document.querySelector('[data-under-box]')`), false, 'a coordinate code reads shows no line')
    for (const [name, [line, words]] of Object.entries(FIND)) {
      await type(words)
      await page.wait(`document.querySelector('${line}')`)
      const at = JSON.parse(await page.run(`JSON.stringify((() => { const p = document.querySelector('${line}').getBoundingClientRect(), box = ${BOX}
        return { below: p.top >= box.bottom, fits: p.left >= 0 && p.right <= innerWidth, height: box.height } })())`))
      if (SHOTS) await page.shot(path.join(SHOTS, `${name}-${width}.png`))
      assert.deepEqual(at, { below: true, fits: true, height: before }, name)
      console.log(`ok   at ${width}: the ${name} line sits under the box, which keeps its height`)
    }
    const way = (value) => page.run(`document.querySelector('input[type=radio][value=${value}]').click()`)
    await way('draw')
    await page.wait(`document.querySelector('form[data-intake]').hidden`)
    assert.equal(await page.run(`!!document.querySelector('[data-under-box]')`), false, 'drawing shows no line about the text')
    await way('coordinates')
    await page.wait(`document.querySelector('[data-ai-notice]')`)
    await type('-9.9, -63.0')
    await page.wait(CODE_READ)
    await page.run(`document.querySelector('[data-look-up]').click()`)
    await page.wait(`document.querySelector('[data-refusal]')`)
    const seen = JSON.parse(await page.run(`JSON.stringify((() => { const line = document.querySelector('[data-refusal]').getBoundingClientRect(), box = ${BOX}
      return { words: document.querySelector('[data-refusal]').textContent, below: line.top >= box.bottom, fits: line.left >= 0 && line.right <= innerWidth, height: box.height } })())`))
    if (SHOTS) await page.shot(path.join(SHOTS, `refusal-${width}.png`))
    assert.deepEqual(seen, { words: REFUSED, below: true, fits: true, height: before })
    console.log(`ok   at ${width}: the refusal sits under the box, which stays ${Math.round(before)}px tall`)
  }

  await page.onNewDocument(`{ const signedIn = (part) => { if (typeof part?.[1] === 'string') part[1] = part[1].replaceAll('"account":null', '"account":{"name":"Test Person","email":"test@example.test"}'); return part }
    const parts = self.__next_f = self.__next_f || [], push = parts.push.bind(parts)
    let next = push
    Object.defineProperty(parts, 'push', { get: () => (...some) => next(...some.map(signedIn)), set: (made) => { next = made } })
    const real = window.fetch; window.fetch = (url, ...rest) => String(url?.url ?? url).includes('/api/ai') ? new Promise(() => {}) : real(url, ...rest) }`)
  for (const width of [1280, 390]) {
    await page.resize(width, 800)
    await page.go(origin + '/lookup')
    const type = (words) => page.run(`{ const t = document.querySelector('form[data-intake] textarea')
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, ${JSON.stringify(words)})
      t.dispatchEvent(new Event('input', { bubbles: true })) }`)
    await type(FIND.notice[1])
    await page.wait(`document.querySelector('[data-ai-notice]')`)
    const before = await page.run(`${BOX}.height`)
    await page.run(`document.querySelector('[data-look-up]').click()`)
    await page.wait(`document.querySelector('[data-ai-reading]')`)
    const at = JSON.parse(await page.run(`JSON.stringify((() => { const p = document.querySelector('[data-ai-reading]').getBoundingClientRect(), box = ${BOX}
      return { below: p.top >= box.bottom, fits: p.left >= 0 && p.right <= innerWidth, height: box.height } })())`))
    if (SHOTS) await page.shot(path.join(SHOTS, `reading-${width}.png`))
    assert.deepEqual(at, { below: true, fits: true, height: before })
    await page.run(`document.querySelector('[data-ai-reading] button').click()`)
    await page.wait(`!document.querySelector('[data-ai-reading]') && document.querySelector('[data-ai-notice]')`)
    console.log(`ok   at ${width}: the AI is reading line sits under the box, which keeps its height, and Cancel ends it`)
  }
}, { port: 9474 }), { port: 3274 })
