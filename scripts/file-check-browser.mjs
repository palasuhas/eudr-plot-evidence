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
 *   Input and findings
 *     The file picker stays accessible when the source is folded. Every source change clears
 *     earlier results, including a check still in flight. The findings table uses the file's
 *     plot names, geography and geometry. Faults and available corrections remain keyboard
 *     accessible. A screenshot folder argument captures a clean file and a thirty-fault file.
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

const chooseFile = (name, contents, type) => `(() => {
  const input = document.querySelector('input[type=file]')
  const transfer = new DataTransfer()
  transfer.items.add(new File([${JSON.stringify(contents)}], ${JSON.stringify(name)}, {type: ${JSON.stringify(type)}}))
  input.files = transfer.files
  input.dispatchEvent(new Event('change', {bubbles: true}))
})()`

async function drive(base) {
  await withChrome(
    async (page) => {
      await page.onNewDocument(WATCH_ERRORS)
      await page.go(`${base}/check`)
      await page.run(paste(JSON.stringify(broken)))
      await page.run(`document.querySelector('textarea[name=file-check]').form.querySelector('button[type=submit]').click()`)
      await page.wait('document.querySelectorAll("[data-plot-check]").length === 2', { timeout: 15_000 })
      // Plan 6, task 6: each plot is a fold, the first open; open the rest to read them.
      await page.run(`document.querySelectorAll('[data-plot-check]').forEach((d) => { d.open = true })`)
      await page.wait(`[...document.querySelectorAll('[data-plot-check]')].every((d) => d.innerText.includes('EU file guidance'))`)
      const plots = await page.run(`[...document.querySelectorAll('[data-plot-check]')].map((p) => ({
        name: p.querySelector('h3').innerText,
        faults: [...p.querySelectorAll('[data-fault]')].map((f) => f.dataset.fault),
        text: p.innerText,
      }))`)
      assert.deepEqual(plots.map((p) => [p.name, p.faults]), [
        ['Cocoa Farm 01', ['producer-country-not-iso2']],
        ['Cocoa Farm 02', ['coordinate-out-of-range']],
      ])
      const citations = [
        ['EUDR GeoJSON File Description, Definitions', 'EUDR GeoJSON File Description, Common GeoJSON file errors, 12', 'EUDR API and UI Validation Rules, Production country'],
        ['EUDR GeoJSON File Description, Common GeoJSON file errors, 11', 'EUDR API and UI Validation Rules, Geolocation invalid coordinates'],
      ]
      for (const [i, plot] of plots.entries()) {
        assert.ok(!plot.text.includes(citations[i][0]), `${plot.name}: closed citation visible`)
        await page.run(`document.querySelectorAll('[data-plot-check] [data-fault] button')[${i}].click()`)
        assert.deepEqual(await page.run(`[...document.querySelectorAll(':popover-open li')].map((item) => item.innerText)`), citations[i])
        await page.run(`document.querySelector(':popover-open').hidePopover()`)
      }
      await page.run(`document.querySelectorAll('[data-plot-check]')[1].open = false`)
      await page.cdp('Emulation.setEmulatedMedia', { media: 'print' })
      const paper = await page.run(`document.body.innerText`)
      for (const citation of citations.flat()) assert.equal(paper.split(citation).length, 2, `expected one printed citation for ${citation}`)
      await page.cdp('Emulation.setEmulatedMedia', { media: 'screen' })
      await page.run(`document.querySelectorAll('[data-plot-check]')[1].open = true`)
      assert.match(await page.run('document.querySelector("[data-file-check]").innerText'), /The other 2 plots break none of those rules/)
      console.log('ok   the broken copy shows each planted fault by plot, with its EU source')

      /* Plan 6, task 6: "The file" is a fold, shut once the result is on screen. The corrections are
       * a fold that starts open, since it shows only when a fix is on offer (owner, P6V-8). Each
       * shuts and opens again by a click on its summary. */
      const folds = await page.run(`({ file: document.querySelector('[data-file-section]').open, corrections: document.querySelector('[data-corrections]').open })`)
      assert.deepEqual(folds, { file: false, corrections: true }, 'once the result is on screen, "The file" is not shut or the corrections are not open')
      await page.run(`document.querySelector('[data-corrections] > summary').click()`)
      assert.equal(await page.run(`document.querySelector('[data-corrections]').open`), false, 'the corrections fold does not shut')
      await page.run(`document.querySelector('[data-corrections] > summary').click()`)
      assert.equal(await page.run(`document.querySelector('[data-corrections]').open`), true, 'the corrections fold does not open again')
      await page.wait(`document.querySelector('[data-corrections]').innerText.includes('need you')`)
      console.log('ok   "The file" shuts once the result is on screen and the corrections start open; each shuts and opens again from its summary')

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

      // A new upload is reachable while the file fold is shut, and clears the previous findings.
      await page.run(chooseFile('cooperative-plots.geojson', clean, 'application/geo+json'))
      await page.wait(`document.querySelector('textarea[name=file-check]').value.length > 0 && !document.querySelector('[data-file-check]')`)
      assert.equal(await page.run(`document.querySelector('#file-section').textContent`), 'cooperative-plots.geojson')
      await page.run(`document.querySelector('textarea[name=file-check]').form.querySelector('button[type=submit]').click()`)
      await page.wait('!!document.querySelector("[data-no-rule-broken]")', { timeout: 15_000 })
      assert.match(await page.run('document.querySelector("[data-no-rule-broken]").innerText'), /No rule on the EU's page "EUDR GeoJSON File Description"/)
      console.log("ok   the EU's own file shows that no rule on the page was found broken")
      const shape = () => page.run(`(() => {
        const found = document.querySelector('[data-file-check]')
        const frame = document.querySelector('[data-faults]')
        // Every block in the page's column and in the result sits the same gap from the next.
        const gaps = (el) => [...el.children].filter((c) => c.offsetParent).map((c) => c.getBoundingClientRect()).slice(1).map((b, i, all) => Math.round(b.top - (i === 0 ? [...el.children].filter((c) => c.offsetParent)[0].getBoundingClientRect().bottom : all[i - 1].bottom)))
        return {
          headings: [...document.querySelectorAll('main h2')].map((h) => h.textContent),
          gaps: [...new Set([...gaps(found.parentElement), ...gaps(found)])],
          summary: document.querySelector('[data-summary] p').textContent,
          rows: [...document.querySelectorAll('[data-summary] tbody tr')].map(tr => [...tr.cells].map(cell => cell.textContent.trim())),
          chip: document.querySelector('[data-fault-count]')?.innerText,
          // The list's own count of places: each fault is one, plus its "N more like it" (P5R-6).
          places: [...document.querySelectorAll('[data-fault]')].reduce((n, li) => n + 1 + Number(/([\\d,]+) more like it/.exec(li.innerText)?.[1].replace(/,/g, '') ?? 0), 0),
          chipInView: document.querySelector('[data-fault-count]').getBoundingClientRect().bottom <= innerHeight,
          frame: frame && { tab: frame.tabIndex, role: frame.getAttribute('role'), label: frame.getAttribute('aria-label'), scrolls: frame.scrollHeight > frame.clientHeight + 1, overflow: getComputedStyle(frame).overflowY },
        }
      })()`)
      await page.theme('light')
      const none = await shape()
      assert.deepEqual(none.headings, ['cooperative-plots.geojson', 'What was found'], 'the checked filename and findings')
      assert.deepEqual(none.gaps, [16], 'the blocks are not an even 16 pixels apart')
      assert.equal(none.summary, '4 plots · 4 polygons')
      assert.deepEqual(none.rows, [
        ['Cocoa Farm 01', 'Angola', 'Polygon', 'No issues found'],
        ['Cocoa Farm 02', 'Angola', 'Polygon', 'No issues found'],
        ['Cocoa Farm 03', 'Cameroon', 'Polygon', 'No issues found'],
        ['Cocoa Farm 04', 'Cameroon', 'Polygon', 'No issues found'],
      ])
      assert.equal(none.chip, '0 places to fix', 'the fault count chip, no fault')
      if (SHOTS) await page.shot(path.join(SHOTS, 'task-5-no-fault-light-1440.png'))

      const many = { ...broken, features: Array.from({ length: 30 }, () => broken.features[0]) }
      await page.run(`document.querySelector('[data-file-section]').open = true`)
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
      console.log('ok   file selection clears old findings, the summary table lists real country and geometry values, and long fault lists remain keyboard accessible')

      /* Plan 6, task 3's fold, on the real page: Enter on a summary opens it, its height runs on the
       * entrance length opening and the exit length shutting, and reduced motion cuts both. */
      const fold = '[data-plot-check]:nth-of-type(2)'
      // The height's own length: the first of the transition's lengths.
      const length = async () => (await page.run(`getComputedStyle(document.querySelector('${fold}'), '::details-content').transitionDuration`)).split(',')[0]
      await page.run(`document.querySelector('${fold} > summary').focus()`)
      await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' })
      await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
      assert.equal(await page.run(`document.querySelector('${fold}').open`), true, 'Enter on a summary does not open its fold')
      const opening = await length()
      await page.run(`document.querySelector('${fold}').open = false`)
      const shutting = await length()
      assert.deepEqual([opening, shutting], ['0.24s', '0.16s'], 'the fold does not run on the entrance and exit lengths')
      await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
      assert.equal(await length(), '1e-05s', 'the fold still moves under reduced motion')
      await page.cdp('Emulation.setEmulatedMedia', { features: [] })
      console.log('ok   a fold opens by Enter, its height runs over 240 opening and 160 shutting, and reduced motion cuts it')

      /* Task 13: a CSV gets its columns described, the person picks, and each row left out is named. */
      await page.run(`document.querySelector('[data-file-section]').open = true`)
      const csv = '[Längengrad];Breitengrad;Betrieb\n-4,1;5,1;Hof Nord\n;;\n-5,3;120;Hof Ost\n-5,4;6,4;Hof West'
      await page.run(chooseFile('supplier.CSV', csv, 'text/csv'))
      await page.wait(`document.querySelector('textarea[name=file-check]').value.startsWith('[Längengrad]')`)
      await page.run(`document.querySelector('textarea[name=file-check]').form.querySelector('button[type=submit]').click()`)
      await page.wait('document.querySelectorAll("[data-column]").length === 3', { timeout: 15_000 })
      assert.equal(await page.run(`document.querySelector('[data-column="0"] th').textContent`), '[Längengrad]')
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

      // Hold the old response until the replacement has been checked and its findings are visible.
      await page.run(`document.querySelector('[data-file-section]').open = true`)
      await page.run(paste(JSON.stringify(broken)))
      await page.run(`(() => {
        const original = window.fetch
        window.fetch = async (...args) => {
          if (String(args[0]).includes('/api/file-check')) {
            window.fetch = original
            const response = await original(...args)
            const result = await response.json()
            await new Promise(resolve => { window.__releaseFileCheck = resolve })
            window.__oldCheckReleased = true
            return Response.json(result, {status: response.status})
          }
          return original(...args)
        }
        document.querySelector('textarea[name=file-check]').form.querySelector('button[type=submit]').click()
      })()`)
      await page.wait('typeof window.__releaseFileCheck === "function"')
      await page.run(paste(clean))
      const checkButton = "document.querySelector('textarea[name=file-check]').form.querySelector('button[type=submit]')"
      await page.wait(`!${checkButton}.disabled`)
      await page.run(`${checkButton}.click()`)
      await page.wait(`!!document.querySelector('[data-no-rule-broken]')`)
      await page.run('window.__releaseFileCheck()')
      await page.wait('window.__oldCheckReleased')
      await page.run('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))')
      assert.ok(await page.run(`!!document.querySelector('[data-no-rule-broken]')`))
      assert.equal(await page.run(`document.querySelectorAll('[data-plot-check]').length`), 0)
      console.log('ok   a replacement can be checked immediately and keeps its findings after the superseded reply arrives')
      assert.deepEqual(await page.run('window.__errors'), [], 'script errors or refused scripts')
      console.log('ok   no script error and no refused script')
    },
    { port: PORTS.chrome },
  )
}

console.log(`against a local production build of ${execSync('git rev-parse --short HEAD').toString().trim()}`)
await withServer(drive, { port: PORTS.server })
