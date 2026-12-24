/**
 * PURPOSE
 *
 *   A plot lookup is done when a person can give a plot and read every map's line, named and
 *   labelled, and press for pictures. This does that in a sealed headless Chrome against a local
 *   production build or a Vercel preview, with the real maps and Copernicus behind it.
 *
 * SUMMARY
 *
 *   - Local build: `npm run build`, then node --conditions=react-server --import
 *     ./scripts/bundler-resolve.mjs scripts/plot-browser.mjs (it reads the app's own wording file).
 *   - A preview: the same command with https://<preview>.vercel.app after it, with
 *     VERCEL_AUTOMATION_BYPASS_SECRET set, as for scripts/lookup-browser.mjs.
 *   - Looks up a 300 m circle in Rondônia and a pasted outline in Côte d'Ivoire, checks each line
 *     names its map and carries the evidence label, then presses for satellite pictures once.
 *   - Fails on a missing line, a missing source, a script error or a refused script.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Not in `npm test`: it needs Chrome and the live maps. Pressing for pictures spends about two
 *   of Copernicus's processing units (task 7); it presses twice per run, once per plot, to show
 *   that a new plot never keeps the last plot's pictures.
 *
 * → ../src/components/PlotLookup.tsx, ../src/lib/lookup.ts
 * → ./shoot.mjs, ./lookup-browser.mjs
 */
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { withServer, withChrome, WATCH_ERRORS, CODE_READ } from './shoot.mjs'
import { readPlotSource } from './read-plot-source.mjs'
import { EVIDENCE_LABEL } from '../src/lib/wording.ts'

const PORTS = { server: 3168, chrome: 9368 }
const target = process.argv[2]
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET

/* About 1 km by 1 km in Côte d'Ivoire's cocoa belt, near Soubré. */
const IVORY = { type: 'Polygon', coordinates: [[[-6.6, 5.8], [-6.591, 5.8], [-6.591, 5.791], [-6.6, 5.791], [-6.6, 5.8]]] }

async function readResult(page, what) {
  await page.wait(`!!document.querySelector('[data-plot-answer] [data-line=hansen]') || !!document.querySelector('[role=alert]')`, {
    timeout: 60_000,
  })
  const shown = await page.run(`({
    alert: document.querySelector('[role=alert]')?.innerText ?? null,
  })`)
  assert.equal(shown.alert, null, `${what}: the page showed "${shown.alert}"`)
  for (const [line, map] of [['gfc2020', /GFC2020.*version 4/s], ['hansen', /Global Forest Change.*GFC-2025-v1\.13/s]]) {
    shown[line] = await readPlotSource(page, line)
    assert.ok(shown[line].toUpperCase().includes(EVIDENCE_LABEL.toUpperCase()), `${what}: ${line} has no evidence label`)
    assert.match(shown[line], map, `${what}: ${line} does not name its map`)
  }
  console.log(`ok   ${what}: ${shown.gfc2020.split('\n').filter((l) => l.trim())[1]}`)
  return shown
}

async function pressForPictures(page) {
  // The pictures have a tab of their own, with their button in it (owner, 2026-12-24).
  await page.run(`document.querySelector('[data-result-tab=pictures]').click()`)
  await page.run(`document.querySelector('[data-show-pictures]').click()`)
  await page.wait(`document.querySelector('[data-plot-answer]').innerText.includes('Late 2020') && !document.querySelector('[data-plot-answer] button[disabled]')`, { timeout: 60_000 })
  const pictures = await page.run(`[...document.querySelectorAll('[data-plot-answer] img')].map((i) => i.naturalWidth)`)
  console.log(`ok   satellite pictures pressed: ${pictures.length} shown, widths ${pictures.join(', ')}`)
}

async function drive(base) {
  await withChrome(
    async (page) => {
      if (bypass) {
        await page.cdp('Network.enable')
        await page.cdp('Network.setExtraHTTPHeaders', {
          headers: { 'x-vercel-protection-bypass': bypass, 'x-vercel-set-bypass-cookie': 'true' },
        })
      }
      await page.onNewDocument(WATCH_ERRORS)
      await page.go(`${base}/lookup`)

      /* A circle is one coordinate and a radius in the Coordinates box; "Look up" works once code
       * has read them, with no line saying the text would go to the AI. */
      await page.run(`(() => {
        const set = (name, value) => { const box = document.querySelector('form[data-intake] [name=' + name + ']'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
        set('coordinates', '-9.9, -63.0'); set('radius', '300')
      })()`)
      await page.wait(CODE_READ)
      await page.run(`document.querySelector('form[data-intake] button[type=submit]').click()`)
      await readResult(page, 'a 300 m circle in Rondônia')
      await pressForPictures(page)

      /* File upload first: the box takes the file's name only once that way is chosen. */
      await page.run(`document.querySelector('input[name=way][value=file]').click()`)
      await page.wait(`document.querySelector('form[data-intake=file] textarea[name=geojson]')`)
      await page.run(`(() => {
        const area = document.querySelector('textarea[name=geojson]')
        const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set
        set.call(area, ${JSON.stringify(JSON.stringify(IVORY))})
        area.dispatchEvent(new Event('input', { bubbles: true }))
      })()`)
      await page.wait(`!document.querySelector('textarea[name=geojson]').form.querySelector('button[type=submit]').disabled`)
      /* Wait for a new answer, not the circle's still on screen. */
      await page.run(`(() => {
        // Choosing File upload may already have put the circle's result away.
        window.__before = document.querySelector('[data-plot-answer]')?.innerText ?? ''
        document.querySelector('textarea[name=geojson]').form.querySelector('button[type=submit]').click()
      })()`)
      await page.wait(`document.querySelector('[data-plot-answer]') && document.querySelector('[data-plot-answer]').innerText !== window.__before && document.querySelector('[data-plot-answer]').innerText.includes('hectares') && !document.querySelector('textarea[name=geojson]').form.querySelector('[type=submit]').disabled`, { timeout: 60_000 })
      await readResult(page, "a pasted outline in Côte d'Ivoire")
      const left = await page.run(`document.querySelectorAll('[data-plot-answer] img').length`)
      assert.equal(left, 0, "the last plot's pictures stayed under the new plot's result")
      console.log("ok   a new plot shows none of the last plot's pictures")

      await pressForPictures(page)

      assert.deepEqual(await page.run('window.__errors'), [], 'script errors or refused scripts')
      console.log('ok   no script error and no refused script')
    },
    { port: PORTS.chrome },
  )
}

if (target) {
  console.log(`against ${target}${bypass ? ', with the bypass header' : ', without a bypass secret'}`)
  await drive(target)
} else {
  console.log(`against a local production build of ${execSync('git rev-parse --short HEAD').toString().trim()}`)
  await withServer(drive, { port: PORTS.server })
}
