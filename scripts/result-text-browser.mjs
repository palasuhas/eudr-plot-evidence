/**
 * PURPOSE
 *
 *   A redesign must not change what a result says. This check looks up the same plot, spot and
 *   country on the built app and compares every word of each result with a copy taken before the
 *   redesign, so a reworded, dropped or reordered line fails.
 *
 * SUMMARY
 *
 *   - Looks up a 300 m circle in Rondônia, a spot in the Amazon and Côte d'Ivoire, through the
 *     page's own forms, in a sealed headless Chrome on a production build.
 *   - Reads each result's text as the page holds it, not as styled, with the spacing removed so a
 *     new layout cannot change it, and the lookup's date and time masked, since those change on
 *     every run. Every letter must still be there, in the same order.
 *   - The result labels (plan 6, task 17) are left out of the reading: they are new words, held
 *     by labels.test.mjs, and every other word must still match the copy saved before them.
 *   - `--save` writes the copy; without it, the text must match the saved copy exactly.
 *   - `--only=<case>` runs one case: `country` reads no live map, so it runs while the forest maps
 *     are down.
 *   - The country result is two tables since plan 6's task 5, where it was one. Its text is put
 *     back into the old order from the page's own pieces (OLD_COUNTRY_ORDER) and that must match
 *     the saved copy exactly, so every word and figure is still held, letter by letter.
 *   - Without `--save` it also checks the workspace (plan 5, task 4): nothing above a result moves
 *     when it arrives, the result pane scrolls by itself while the window holds still, and
 *     closing the pane gives the map its width back. A folder after the flags gets screenshots.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run `npm run build` first, then `node scripts/result-text-browser.mjs [--save]`. It reads the
 *   live map servers, as a person's lookup does.
 *   ask
 *     Fills the named fields and submits the form holding them, so it works whether or not the
 *     form is on screen: the page before plan 5's task 4 shows every form, the page after it shows
 *     one way at a time.
 *   BEFORE
 *     Saved from the build of plan 5 just before task 4, on 2026-11-16.
 *   OLD_COUNTRY_ORDER
 *     Name, background, its source, the tables' label, both datasets' words, the old combined
 *     table's head, each year's row as year, TMF deforested, TMF degraded and Hansen loss, then the
 *     two source lines. The Hansen tile's second label is new and left out.
 *
 * → ./shoot.mjs, ./fixtures/result-text-before.json
 * → ../docs/plans/5-interface/interface-tasks.md#4-the-lookup-workspace
 */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3160, chrome: 9360 }
const BEFORE = path.join(import.meta.dirname, 'fixtures', 'result-text-before.json')
const SAVE = process.argv.includes('--save')
const ONLY = process.argv.find((a) => a.startsWith('--only='))?.slice('--only='.length)
const SHOTS = process.argv.slice(2).find((a) => !a.startsWith('--'))
const ABOVE = `['h1', '.area-ways', '.area-strip:not([hidden])'].map((q) => { const e = document.querySelector(q); if (!e) return [q]; const r = e.getBoundingClientRect(); return [q, Math.round(r.top), Math.round(r.left), Math.round(r.width)] })`

const CASES = [
  { name: 'plot', way: 'circle', fields: { 'circle-latitude': '-9.9', 'circle-longitude': '-63.0', 'circle-radius': '300' }, result: '[data-plot-answer]', ready: 'hectares' },
  { name: 'spot', way: 'spot', fields: { latitude: '-4.5', longitude: '-64.0' }, result: '[data-answer]', ready: 'Source' },
  { name: 'country', way: 'country', fields: { country: "Côte d'Ivoire" }, result: '[data-country]', ready: 'Source' },
]

/** In the page: the country result's text in the order the one-table result held it. */
const OLD_COUNTRY_ORDER = `(() => {
  const c = [...document.querySelectorAll('[data-country]')].find((e) => e.offsetParent).cloneNode(true)
  c.querySelectorAll('[data-label]').forEach((e) => e.remove())
  const t = (q, root = c) => root.querySelector(q)?.textContent ?? ''
  const bg = c.querySelector('[data-background]')
  const tmf = c.querySelector('[data-table=tmf]')
  const hansen = c.querySelector('[data-table=hansen]')
  const loss = Object.fromEntries([...hansen.querySelectorAll('tbody tr')].map((r) => [r.cells[0].textContent, r.cells[1].textContent]))
  const rows = [...tmf.querySelectorAll('tbody tr')].map((r) => [...r.cells].map((d) => d.textContent).join('') + (loss[r.cells[0].textContent] ?? ''))
  return [
    t('h2'),
    ...[...bg.children].map((e) => e.textContent),
    tmf.children[0].textContent,
    t('p.text-13', tmf),
    t('p.text-13', hansen),
    'Year', 'TMF deforested', 'TMF degraded', 'Hansen tree cover loss',
    ...rows,
    t('[data-source]', tmf),
    t('[data-source]', hansen),
  ].join('')
})()`

const MASK = (text) =>
  text
    .replace(/\d{1,2} [A-Z][a-z]+ \d{4}/g, '<date>')
    .replace(/\d{2}:\d{2}(:\d{2})?( [A-Z]{2,5})?/g, '<time>')
    .replace(/\s+/g, '')

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        await page.onNewDocument(WATCH_ERRORS)
        await page.resize(1440, 900)
        await page.go(`${base}/lookup`)
        const seen = {}
        for (const c of CASES.filter((c) => !ONLY || c.name === ONLY)) {
          if (!SAVE) await page.run(`document.querySelector('input[name=way][value=${c.way}]').click()`)
          const above = SAVE ? null : await page.run(ABOVE)
          await page.run(`(() => {
            const fields = ${JSON.stringify(c.fields)}
            document.querySelector('input[name=way][value=${c.way}]')?.click()
            let form
            for (const [name, value] of Object.entries(fields)) {
              const input = document.querySelector('input[name="' + name + '"]')
              Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value)
              input.dispatchEvent(new Event('input', { bubbles: true }))
              form = input.form
            }
            form.requestSubmit()
          })()`)
          await page.wait(
            `[...document.querySelectorAll('${c.result}')].some((e) => e.offsetParent && e.innerText.includes(${JSON.stringify(c.ready)}))`,
            { timeout: 60_000 },
          )
          seen[c.name] = MASK(await page.run(c.name === 'country' ? OLD_COUNTRY_ORDER : `(() => { const r = [...document.querySelectorAll('${c.result}')].find((e) => e.offsetParent).cloneNode(true); r.querySelectorAll('[data-label]').forEach((e) => e.remove()); return r.textContent })()`))
          console.log(`read ${c.name}: ${seen[c.name].slice(0, 90)}…`)
          if (SAVE) continue
          assert.deepEqual(await page.run(ABOVE), above, `${c.name}: something above the result moved when it arrived`)
          // The country result takes the map's place (plan 6, task 5), which scrolls by itself.
          const scroller = c.name === 'country' ? '.area-map:not([hidden]):has([data-country])' : '[data-result-pane] > div:last-child'
          const pane = await page.run(`({ overflow: getComputedStyle(document.querySelector('${scroller}')).overflowY, windowStill: document.scrollingElement.scrollHeight <= innerHeight })`)
          assert.equal(pane.overflow, 'auto', `${c.name}: the result does not scroll by itself`)
          assert.ok(pane.windowStill, `${c.name}: the window scrolls`)
          if (c.name === 'plot') {
            if (SHOTS) for (const theme of ['light', 'dark']) {
              await page.theme(theme)
              await page.shot(path.join(SHOTS, `task-4-home-${theme}-1440.png`))
            }
            await page.theme('light')
            const before = await page.run(`document.querySelector('.area-map').getBoundingClientRect().width`)
            await page.run(`document.querySelector('[aria-label="Close the result"]').click()`)
            await page.wait(`!document.querySelector('[data-result-pane]')`)
            const after = await page.run(`document.querySelector('.area-map').getBoundingClientRect().width`)
            assert.ok(after > before, `closing the pane did not give the map its room back (${before} to ${after})`)
            console.log(`ok   nothing above the result moved; the pane scrolls by itself; closing it widened the map from ${before} to ${after} px`)
          }
        }
        assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
        if (SAVE) {
          writeFileSync(BEFORE, JSON.stringify(seen, null, 2) + '\n')
          console.log(`saved ${BEFORE}`)
          return
        }
        const before = JSON.parse(readFileSync(BEFORE, 'utf8'))
        for (const c of CASES.filter((c) => !ONLY || c.name === ONLY)) assert.equal(seen[c.name], before[c.name], `${c.name}: the result's words changed`)
        console.log(`ok   the ${ONLY ?? 'plot, spot and country'} result${ONLY ? ' says' : 's say'} exactly what ${ONLY ? 'it' : 'they'} said before the redesign`)
      },
      { port: PORTS.chrome },
    )
  },
  { port: PORTS.server },
)
