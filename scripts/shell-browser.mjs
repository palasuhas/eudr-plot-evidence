/**
 * PURPOSE
 *
 *   The page shell has to look right and work in both themes, on a wide screen and a phone,
 *   before anything is built on it. This opens the production build in a sealed headless Chrome
 *   and checks each case the way a person would meet it.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/shell-browser.mjs [folder for screenshots]
 *   - Light and dark, at 1440 and 400 pixels wide: no script error, no refused script, and no
 *     sideways scroll.
 *   - Choosing Dark in the theme switch survives a reload, applied before the page's own code.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Not in `npm test`: it needs a build and Chrome. It uses scripts/shoot.mjs, the project's
 *   sealed headless instance, torn down by process id.
 *   errors
 *     Collected from the first line of every document: uncaught errors, rejected promises and
 *     script-policy refusals, so the theme script's nonce is checked too.
 *   Screenshots
 *     Only when a folder is given, and never into the repo by default.
 *
 * → ../src/app/layout.tsx, ../src/components/ThemeToggle.tsx, ../src/app/globals.css
 * → ./shoot.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome } from './shoot.mjs'

const PORTS = { server: 3157, chrome: 9357 }
const SHOTS = process.argv[2]

const WATCH =
  'window.__errors=[];' +
  'addEventListener("error",e=>window.__errors.push("error: "+e.message));' +
  'addEventListener("unhandledrejection",e=>window.__errors.push("rejection: "+e.reason));' +
  'addEventListener("securitypolicyviolation",e=>window.__errors.push("refused: "+e.violatedDirective))'

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        await page.onNewDocument(WATCH)
        for (const theme of ['light', 'dark']) {
          for (const width of [1440, 400]) {
            await page.theme(theme)
            await page.resize(width, 900)
            await page.go(`${base}/`)
            const state = await page.run(`({
              errors: window.__errors,
              overflow: document.documentElement.scrollWidth - innerWidth,
              background: getComputedStyle(document.body).backgroundColor,
            })`)
            assert.deepEqual(state.errors, [], `${theme} at ${width}: script errors`)
            assert.ok(state.overflow <= 0, `${theme} at ${width}: scrolls sideways by ${state.overflow}px`)
            if (SHOTS) await page.shot(path.join(SHOTS, `shell-${theme}-${width}.png`))
            console.log(`ok   ${theme} at ${width}: no script error, no sideways scroll, page ${state.background}`)
          }
        }

        await page.theme('light')
        await page.resize(1440, 900)
        await page.go(`${base}/`)
        await page.wait('document.querySelector("button[aria-pressed=true]")')
        await page.run('[...document.querySelectorAll("button")].find(b => b.textContent === "Dark").click()')
        assert.equal(await page.run('document.documentElement.dataset.theme'), 'dark', 'Dark did not apply')
        await page.onNewDocument(
          'new MutationObserver((_, o)=>{if(document.body){window.__themeBeforeBody=document.documentElement.getAttribute("data-theme")??"none";o.disconnect()}})' +
            '.observe(document,{childList:true,subtree:true})',
        )
        await page.go(`${base}/`)
        assert.equal(await page.run('window.__themeBeforeBody'), 'dark', 'the chosen theme was not applied before the body')
        assert.equal(await page.run('document.querySelector("button[aria-pressed=true]")?.textContent'), 'Dark')
        assert.deepEqual(await page.run('window.__errors'), [], 'script errors after choosing Dark')
        console.log('ok   choosing Dark survives a reload, applied before the body was drawn')
      },
      { port: PORTS.chrome },
    )
  },
  { port: PORTS.server },
)
