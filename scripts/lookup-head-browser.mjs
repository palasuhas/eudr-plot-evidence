/**
 * PURPOSE
 *
 *   The lookup page's map is the thing a person came for, and everything above it pushes it down.
 *   Plan 6's task 4 asks that the title, sentence, way picker and tool row take less height than
 *   they did. This measures that height, so the claim is a number.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/lookup-head-browser.mjs [folder for screenshots]
 *   - Opens the lookup page at 1440 by 900 and 390 by 844 in a sealed headless Chrome and prints
 *     how far down the map starts.
 *   - Fails if the map starts lower than the most the plan allows (BUDGET), so the head cannot
 *     quietly grow back.
 *   - The page opens as a start page with no map (owner, 2026-11-21). The height is measured
 *     under Draw on map, the one way that has the map with no result on screen.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   BUDGET
 *     The map's top at 1440 wide, in pixels, under Draw: plan 5's page measured 244 before this
 *     task (recorded in the task list), so the budget, 210, is set below it; this task measured 199.
 *   Not in `npm test`: it needs a build and Chrome. It uses scripts/shoot.mjs, the project's
 *   sealed headless instance, torn down by process id.
 *
 * → ../src/components/Workspace.tsx, ../src/components/PlotLookup.tsx
 * → ./shoot.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome } from './shoot.mjs'

const PORTS = { server: 3164, chrome: 9364 }
const SHOTS = process.argv[2]
const BUDGET = Number(process.env.BUDGET ?? 210)

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        for (const [width, height] of [[1440, 900], [390, 844]]) {
          await page.resize(width, height)
          await page.go(`${base}/lookup`)
          await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
          await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
          await page.wait('document.querySelector("main:not([data-start]) [data-plot-map] canvas")', { timeout: 30_000 })
          const tops = { draw: await page.run(`Math.round(document.querySelector('.area-map').getBoundingClientRect().top)`) }
          // Since plan 11 the drawing tools float inside the map, centred at its foot, at every width
          // (plan 13, task 5: this check still looked for them in the row above the map).
          const layout = await page.run(`(() => {
            const map = document.querySelector('.area-map:not([hidden])').getBoundingClientRect()
            const tools = document.querySelector('.area-map:not([hidden]) [data-draw-toolbar]').getBoundingClientRect()
            const method = document.querySelector('fieldset.area-ways > div').getBoundingClientRect()
            return {
              offset: (tools.left + tools.right - map.left - map.right) / 2,
              inside: tools.left >= map.left && tools.right <= map.right && tools.bottom <= map.bottom,
              inset: method.left - map.left,
              footer: getComputedStyle(document.querySelector('[data-app-footer]')).backgroundColor,
              canvas: getComputedStyle(document.querySelector('[data-pane]')).backgroundColor,
            }
          })()`)
          // The switch of ways keeps the map's left edge on a desktop (owner, 2026-11-20, review R33-W6).
          if (width >= 1024) assert.ok(Math.abs(layout.inset) <= 2, 'the desktop lookup method shares the map’s left edge')
          assert.ok(layout.inside && Math.abs(layout.offset) <= 2, `drawing tools not centred inside the map at ${width}px: ${JSON.stringify(layout)}`)
          assert.equal(layout.footer, layout.canvas, 'privacy footer shares the workspace background')
          console.log(`ok   at ${width}: the map starts at ${JSON.stringify(tops)} pixels`)
          if (width === 1440) assert.ok(tops.draw <= BUDGET, `the map starts at ${tops.draw}, past the budget of ${BUDGET}`)
          if (SHOTS) await page.shot(path.join(SHOTS, `task-4-head-light-${width}.png`))
        }
      },
      { port: PORTS.chrome, width: 1440, height: 900 },
    )
  },
  { port: PORTS.server },
)
