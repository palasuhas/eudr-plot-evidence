/**
 * PURPOSE
 *
 *   "Look up every plot" only helps if every row of the table fills in on the real page, at the
 *   real pace, and each row opens its plot's result. This pastes the EU's many-farmers example
 *   file into the file check card on a fresh production build, in a sealed headless Chrome,
 *   presses the button and waits for every row.
 *
 * SUMMARY
 *
 *   - Every one of the file's four rows fills: answered with both map lines, or refused with the
 *     lookup's own sentence (two of the EU's farms are larger than one lookup reads).
 *   - The requests go at least two seconds apart.
 *   - An answered row opens its full result, and "Print all evidence sheets" marks every answered
 *     plot's sheet for printing.
 *   - No script error and no refused script.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The lookups ask the live public maps, as a person's would, and write nothing anywhere. The
 *   request times come from DevTools' network events. Run `npm run build` first.
 *
 * → ../src/components/PlotQueue.tsx, ../src/lib/plot-queue.ts
 * → ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3170, chrome: 9370 }
const file = readFileSync(new URL('fixtures/eu/many-producers.geojson', import.meta.url), 'utf8')

async function drive(base) {
  await withChrome(
    async (page) => {
      const sent = []
      await page.cdp('Network.enable')
      page.on(({ method, params }) => {
        if (method === 'Network.requestWillBeSent' && params.request.url.endsWith('/api/lookup')) sent.push(params.timestamp * 1000)
      })
      await page.onNewDocument(WATCH_ERRORS)
      await page.go(`${base}/check`)
      await page.run(`(() => {
        const box = document.querySelector('textarea[name=file-check]')
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(file)})
        box.dispatchEvent(new Event('input', { bubbles: true }))
        box.form.querySelector('button[type=submit]').click()
      })()`)
      await page.wait('!!document.querySelector("[data-queue-start]")', { timeout: 15_000 })
      await page.run('document.querySelector("[data-queue-start]").click()')
      await page.wait('document.querySelectorAll("[data-queue-row=waiting]").length === 0 && !document.querySelector("[data-queue-stop]")', { timeout: 120_000 })

      const rows = await page.run(`[...document.querySelectorAll('[data-queue-row]')].map((r) => ({ state: r.dataset.queueRow, text: r.innerText }))`)
      assert.equal(rows.length, 4)
      for (const row of rows) {
        assert.ok(['answered', 'refused'].includes(row.state), `a row ended ${row.state}: ${row.text}`)
        if (row.state === 'answered') assert.match(row.text, /Forest at the end of 2020|Not available/)
        if (row.state === 'refused') assert.match(row.text, /hectares/)
      }
      /* The count is of plots with an answer: a refused plot was not looked up (review RV4-1). */
      const count = rows.filter((r) => r.state === 'answered').length
      assert.match(await page.run('document.querySelector("[data-queue-count]").innerText'), new RegExp(`${count} of 4 plots looked up`))
      console.log(`ok   every row filled: ${rows.map((r) => r.state).join(', ')}`)

      for (let i = 1; i < sent.length; i++) assert.ok(sent[i] - sent[i - 1] >= 1990, `lookups ${i - 1} and ${i} went ${Math.round(sent[i] - sent[i - 1])} ms apart`)
      console.log(`ok   ${sent.length} lookups, each at least two seconds after the last`)

      const answered = rows.filter((r) => r.state === 'answered').length
      if (answered > 0) {
        await page.run(`[...document.querySelectorAll('[data-queue-row=answered] button')][0].click()`)
        await page.wait('!!document.querySelector("[data-plot-queue] > [data-plot-answer]")')
        await page.run(`window.print = () => {}; document.querySelector('[data-print-all] button').click()`)
        assert.equal(await page.run('document.querySelectorAll("[data-all-sheets][data-print-target] [data-plot-answer], [data-all-sheets][data-print-target] [data-answer]").length'), answered)
        console.log(`ok   a row opens its result, and print all marks ${answered} sheets`)
      }

      assert.deepEqual(await page.run('window.__errors'), [], 'script errors or refused scripts')
      console.log('ok   no script error and no refused script')
    },
    { port: PORTS.chrome },
  )
}

console.log(`against a local production build of ${execSync('git rev-parse --short HEAD').toString().trim()}`)
await withServer(drive, { port: PORTS.server })
