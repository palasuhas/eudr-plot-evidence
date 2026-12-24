/**
 * PURPOSE
 *
 *   The evidence sheet is a page a person hands to someone else, so it must hold every source,
 *   no verdict, and fit on one sheet of paper. This looks up a plot on a fresh production build in
 *   a sealed headless Chrome, presses "Print evidence sheet", and prints the page to PDF on A4 and
 *   on US letter.
 *
 * SUMMARY
 *
 *   - The button opens the browser's print with only the plot's result marked for printing.
 *   - In print, the page shows the sheet's title, the lookup's date and time, every source name and
 *     the method page's address, and none of the other cards.
 *   - No verdict word appears, and the PDF is one page on A4 portrait and one on US letter.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   window.print is replaced before the press, since a headless browser has no print dialog; the
 *   PDF comes from DevTools' Page.printToPDF on the same page, with print media emulated. The text
 *   checks read the page under print media, not the PDF's bytes, whose text is font-encoded. Pages
 *   are counted from the PDF's own /Type /Page entries. The lookup asks the live public maps, as a
 *   person's would, and writes nothing anywhere. Run `npm run build` first. SHEET_PDF_DIR, if set,
 *   keeps the two PDFs there.
 *
 * → ../src/components/EvidenceSheet.tsx, ../src/components/PlotLookup.tsx, ../src/app/globals.css
 * → ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS, CODE_READ } from './shoot.mjs'

const PORTS = { server: 3169, chrome: 9369 }
const PLOT = JSON.stringify({
  type: 'Feature',
  properties: { ProductionPlace: 'Sheet check plot' },
  geometry: { type: 'Polygon', coordinates: [[[-63, -9.9], [-62.991, -9.9], [-62.991, -9.909], [-63, -9.909], [-63, -9.9]]] },
})
const VERDICT = /\b(compliant|deforestation-free|low risk|risk|(in)?valid|pass(es|ed)?|fail(s|ed)?|approved|cleared)\b/i
const PAPER = { A4: { paperWidth: 8.27, paperHeight: 11.69 }, letter: { paperWidth: 8.5, paperHeight: 11 } }

async function drive(base) {
  await withChrome(
    async (page) => {
      await page.onNewDocument(WATCH_ERRORS)
      await page.go(`${base}/lookup`)
      // File upload first: the box takes the file's name only then. "Look up" works once code has
      // read the file, with no line saying it would go to the AI.
      await page.run(`document.querySelector('input[name=way][value=file]').click()`)
      await page.wait('document.querySelector("form[data-intake=file] textarea[name=geojson]")')
      await page.run(`(() => {
        const box = document.querySelector('textarea[name=geojson]')
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(PLOT)})
        box.dispatchEvent(new Event('input', { bubbles: true }))
      })()`)
      await page.wait(CODE_READ)
      await page.run(`document.querySelector('textarea[name=geojson]').form.querySelector('button[type=submit]').click()`)
      await page.wait('!!document.querySelector("[data-plot-answer]") && !!document.querySelector("[data-print-sheet]")', { timeout: 60_000 })

      await page.run(`window.print = () => { window.__printed = true }; document.querySelector('[data-print-sheet]').click()`)
      assert.ok(await page.run('window.__printed === true'), 'the button did not open print')
      assert.ok(await page.run('document.documentElement.hasAttribute("data-printing") && !!document.querySelector("[data-plot-answer][data-print-target]")'), 'the result was not marked for print')
      console.log('ok   the button opens print with only the result marked')

      await page.cdp('Emulation.setEmulatedMedia', { media: 'print' })
      const printed = await page.run('document.body.innerText')
      assert.match(printed, /Evidence sheet: what public maps show for this plot/)
      assert.match(printed, /Sheet check plot/)
      assert.match(printed, /Looked up \d{1,2} \w+ \d{4}/)
      assert.match(printed, /\/method/)
      const sources = await page.run(`[...document.querySelectorAll('[data-print-target] [data-source] a')]
        .filter((link) => link.getClientRects().length).map((link) => link.innerText)`)
      assert.deepEqual(sources, [
        'JRC Global Forest Cover 2020 (GFC2020)',
        'Hansen/UMD/Google/USGS/NASA Global Forest Change, tree cover loss year',
      ])
      assert.doesNotMatch(printed, VERDICT)
      // The other ways in (plan 5 folded the three cards into one workspace) must not print.
      assert.ok(!printed.includes('Look up a plot') && !printed.includes('Radius, metres') && !printed.includes('Country'), 'the lookup forms show in print')
      // The result pane is 400 wide on screen; on paper the sheet takes the page (review P5R-2).
      const wide = await page.run(`document.querySelector('[data-print-target]').getBoundingClientRect().width / innerWidth`)
      assert.ok(wide > 0.9, `the printed sheet is ${Math.round(wide * 100)}% of the page wide`)
      assert.ok(!printed.includes('Satellite pictures'), 'a button shows in print')
      console.log(`ok   in print: title, date and time, ${sources.join(' and ')}, the method link; no verdict word, no form, the full page wide`)

      for (const [paper, size] of Object.entries(PAPER)) {
        /* Printing fires afterprint, which takes the mark off, as a closed print dialog would. */
        await page.run(`document.querySelector('[data-print-sheet]').click()`)
        const { data } = await page.cdp('Page.printToPDF', { ...size, preferCSSPageSize: false, printBackground: false })
        const pdf = Buffer.from(data, 'base64')
        if (process.env.SHEET_PDF_DIR) writeFileSync(path.join(process.env.SHEET_PDF_DIR, `evidence-sheet-${paper}.pdf`), pdf)
        const pages = pdf.toString('latin1').match(/\/Type\s*\/Page(?!s)/g)?.length ?? 0
        assert.equal(pages, 1, `${paper}: ${pages} pages`)
        console.log(`ok   ${paper}: one page`)
      }

      assert.deepEqual(await page.run('window.__errors'), [], 'script errors or refused scripts')
      console.log('ok   no script error and no refused script')
    },
    { port: PORTS.chrome },
  )
}

console.log(`against a local production build of ${execSync('git rev-parse --short HEAD').toString().trim()}`)
await withServer(drive, { port: PORTS.server })
