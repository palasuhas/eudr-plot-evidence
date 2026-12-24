/**
 * PURPOSE
 *
 *   The lookup page's result is laid out from the mockups: the map zooms to the plot, outlines it
 *   and shows its area beside it, and the pane leads with the forest-map tile and then the yearly
 *   table, each with its source line. This checks that layout in a browser even when the live
 *   forest maps cannot be reached, by answering the page's lookup with a fixed answer.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/plot-pane-browser.mjs [folder for screenshots]
 *   - In a sealed headless Chrome, the page's own request to /api/lookup is answered by FIXTURE,
 *     inside the browser: no live map is asked, and the server's answer is not what is tested.
 *   - Checks the zoom (the map asks for street-level tiles once the answer is in), the area tag, the order of the
 *     tiles and a source line in each, that the window does not scroll at 1440 by 900, that
 *     nothing scrolls sideways at 390, where the result is the phone's sheet, and that a spot's
 *     result takes the old plot off the map. At 1440 it checks the result scrolls under its tabs. The outline itself is drawn on the map's canvas,
 *     which this does not read: the effect that pins the tag draws it (review P6V-2).
 *   - Screenshots are named `fixture`, because their figures are made up.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   FIXTURE
 *     A PlotAnswer as lib/lookup.ts types it, in ./fixtures/plot-answer.mjs. Its figures are
 *     invented for the layout and never shown as a finding anywhere but these screenshots. The
 *     page's POST is held and fulfilled with it there, so the app's own code runs unchanged.
 *   Not in `npm test`: it needs a build and Chrome. It uses scripts/shoot.mjs.
 *
 * → ../src/components/PlotLookup.tsx, ../src/components/PlotMap.tsx
 * → ./shoot.mjs, ./result-text-browser.mjs (the same result, from the live maps)
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'

const PORTS = { server: 3163, chrome: 9363 }
const SHOTS = process.argv[2]

/** Fills the Coordinates box and the radius box the way typing does, so React sees it. */
const fill = (coordinates, radius) => `(() => {
  const set = (name, value) => { const box = document.querySelector('form[data-intake] [name="' + name + '"]'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
  set('coordinates', '${coordinates}'); set('radius', '${radius}') })()`
const LOOK_UP = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        await page.onNewDocument(WATCH_ERRORS)
        await fakeAnswers(page)
        // The zoom of every background tile the map asks for, read from its path's z/x/y. The
        // map's worker fetches the vector tiles: attach to it paused, watch it, then let it run,
        // as ./map-browser.mjs does.
        const tiles = []
        page.on(async ({ method, params }) => {
          if (method === 'Network.requestWillBeSent') {
            const z = /\/api\/basemap\/.*\/(\d+)\/\d+\/\d+\.\w+$/.exec(params.request.url)?.[1]
            if (z) tiles.push(Number(z))
          }
          if (method !== 'Target.attachedToTarget') return
          await page.cdp('Network.enable', {}, params.sessionId)
          await page.cdp('Runtime.runIfWaitingForDebugger', {}, params.sessionId)
        })
        await page.cdp('Network.enable')
        await page.cdp('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true })
        for (const [width, height] of [[1440, 900], [390, 844]]) {
          for (const theme of ['light', 'dark']) {
            await page.theme(theme)
            await page.resize(width, height)
            await page.go(`${base}/lookup`)
            // The start page has no map: "Look up" opens it, on a circle typed as a coordinate and a radius.
            await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
            tiles.length = 0
            await page.run(fill('-9.905, -63.005', '600'))
            await page.wait(`${LOOK_UP}.disabled === false`)
            await page.run(`${LOOK_UP}.click()`)
            await page.wait('document.querySelector("[data-plot-map] canvas")', { timeout: 30_000 })
            await page.wait('document.querySelector("[data-plot-answer] [data-line=hansen] table")', { timeout: 20_000 })
            await page.wait('document.querySelector("[data-area-tag]")', { timeout: 10_000 })
            // The marker and the fit settle a frame after the answer.
            await new Promise((resolve) => setTimeout(resolve, 600))
            const seen = JSON.parse(await page.run(`JSON.stringify({
              tag: document.querySelector('[data-area-tag]')?.textContent,
              lines: [...document.querySelectorAll('[data-plot-answer] [data-line]')].map((l) => l.dataset.line),
              sourced: [...document.querySelectorAll('[data-plot-answer] [data-line]')].map((l) => !!l.querySelector('[data-source]')),
              windowScrolls: document.scrollingElement.scrollHeight > innerHeight,
              sideways: document.scrollingElement.scrollWidth > innerWidth,
              errors: window.__errors,
            })`))
            // Zoomed to the plot, the map asks for street-level tiles; the opening view of the world
            // asks for zoom 2 at most (review P6V-2).
            const zoom = Math.max(0, ...tiles)
            assert.ok(zoom >= 12, `the map is not zoomed to the plot: its deepest tile after the answer is zoom ${zoom}`)
            assert.equal(seen.tag, 'About 121.6 hectares', 'the area tag')
            assert.deepEqual(seen.lines, ['gfc2020', 'hansen'], 'the forest-map tile leads, then the yearly table')
            assert.deepEqual(seen.sourced, [true, true], 'each tile carries its source line')
            assert.deepEqual(seen.errors, [], 'script errors')
            if (width === 1440) assert.equal(seen.windowScrolls, false, 'the window scrolls at 1440 by 900')
            assert.equal(seen.sideways, false, `the page scrolls sideways at ${width}`)
            console.log(`ok   ${theme} at ${width}: the plot is outlined with "${seen.tag}" beside it, the tiles lead with the forest map, each with its source`)
            if (SHOTS) await page.shot(path.join(SHOTS, `task-4-result-fixture-${theme}-${width}.png`))
            // The result scrolls under its tabs (LP-3) with room for a scroll bar always kept (LP-4)
            // inside the box's edge (LP-2) (plan 10, task 11); the tabs are result-tabs-browser's.
            if (width === 1440 && theme === 'light') {
              const box = await page.run(`(() => {
                const pane = document.querySelector('aside[data-result-pane]'), scroll = pane.querySelector('[data-pane-scroll]'), rect = (el) => el.getBoundingClientRect()
                return { underTabs: rect(scroll).top >= rect(pane.querySelector('[role=tablist]')).bottom, gutter: getComputedStyle(scroll).scrollbarGutter, insideEdge: rect(scroll).right < rect(pane).right - 2 }
              })()`)
              assert.deepEqual(box, { underTabs: true, gutter: 'stable', insideEdge: true })
              console.log('ok   the result scrolls under its tabs, inside its edge')
            }
            if (width === 1440) {
              await page.run(`document.querySelector('[data-change-plot]').click()`)
              await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
              await page.wait(`document.querySelector('[data-draw-toolbar]')?.offsetWidth`)
              for (const splitWidth of [1440, 768]) {
                await page.resize(splitWidth, height)
                const bounds = await page.run(`(() => {
                  const pane = document.querySelector('[data-result-pane]')
                  const map = document.querySelector('.area-map:not([hidden])').getBoundingClientRect()
                  const strip = document.querySelector('.area-map:not([hidden]) [data-draw-toolbar]')
                  if (!pane?.offsetWidth || !strip?.offsetWidth) throw new Error('expected the results and drawing tools together')
                  const box = strip.getBoundingClientRect()
                  return { left: box.left - map.left, right: map.right - box.right, offset: (box.left + box.right - map.left - map.right) / 2 }
                })()`)
                assert.ok(Math.min(bounds.left, bounds.right) >= 0, `drawing tools exceed the map at ${splitWidth}px`)
                // Since plan 11 the tools float centred at the map's foot, beside a result as without one
                // (plan 13, task 5, replacing the row-start place of review R42).
                assert.ok(Math.abs(bounds.offset) <= 2, `drawing tools not centred in the map at ${splitWidth}px: ${JSON.stringify(bounds)}`)
              }
              await page.resize(width, height)
            }
            // Another lookup taking the result leaves no old outline on the map (wrap-up M1). The
            // tag and the outline are drawn and cleared by the one effect, so the tag stands for both.
            // The other result is a spot's now: the country way left this page (owner, 2026-11-21).
            if (width === 1440 && theme === 'light') {
              await page.run(`document.querySelector('input[name=way][value=coordinates]').click()`)
              // Going back to the start page glides, so its box is drawn a frame after the click.
              await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates] [name=coordinates]")')
              await page.run(fill('-9.905, -63.005', ''))
              await page.wait(`${LOOK_UP}.disabled === false`)
              await page.run(`${LOOK_UP}.click()`)
              await page.wait('document.querySelector("[data-result-pane] [data-answer]")', { timeout: 20_000 })
              await new Promise((resolve) => setTimeout(resolve, 300))
              assert.equal(await page.run(`!!document.querySelector('[data-area-tag]')`), false, "the old plot stays on the map under a spot's result")
              console.log("ok   a spot's result takes the plot, its outline and area tag off the map")
            }
          }
        }
      },
      { port: PORTS.chrome, width: 1440, height: 900 },
    )
  },
  { port: PORTS.server },
)
