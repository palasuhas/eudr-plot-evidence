/**
 * PURPOSE
 *
 *   A redesign must not change what a result says. This check looks up the same plot, spot and
 *   country on the built app and compares every word of each result with a copy taken before the
 *   redesign, so a reworded, dropped or reordered line fails.
 *
 * SUMMARY
 *
 *   - Looks up a 300 m circle in Rondônia and a spot in the Amazon through the lookup's
 *     Coordinates box, and opens Côte d'Ivoire's own page, in a sealed headless Chrome on a
 *     production build. The lookup's forms became one box on 2026-11-21 (review PR36 M7).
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
 *   - Without `--save` it also checks the workspace (plan 5, task 4): the result pane scrolls by
 *     itself while the window holds still, and closing it goes back to the start page. Two older
 *     checks were dropped when the lookup became a start page (owner, 2026-11-21): the start page
 *     moves when a result opens the map, and a country is no longer on the lookup. A folder after
 *     the flags gets screenshots.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run `npm run build` first, then `node scripts/result-text-browser.mjs [--save]`. It reads the
 *   live map servers, as a person's lookup does.
 *   ask
 *     Types the place into the Coordinates box, and the radius beside it, then waits for code to
 *     have read it (shoot.mjs CODE_READ; plan 11 took away the line under the box that said so)
 *     before pressing "Look up".
 *   BEFORE
 *     First saved from the build of plan 5 just before task 4, on 2026-11-16. Saved again on
 *     2026-11-23 (owner's choice) from the build after plan 11 and PR #52, since the deliberate
 *     changes in between (the app's name, each map box's figure, the fuller source notes, the
 *     sign-in and summary lines moving out of the result) no longer matched the first copy. Saved
 *     again on 2026-11-27 (owner's choice, plan 13 task 5) from the build after plan 12, which
 *     dropped a repeated sentence and moved the heading and the pictures' button; every figure
 *     still matched.
 *     Since the tabs (owner, 2026-12-24) the summary's heading, the pictures' tab and the second
 *     source line under Loss by year are new words round the same result, and are left out.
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
import { withServer, withChrome, WATCH_ERRORS, CODE_READ } from './shoot.mjs'

const PORTS = { server: 3160, chrome: 9360 }
const BEFORE = path.join(import.meta.dirname, 'fixtures', 'result-text-before.json')
const SAVE = process.argv.includes('--save')
const ONLY = process.argv.find((a) => a.startsWith('--only='))?.slice('--only='.length)
const SHOTS = process.argv.slice(2).find((a) => !a.startsWith('--'))
const CASES = [
  { name: 'plot', box: '-9.9, -63.0', radius: '300', result: '[data-plot-answer]', ready: 'Source' },
  { name: 'spot', box: '-4.5, -64.0', radius: '', result: '[data-answer]', ready: 'Source' },
  { name: 'country', page: '/countries/CIV', result: '[data-country]', ready: 'Source' },
]

/** In the page: types into the Coordinates box and presses "Look up" once code has read it. */
const ask = ({ box, radius }) => `(async () => {
  document.querySelector('input[name=way][value=coordinates]').click()
  await new Promise((resolve) => requestAnimationFrame(resolve))
  const set = (name, value) => { const e = document.querySelector('form[data-intake] [name=' + name + ']'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, value); e.dispatchEvent(new Event('input', { bubbles: true })) }
  set('coordinates', ${JSON.stringify(box)}); set('radius', ${JSON.stringify(radius)})
  while (!(${CODE_READ})) await new Promise((resolve) => requestAnimationFrame(resolve))
  document.querySelector('form[data-intake]').requestSubmit()
})()`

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
    t('h1, h2'),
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
        const seen = {}
        for (const c of CASES.filter((c) => !ONLY || c.name === ONLY)) {
          await page.go(`${base}${c.page ?? '/lookup'}`)
          if (!c.page) await page.run(ask(c))
          await page.wait(
            `[...document.querySelectorAll('${c.result}')].some((e) => e.offsetParent && e.innerText.includes(${JSON.stringify(c.ready)}))`,
            { timeout: 60_000 },
          )
          seen[c.name] = MASK(await page.run(c.name === 'country' ? OLD_COUNTRY_ORDER : `(() => { const r = [...document.querySelectorAll('${c.result}')].find((e) => e.offsetParent).cloneNode(true); r.querySelectorAll('[data-label], [data-in-plain-words], [data-part=pictures], [data-part=years][class*=print]').forEach((e) => e.remove()); return r.textContent })()`))
          console.log(`read ${c.name}: ${seen[c.name].slice(0, 90)}…`)
          // A country's own page is a reading page and scrolls as one.
          if (SAVE || c.page) continue
          const pane = await page.run(`({ overflow: getComputedStyle(document.querySelector('[data-result-pane] [data-pane-scroll]')).overflowY, windowStill: document.scrollingElement.scrollHeight <= innerHeight })`)
          assert.equal(pane.overflow, 'auto', `${c.name}: the result does not scroll by itself`)
          assert.ok(pane.windowStill, `${c.name}: the window scrolls`)
          if (c.name === 'plot') {
            if (SHOTS) for (const theme of ['light', 'dark']) {
              await page.theme(theme)
              await page.shot(path.join(SHOTS, `task-4-home-${theme}-1440.png`))
            }
            await page.theme('light')
            await page.run(`document.querySelector('[data-new-lookup]').click()`)
            await page.wait(`document.querySelector('main[data-start]')`)
            console.log('ok   the pane scrolls by itself while the window holds still; New lookup goes back to the start page')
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
