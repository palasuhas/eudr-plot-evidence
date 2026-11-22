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
 *     result takes the old plot off the map. At 1440 it checks the pane's faults stay fixed
 *     (plan 10, task 11): the glyphs' row, the scroll bar, the two actions and the pictures. The outline itself is drawn on the map's canvas,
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
            // The pane's faults stay fixed (plan 10, tasks 1 and 11): the result scrolls under its
            // own row of glyphs (LP-3) with a scroll bar always kept (LP-4) inside the pane's edge
            // (LP-2), its two actions one height (LP-5), and the pictures readable whether the
            // result is expanded or not (LP-1).
            if (width === 1440 && theme === 'light') {
              const PANE = 'aside[data-result-pane]'
              const look = () => page.run(`(() => {
                const pane = document.querySelector('${PANE}'), scroll = pane.querySelector('[data-pane-scroll]')
                const rect = (el) => el.getBoundingClientRect(), glyphs = [...scroll.previousElementSibling.querySelectorAll('button')].map(rect)
                const buttons = [pane.querySelector('[data-satellite-control] > button'), pane.querySelector('[data-print-sheet]')], actions = buttons.map(rect)
                // LP-5 was the words' hidden placeholder wrapping inside a button of the right height.
                const wordsFit = buttons.every((b) => [...b.querySelectorAll(':scope > span')].every((words) => rect(words).height <= b.clientHeight))
                return { underGlyphs: rect(scroll).top >= Math.max(...glyphs.map((r) => r.bottom)),
                  bar: scroll.offsetWidth - scroll.clientWidth, insideEdge: rect(scroll).right < rect(pane).right - 2,
                  oneHeight: Math.abs(actions[0].height - actions[1].height) <= 1 && actions[0].height <= 40 && wordsFit,
                  contentWidth: scroll.clientWidth,
                  pictures: [...pane.querySelectorAll('[data-pictures] img')].map((img) => Math.round(rect(img).width)) }
              })()`)
              const shut = await look()
              assert.ok(shut.underGlyphs && shut.bar > 0 && shut.insideEdge && shut.oneHeight, `the pane's row of glyphs, scroll bar and actions: ${JSON.stringify(shut)}`)
              await page.run(`document.querySelector('${PANE} [data-satellite-control] > button').click()`)
              await page.wait(`document.querySelectorAll('${PANE} [data-pictures] img').length === 2 && !document.querySelector('main[data-sliding]')`, { timeout: 20_000 })
              const wide = await look()
              assert.ok(wide.pictures.every((w) => w >= 240), `the pictures in the expanded result: ${JSON.stringify(wide.pictures)}`)
              await page.run(`document.querySelector('${PANE} [data-expand]').click()`)
              await page.wait(`document.querySelector('${PANE} [data-expand]').getAttribute('aria-pressed') === 'false' && !document.querySelector('main[data-sliding]')`)
              const narrow = await look()
              assert.ok(narrow.pictures.every((w) => w >= 240), `the pictures in the result at its usual width: ${JSON.stringify(narrow.pictures)}`)
              assert.equal(narrow.contentWidth, shut.contentWidth, 'the result keeps its width when the pictures make it scroll')
              // At 1280, where LP-5 was photographed, the two actions keep their words inside them.
              await page.resize(1280, 800)
              await page.wait('innerWidth === 1280')
              const smaller = await look()
              assert.ok(smaller.oneHeight && smaller.underGlyphs, `the pane at 1280: ${JSON.stringify(smaller)}`)
              await page.resize(width, height)
              await page.wait(`innerWidth === ${width}`)
              console.log(`ok   the pane at 1440 and 1280: the result under its glyphs, a ${shut.bar}-pixel scroll bar kept inside its edge, both actions one height with their words inside, pictures ${wide.pictures[0]} pixels wide expanded and ${narrow.pictures[0]} at the usual width`)
            }
            if (width === 1440) {
              await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
              for (const splitWidth of [1440, 768]) {
                await page.resize(splitWidth, height)
                const bounds = await page.run(`(() => {
                  const pane = document.querySelector('[data-result-pane]')
                  const map = document.querySelector('.area-map:not([hidden])').getBoundingClientRect()
                  const buttons = [...document.querySelectorAll('.area-strip [role="toolbar"] button')]
                    .map(button => button.getBoundingClientRect()).filter(rect => rect.width)
                  if (!pane?.offsetWidth || !buttons.length) throw new Error('expected the results and drawing tools together')
                  const left = Math.min(...buttons.map(rect => rect.left)) - map.left
                  const right = map.right - Math.max(...buttons.map(rect => rect.right))
                  const strip = document.querySelector('.area-strip [role="toolbar"]').closest('.area-strip')
                  const box = strip.getBoundingClientRect(), style = getComputedStyle(strip)
                  const startGap = Math.min(...buttons.map(rect => rect.left)) - box.left - parseFloat(style.paddingLeft)
                  return { left, right, startGap }
                })()`)
                assert.ok(Math.min(bounds.left, bounds.right) >= 0, `drawing tools exceed the map at ${splitWidth}px`)
                // The tools start at their row's left edge, under the way switch (owner, 2026-11-23,
                // review R42, replacing the right end of 2026-11-21).
                assert.ok(Math.abs(bounds.startGap) <= 4, `drawing tools not at the start of their row at ${splitWidth}px: ${JSON.stringify(bounds)}`)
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
