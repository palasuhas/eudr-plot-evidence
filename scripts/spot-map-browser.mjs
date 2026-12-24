/**
 * PURPOSE
 *
 *   After a spot is looked up, the map should go to it and mark it, and the numbers the person
 *   typed should still be in their boxes. Before this was fixed the map stayed on the whole world
 *   and the boxes went back to their grey examples (reviews SPOT-1 and SPOT-2, 2026-11-19). This
 *   checks both in a browser, with a made-up answer, so the live forest map is not needed.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/spot-map-browser.mjs
 *   - In a sealed headless Chrome, the page's request to /api/lookup is answered by a fixed
 *     answer inside the browser, as ./plot-pane-browser.mjs does for a plot.
 *   - Checks that a spot lookup zooms the map to street level and pins the spot, that the
 *     Coordinates box keeps what was typed, and that a plot's result then takes the pin off the
 *     map. A circle's coordinate and radius are checked to keep their values too.
 *   - Beside each "kept" check, the same box is shown empty before typing, so a box that was
 *     never filled cannot pass as one that kept its value.
 *   - The pin takes the theme's accent and changes with a switch to dark (PR19-5), and a refused
 *     spot takes the pin off with its result, beside the accepted spot that put it there (PR19-1).
 *   - The country box this once checked left the lookup page with the country way (owner,
 *     2026-11-21), so that check is gone with it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The zoom is read from the background tiles the map's worker asks for, as plot-pane-browser
 *   does: the opening view of the world asks for zoom 2 at most. The start page has no map, so
 *   that opening view is read from the map Draw on map opens, before any lookup. The pin is
 *   MapLibre's marker, tagged `data-spot-pin` by PlotMap. The answer's shape follows
 *   lib/lookup.ts: a spot's LookupAnswer or a plot's PlotAnswer.
 *   Not in `npm test`: it needs a build and Chrome. It uses scripts/shoot.mjs.
 *
 * → ../src/components/PlotLookup.tsx, ../src/components/PlotMap.tsx, ../src/components/Workspace.tsx
 * → ./plot-pane-browser.mjs, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3193, chrome: 9393 }

/** KP03 in docs/evaluation.md, the demo's spot. The value is made up for the check. */
const SPOT = { latitude: -7.57488, longitude: -63.04779 }
const SPOT_ANSWER = {
  at: '2026-11-19T12:00:00.000Z',
  point: SPOT,
  value: 'forest',
  source: { name: 'JRC Global Forest Cover 2020 (GFC2020)', version: '4', date: '2020', link: 'https://forobs.jrc.ec.europa.eu/GFC' },
}

/** A circle's answer, made up like plot-pane-browser's, with no figures that matter here. */
const SQUARE = [[[-63.01, -9.91], [-63.0, -9.91], [-63.0, -9.9], [-63.01, -9.9], [-63.01, -9.91]]]
const PLOT_ANSWER = {
  at: '2026-11-19T12:00:00.000Z',
  plot: { name: null, hectares: 113.1, polygons: [SQUARE] },
  gfc2020: { label: 'Evidence for this plot', value: { forest: 1, notForest: 0, notCovered: 0 }, unreachable: false, source: SPOT_ANSWER.source },
  hansen: {
    label: 'Evidence for this plot',
    value: { years: [{ year: 2021, hectares: 0 }], notCovered: 0 },
    unreachable: false,
    source: { name: 'Hansen/UMD/Google/USGS/NASA Global Forest Change, tree cover loss year', version: 'GFC-2025-v1.13', date: '2001–2025', link: 'https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/download.html' },
  },
}

/** A latitude the made-up server refuses. One off the globe is not read by the box, so it is never sent. */
const REFUSED = '89'

/** Fills the Coordinates box and the radius box the way typing does, so React sees it. */
const fill = (coordinates, radius) => `(() => {
  const set = (name, value) => { const box = document.querySelector('form[data-intake] [name="' + name + '"]'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
  set('coordinates', '${coordinates}'); set('radius', '${radius}') })()`
const value = (name) => `document.querySelector('[name="${name}"]').value`
const LOOK_UP = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** The form is put away beside a result (owner, 2026-12-24); its heading's button brings it back. */
async function openForm(page) {
  await page.run(`document.querySelector('[data-change-plot][aria-expanded=false]').click()`)
  await page.wait(`document.querySelector('form[data-intake]').offsetParent`)
}

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        await page.onNewDocument(WATCH_ERRORS)
        // A spot gets the spot's answer and a circle the plot's.
        await page.cdp('Fetch.enable', { patterns: [{ urlPattern: '*/api/lookup*', requestStage: 'Request' }] })
        page.on((message) => {
          if (message.method !== 'Fetch.requestPaused') return
          const sent = message.params.request.postData ?? ''
          const [code, body] = sent.includes('"radiusMetres"')
            ? [200, PLOT_ANSWER]
            : sent.includes(`"latitude":${REFUSED},`)
              ? [400, { error: 'Made-up refusal for the check.' }]
              : [200, SPOT_ANSWER]
          page.cdp('Fetch.fulfillRequest', {
            requestId: message.params.requestId,
            responseCode: code,
            responseHeaders: [{ name: 'content-type', value: 'application/json' }],
            body: Buffer.from(JSON.stringify(body)).toString('base64'),
          })
        })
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

        // The start page has no map. Draw on map opens one with nothing looked up: the opening view.
        await page.go(`${base}/lookup`)
        await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
        await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
        await page.wait('document.querySelector("[data-plot-map] canvas")', { timeout: 30_000 })
        await pause(1500)
        const opening = Math.max(0, ...tiles)
        assert.ok(opening <= 3, `the opening map is already zoomed in (zoom ${opening}), so the check below would prove nothing`)
        assert.equal(await page.run(`!!document.querySelector('[data-spot-pin]')`), false, 'a pin shows before any lookup')

        // The spot: one coordinate in the Coordinates box, the radius left empty.
        await page.run(`document.querySelector('input[name=way][value=coordinates]').click()`)
        await page.wait('document.querySelector("form[data-intake=coordinates]")')
        assert.equal(await page.run(value('coordinates')), '', 'the Coordinates box starts empty')
        tiles.length = 0
        await page.run(fill(`${SPOT.latitude}, ${SPOT.longitude}`, ''))
        await page.wait(`${LOOK_UP}.disabled === false`)
        await page.run(`${LOOK_UP}.click()`)
        await page.wait('document.querySelector("[data-answer] [data-line=gfc2020]")', { timeout: 20_000 })
        await page.wait('document.querySelector("[data-spot-pin]")', { timeout: 10_000 })
        await pause(1500)
        const zoom = Math.max(0, ...tiles)
        assert.ok(zoom >= 12, `the map is not zoomed to the spot: its deepest tile after the answer is zoom ${zoom}`)
        const kept = await page.run(value('coordinates'))
        assert.equal(kept, `${SPOT.latitude}, ${SPOT.longitude}`, 'the Coordinates box keeps what was typed')
        console.log(`ok   a spot lookup zooms the map to street level (zoom ${zoom}, from ${opening}), pins the spot and keeps ${kept} in the box`)

        // A circle: the same box and the radius box, the same way.
        assert.equal(await page.run(value('radius')), '', 'the radius box starts empty')
        await openForm(page)
        await page.run(fill('-9.905, -63.005', '600'))
        await page.wait(`${LOOK_UP}.disabled === false`)
        await page.run(`${LOOK_UP}.click()`)
        await page.wait('document.querySelector("[data-area-tag]")', { timeout: 20_000 })
        const circle = JSON.parse(await page.run(`JSON.stringify([${value('coordinates')}, ${value('radius')}])`))
        assert.deepEqual(circle, ['-9.905, -63.005', '600'], 'the circle boxes keep what was typed')
        // The plot took the result, so the spot's pin left the map with the spot's result.
        assert.equal(await page.run(`!!document.querySelector('[data-spot-pin]')`), false, "the spot's pin stays on the map under a plot's result")
        console.log("ok   the circle boxes keep what was typed, and the plot's result takes the spot's pin off the map")

        // With the radius emptied, the kept coordinate looks up as it stands, and the pin comes back.
        await openForm(page)
        await page.run(fill('-9.905, -63.005', ''))
        await page.wait(`${LOOK_UP}.disabled === false`)
        await page.run(`${LOOK_UP}.click()`)
        await page.wait('document.querySelector("[data-spot-pin]")', { timeout: 10_000 })
        console.log('ok   the kept coordinate looks up again as a spot and the pin comes back')

        // The pin's fill follows the theme (PR19-5): MapLibre paints it in currentColor, from text-accent.
        const pinColour = `getComputedStyle(document.querySelector('[data-spot-pin] [fill=currentColor]')).fill`
        // Set both ways: headless Chrome may open in either, and an unchanged first read proves nothing.
        await page.run(`document.documentElement.setAttribute('data-theme', 'light')`)
        const light = await page.run(pinColour)
        await page.run(`document.documentElement.setAttribute('data-theme', 'dark')`)
        const dark = await page.run(pinColour)
        assert.notEqual(light, dark, 'the pin keeps its colour when the theme turns dark')
        console.log(`ok   the pin follows the theme: ${light} in light, ${dark} in dark`)

        // A refused spot takes the pin off with its result (PR19-1). The accepted spot just above
        // put the pin there, so its leaving is the refusal's doing.
        await openForm(page)
        await page.run(fill(`${REFUSED}, ${SPOT.longitude}`, ''))
        await page.wait(`${LOOK_UP}.disabled === false`)
        await page.run(`${LOOK_UP}.click()`)
        await page.wait('!document.querySelector("[data-spot-pin]")', { timeout: 10_000 })
        console.log("ok   a refused spot takes the earlier spot's pin off the map")

        assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
      },
      { port: PORTS.chrome, width: 1440, height: 900 },
    )
  },
  { port: PORTS.server },
)
