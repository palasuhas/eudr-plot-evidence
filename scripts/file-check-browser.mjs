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
 *   - No script error and no refused script.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run `npm run build` first; withServer serves, it does not build. The textarea is React's, so
 *   its value is set through the element's own setter and an input event, as a person typing.
 *
 * → ../src/components/FileCheck.tsx
 * → ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3168, chrome: 9368 }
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
      await page.go(base)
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

      assert.deepEqual(await page.run('window.__errors'), [], 'script errors or refused scripts')
      console.log('ok   no script error and no refused script')
    },
    { port: PORTS.chrome },
  )
}

console.log(`against a local production build of ${execSync('git rev-parse --short HEAD').toString().trim()}`)
await withServer(drive, { port: PORTS.server })
