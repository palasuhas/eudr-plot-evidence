/**
 * PURPOSE
 *
 *   The skeleton is done when a person can open the app, type a coordinate and get the right
 *   answer with the source named. This does exactly that in a sealed headless Chrome, for a
 *   deep-Amazon spot and a Sahara spot, against a local production build or a Vercel preview.
 *
 * SUMMARY
 *
 *   - Local build: `npm run build`, then node --conditions=react-server --import
 *     ./scripts/bundler-resolve.mjs scripts/lookup-browser.mjs (it reads the app's own wording file).
 *   - A preview: the same command with https://<preview>.vercel.app after it
 *     Previews sit behind Vercel's sign-in, so set VERCEL_AUTOMATION_BYPASS_SECRET first, from
 *     the project's Deployment Protection settings. The secret is sent as a header, never printed.
 *   - Fails on a wrong answer, a missing source line, a script error or a refused script.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Not in `npm test`: it needs Chrome, and JRC's live server, since the app reads the real map.
 *   It uses scripts/shoot.mjs, the project's sealed headless instance, torn down by process id.
 *   x-vercel-protection-bypass, x-vercel-set-bypass-cookie
 *     Vercel's documented way for automation to pass Deployment Protection, sent on every
 *     request the page makes.
 *   SPOTS
 *     Shared with the map checks, less the spot outside the map, which the offline checks cover.
 *
 * → ../src/components/PlotLookup.tsx, ../src/components/SpotResult.tsx, ../src/lib/lookup.ts
 * → ./gfc2020-spots.mjs, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { withServer, withChrome, WATCH_ERRORS, CODE_READ } from './shoot.mjs'
import { SPOTS } from './gfc2020-spots.mjs'
import { LABEL_FOREST_2020, LABEL_NOT_FOREST_2020 } from '../src/lib/wording.ts'

const PORTS = { server: 3167, chrome: 9367 }
const target = process.argv[2]
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET

/* A spot's reading is said by its label alone since plan 12 (P12-10). */
const EXPECT = { forest: LABEL_FOREST_2020, 'not forest': LABEL_NOT_FOREST_2020 }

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
      await page.go(base)
      await page.wait('document.querySelector("main h1")?.textContent.includes("What changed")')
      await page.run('document.querySelector("main a[href=\'/lookup\']").click()')
      await page.wait('location.pathname === "/lookup" && !!document.querySelector("[data-rail]")')
      assert.ok(await page.run('!!document.querySelector("form[data-intake=coordinates] textarea[name=coordinates]")'), `no lookup form at ${base}`)
      for (const spot of SPOTS.filter((s) => s.expect in EXPECT)) {
        // A spot is one coordinate in the Coordinates box; "Look up" works once code has read it,
        // with no line saying the text would go to the AI.
        await page.run(`(() => {
          const box = document.querySelector('textarea[name=coordinates]')
          Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(`${spot.latitude}, ${spot.longitude}`)})
          box.dispatchEvent(new Event('input', { bubbles: true }))
        })()`)
        await page.wait(CODE_READ)
        await page.run(`document.querySelector('form[data-intake] button[type=submit]').click()`)
        const here = `At latitude ${spot.latitude}, longitude ${spot.longitude}`
        await page.wait(`document.querySelector("[data-answer]")?.innerText.includes(${JSON.stringify(here)})`, {
          timeout: 20_000,
        })
        const shown = await page.run(`({
          answer: document.querySelector('[data-answer]').innerText,
          source: document.querySelector('[data-answer] [data-source]')?.innerText ?? '',
        })`)
        assert.ok(shown.answer.includes(EXPECT[spot.expect]), `${spot.name}: expected "${EXPECT[spot.expect]}", saw "${shown.answer}"`)
        assert.equal(shown.source.trim(), 'Source: JRC Global Forest Cover')
        await page.run(`document.querySelector('[data-answer] [data-source] button').click()`)
        const citation = await page.run(`document.querySelector('[data-answer] :popover-open').innerText`)
        assert.match(citation, /GFC2020.*version 4, map year 2020/s)
        await page.run(`document.querySelector('[data-answer] :popover-open').hidePopover()`)
        console.log(`ok   ${spot.name}: "${EXPECT[spot.expect]}" with the source line`)
      }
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
