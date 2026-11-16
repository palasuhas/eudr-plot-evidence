/**
 * PURPOSE
 *
 *   The file check is only useful if a person sees its faults on the page, plot by plot, with the
 *   EU page that states each. This pastes the EU's own example file and a broken copy of it into
 *   the card on a fresh production build, in a sealed headless Chrome, and reads what shows.
 *
 * SUMMARY
 *
 *   - The broken copy shows each plot's planted fault, with a source line naming the EU page.
 *   - The one fixable fault is offered unticked, and the download holds only that change (task 12).
 *   - The EU's own file shows the sentence that no rule on the page was found broken.
 *   - A CSV's columns are described; picked, they build plots and name each row left out (task 13).
 *   - No script error and no refused script.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run `npm run build` first; withServer serves, it does not build. The textarea is React's, so
 *   its value is set through the element's own setter and an input event, as a person typing.
 *
 *   The page's shape (plan 5, task 5)
 *     Two headed sections split by a hairline, the fault count as a chip on the second one's
 *     header, and the fault list in a frame that scrolls by itself, reached by keyboard, no
 *     taller than its rows. A folder named after the script gets a screenshot of a file with no
 *     fault and of one with thirty.
 *
 * → ../src/components/FileCheck.tsx
 * → ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3168, chrome: 9368 }
const SHOTS = process.argv[2]
const clean = readFileSync(new URL('fixtures/eu/many-producers.geojson', import.meta.url), 'utf8')
const broken = JSON.parse(clean)
broken.features[0].properties.ProducerCountry = 'ao' // fixable: written as AO
broken.features[1].geometry.coordinates[0][2][1] = 112

const paste = (text) => `(() => {
  const box = document.querySelector('textarea[name=file-check]')
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(text)})
  box.dispatchEvent(new Event('input', { bubbles: true }))
})()`

async function drive(base) {
  await withChrome(
    async (page) => {
      await page.onNewDocument(WATCH_ERRORS)
      await page.go(`${base}/check`)
      await page.run(paste(JSON.stringify(broken)))
      await page.run(`document.querySelector('textarea[name=file-check]').form.querySelector('button[type=submit]').click()`)
      await page.wait('document.querySelectorAll("[data-plot-check]").length === 2', { timeout: 15_000 })
      const plots = await page.run(`[...document.querySelectorAll('[data-plot-check]')].map((p) => ({
        name: p.querySelector('h3').innerText,
        faults: [...p.querySelectorAll('[data-fault]')].map((f) => f.dataset.fault),
        text: p.innerText,
      }))`)
      assert.deepEqual(plots.map((p) => [p.name, p.faults]), [
        ['Cocoa Farm 01', ['producer-country-not-iso2']],
        ['Cocoa Farm 02', ['coordinate-out-of-range']],
      ])
      for (const p of plots) assert.match(p.text, /Source: EUDR GeoJSON File Description/, `${p.name}: no source line`)
      assert.match(await page.run('document.querySelector("[data-file-check]").innerText'), /The other 2 plots break none of those rules/)
      console.log('ok   the broken copy shows each planted fault by plot, with its EU source')

      /* Task 12: the one fixable fault is offered unticked; the download holds only the ticked change. */
      const offered = await page.run(`[...document.querySelectorAll('[data-correction]')].map((c) => [c.dataset.correction, c.checked])`)
      assert.deepEqual(offered, [['0:country', false]])
      assert.ok(await page.run(`document.querySelector('[data-corrections] button').disabled`), 'download enabled before any tick')
      assert.match(await page.run('document.querySelector("[data-corrections]").innerText'), /need you/)
      await page.run(`(() => {
        URL.createObjectURL = (blob) => { window.__download = blob; return 'blob:held' }
        URL.revokeObjectURL = () => {}
        document.querySelector('[data-correction]').click()
      })()`)
      await page.wait(`!document.querySelector('[data-corrections] button').disabled`)
      await page.run(`document.querySelector('[data-corrections] button').click()`)
      const corrected = JSON.parse(await page.run('window.__download.text()'))
      assert.equal(corrected.features[0].properties.ProducerCountry, 'AO')
      assert.equal(corrected.features[1].geometry.coordinates[0][2][1], 112, 'an unfixable fault is left as it was')
      console.log('ok   the corrected download holds the ticked change and leaves the rest alone')

      await page.run(paste(clean))
      await page.run(`document.querySelector('textarea[name=file-check]').form.querySelector('button[type=submit]').click()`)
      await page.wait('!!document.querySelector("[data-no-rule-broken]")', { timeout: 15_000 })
      assert.match(await page.run('document.querySelector("[data-no-rule-broken]").innerText'), /No rule on the EU's page "EUDR GeoJSON File Description"/)
      console.log("ok   the EU's own file shows that no rule on the page was found broken")
      const shape = () => page.run(`(() => {
        const found = document.querySelector('[data-file-check]')
        const frame = document.querySelector('[data-faults]')
        return {
          headings: [...document.querySelectorAll('main h2')].map((h) => h.innerText),
          hairline: getComputedStyle(found).borderTopWidth,
          gap: [getComputedStyle(found).marginTop, getComputedStyle(found).paddingTop],
          chip: document.querySelector('[data-fault-count]')?.innerText,
          // The list's own count of places: each fault is one, plus its "N more like it" (P5R-6).
          places: [...document.querySelectorAll('[data-fault]')].reduce((n, li) => n + 1 + Number(/([\\d,]+) more like it/.exec(li.innerText)?.[1].replace(/,/g, '') ?? 0), 0),
          chipInView: document.querySelector('[data-fault-count]').getBoundingClientRect().bottom <= innerHeight,
          frame: frame && { tab: frame.tabIndex, role: frame.getAttribute('role'), label: frame.getAttribute('aria-label'), scrolls: frame.scrollHeight > frame.clientHeight + 1, overflow: getComputedStyle(frame).overflowY },
        }
      })()`)
      await page.theme('light')
      const none = await shape()
      assert.deepEqual(none.headings, ['The file', 'What the check found'], 'the two sections')
      assert.equal(none.hairline, '1px', 'no hairline between the sections')
      assert.deepEqual(none.gap, ['16px', '16px'], 'the hairline is not 16 pixels from each section')
      assert.equal(none.chip, '0 places to fix', 'the fault count chip, no fault')
      if (SHOTS) await page.shot(path.join(SHOTS, 'task-5-no-fault-light-1440.png'))

      const many = { ...broken, features: Array.from({ length: 30 }, () => broken.features[0]) }
      await page.run(paste(JSON.stringify(many)))
      await page.run(`document.querySelector('textarea[name=file-check]').form.querySelector('button[type=submit]').click()`)
      await page.wait('document.querySelectorAll("[data-plot-check]").length === 30', { timeout: 15_000 })
      const thirty = await shape()
      assert.ok(thirty.places >= 30, `only ${thirty.places} places in the list`)
      assert.equal(thirty.chip, `${thirty.places.toLocaleString('en')} places to fix`, 'the chip does not count the places the list names')
      assert.ok(thirty.chipInView, 'the fault count is not in view')
      assert.deepEqual(
        { tab: thirty.frame.tab, role: thirty.frame.role, scrolls: thirty.frame.scrolls, overflow: thirty.frame.overflow },
        { tab: 0, role: 'region', scrolls: true, overflow: 'auto' },
        'the fault list does not scroll in its own frame by keyboard',
      )
      assert.ok(thirty.frame.label, 'the fault list frame has no name')
      assert.equal(none.frame, null, 'a file with no fault drew an empty frame')
      if (SHOTS) await page.shot(path.join(SHOTS, 'task-5-thirty-faults-light-1440.png'))
      console.log('ok   two sections split by a 16-pixel hairline; the count chip reads 0 places to fix, then the count of places the list names, in view; the long list scrolls in its own keyboard frame')

      /* Task 13: a CSV gets its columns described, the person picks, and each row left out is named. */
      await page.run(paste('Längengrad;Breitengrad;Betrieb\n-4,1;5,1;Hof Nord\n;;\n-5,3;120;Hof Ost\n-5,4;6,4;Hof West'))
      await page.run(`document.querySelector('textarea[name=file-check]').form.querySelector('button[type=submit]').click()`)
      await page.wait('document.querySelectorAll("[data-column]").length === 3', { timeout: 15_000 })
      await page.run(`(() => {
        const pick = (role, value) => {
          const select = document.querySelector('select[name=column-' + role + ']')
          Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(select, value)
          select.dispatchEvent(new Event('change', { bubbles: true }))
        }
        pick('longitude', '0'); pick('latitude', '1'); pick('name', '2')
      })()`)
      await page.wait(`!document.querySelector('[data-columns] button').disabled`)
      await page.run(`document.querySelector('[data-columns] button').click()`)
      await page.wait('!!document.querySelector("[data-row-problems]")', { timeout: 15_000 })
      const built = await page.run('document.querySelector("[data-row-problems]").innerText')
      assert.match(built, /2 plots built from the spreadsheet/)
      assert.match(built, /Row 3 is blank/)
      assert.match(built, /Row 4 has no latitude from -90 to 90/)
      console.log('ok   a CSV builds its plots from the picked columns and names each row left out')

      assert.deepEqual(await page.run('window.__errors'), [], 'script errors or refused scripts')
      console.log('ok   no script error and no refused script')
    },
    { port: PORTS.chrome },
  )
}

console.log(`against a local production build of ${execSync('git rev-parse --short HEAD').toString().trim()}`)
await withServer(drive, { port: PORTS.server })
