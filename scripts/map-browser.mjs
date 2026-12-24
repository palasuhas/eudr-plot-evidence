/**
 * PURPOSE
 *
 *   The map is done when a person can draw a plot on it and read what the forest maps show, and
 *   when their browser never talked to anyone but Deforest Lens to do it. This does both in a sealed headless
 *   Chrome against a local production build, with real mouse clicks on the map.
 *
 * SUMMARY
 *
 *   - Local build: `npm run build`, then node scripts/map-browser.mjs
 *   - Loads the page, waits for the map, and counts the bytes its first view cost.
 *   - Fails if the page asked any host but its own, if the map's credit line is missing, or if the
 *     page scrolls sideways at 400 px.
 *   - Pastes an outline and checks the map shows it, then draws a square by clicking its corners,
 *     presses "Look up" and waits for both map lines.
 *   - Plan 11 moved the drawing hint off the map into the toolbar's "How to draw" note, which
 *     stays; the old step that the hint goes once a shape is finished is dropped.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Not in `npm test`: it needs Chrome, OpenFreeMap and the live forest maps.
 *   Hosts
 *     Every request DevTools reports for the page, its worker's tile requests included, is
 *     checked against the server's own origin. `data:` and `blob:` addresses never leave Chrome.
 *   Bytes
 *     Sum of `encodedDataLength`, the bytes on the wire, for /api/basemap requests until none has
 *     been made for two seconds. At this view, zoom 1, a different starting view costs differently.
 *   Clicks
 *     Input.dispatchMouseEvent, which Chrome turns into the pointer events Terra Draw listens for.
 *
 * → ../src/components/PlotMap.tsx, ../src/lib/basemap.ts
 * → ./shoot.mjs, ./plot-browser.mjs
 */
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { readPlotSource } from './read-plot-source.mjs'

const PORTS = { server: 3169, chrome: 9369 }
const SHOTS = process.env.SHOTS
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/* About 1 km by 1 km near Soubré, Côte d'Ivoire, as in plot-browser.mjs. */
const IVORY = { type: 'Polygon', coordinates: [[[-6.6, 5.8], [-6.591, 5.8], [-6.591, 5.791], [-6.6, 5.791], [-6.6, 5.8]]] }

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        let lookupRing
        const requests = new Map()
        page.on(({ method, params }) => {
          if (method === 'Network.requestWillBeSent') requests.set(params.requestId, { url: params.request.url, bytes: 0 })
          if (method === 'Network.requestWillBeSent' && params.request.url.endsWith('/api/lookup') && params.request.postData) {
            lookupRing = JSON.parse(params.request.postData).geojson?.coordinates?.[0]
          }
          if (method === 'Network.loadingFinished' && requests.has(params.requestId))
            requests.get(params.requestId).bytes = params.encodedDataLength
        })
        /* The map's worker fetches the vector tiles: attach to it paused, watch it, then let it run. */
        page.on(async ({ method, params }) => {
          if (method !== 'Target.attachedToTarget') return
          await page.cdp('Network.enable', {}, params.sessionId)
          await page.cdp('Runtime.runIfWaitingForDebugger', {}, params.sessionId)
        })
        await page.cdp('Network.enable')
        await page.cdp('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true })
        await page.onNewDocument(WATCH_ERRORS)
        await page.go(`${base}/lookup`)

        const basemap = () => [...requests.values()].filter((r) => r.url.includes('/api/basemap/'))
        /* The page opens as a start page with no map; Draw on map opens it, on the same first view. */
        await page.wait(`document.querySelector('main[data-start] input[name=way][value=draw]')`)
        await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
        await page.wait(`document.querySelector('[data-plot-map] canvas')`, { timeout: 30_000 })
        for (let seen = -1; seen !== basemap().length; ) {
          seen = basemap().length
          await sleep(2000)
        }
        const first = basemap()
        const total = first.reduce((sum, r) => sum + r.bytes, 0)
        const kinds = {}
        for (const r of first) {
          const kind = r.url.match(/\/api\/basemap\/([a-z_]+)/)[1]
          kinds[kind] = (kinds[kind] ?? 0) + r.bytes
        }
        console.log(`ok   first map view: ${first.length} basemap requests, ${(total / 1024).toFixed(0)} KB on the wire ${JSON.stringify(kinds)}`)
        // OpenFreeMap names its planet `planet` or `backup_planet` (plan 13, task 4).
        assert.ok(first.some((r) => r.url.endsWith('.pbf') && /\/(?:backup_)?planet\//.test(r.url)), 'no vector tile was requested')

        const credit = await page.run(`document.querySelector('.maplibregl-ctrl-attrib')?.textContent ?? ''`)
        for (const name of ['OpenFreeMap', 'OpenMapTiles', 'OpenStreetMap']) assert.ok(credit.includes(name), `the map does not credit ${name}`)
        console.log('ok   the map credits OpenFreeMap, OpenMapTiles and OpenStreetMap')

        await page.resize(400)
        assert.ok(await page.run('document.documentElement.scrollWidth <= 400'), 'the page scrolls sideways at 400 px')
        console.log('ok   no sideways scroll at 400 px')
        await page.resize(1280)

        /* A pasted file shows on the map before it is sent: the map moves to it. The file's box is
         * under File upload; the map, opened by Draw above, stays open, and still shows the file
         * back under Draw, where the square is drawn. */
        await page.run(`document.querySelector('input[name=way][value=file]').click()`)
        await page.wait(`document.querySelector('form[data-intake=file] textarea[name=geojson]')`)
        await page.run(`(() => {
          const area = document.querySelector('textarea[name=geojson]')
          const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set
          set.call(area, ${JSON.stringify(JSON.stringify(IVORY))})
          area.dispatchEvent(new Event('input', { bubbles: true }))
        })()`)
        await page.wait(`!document.querySelector('form[data-intake] [data-look-up]').disabled`)
        await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
        await sleep(2500)
        if (SHOTS) console.log(`     ${await page.shot(path.join(SHOTS, 'map-file.png'))}`)

        // The drawing help is the toolbar's "How to draw" note; plan 11 took the hint off the map,
        // so the old step "the hint goes once a shape is finished" (P5R-12) is dropped.
        assert.ok(await page.run(`!!document.querySelector('[aria-label="How to draw"]')`), 'drawing help is available')

        /* Draw a square by clicking its corners, then the first corner again to close it. */
        await page.run(`document.querySelector('[data-plot-map]').scrollIntoView({ block: 'center' })`)
        await sleep(300)
        const box = await page.run(`(() => { const r = document.querySelector('[data-plot-map] canvas').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height } })()`)
        const cx = box.x + box.width / 2
        const cy = box.y + box.height / 2
        const corners = [[-60, -60], [60, -60], [60, 60], [-60, 60], [-60, -60]]
        async function clickCorner(dx, dy) {
          const at = { x: cx + dx, y: cy + dy, button: 'left', clickCount: 1 }
          await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y })
          await sleep(80)
          await page.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...at })
          await page.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at })
          await sleep(250)
        }
        for (const [dx, dy] of corners) await clickCorner(dx, dy)
        const lookUp = `[...document.querySelectorAll('button')].find((b) => b.offsetParent && b.innerText.trim() === 'Look up')`
        await page.wait(`!${lookUp}.disabled`, { timeout: 5000 })
        // Finishing puts the drawing tool down, so the shape can be reshaped at once (owner, P10D-8;
        // ./outline-browser.mjs drags a corner to prove it).
        assert.equal(await page.run(`document.querySelectorAll('[data-draw-toolbar] [aria-pressed=true]').length`), 0, 'a finished square leaves a tool chosen')
        await page.run(`document.querySelector('[aria-label="Undo corner"]').click()`)
        const status = "document.querySelector('.area-map [role=status].font-medium').textContent"
        await page.wait(`${status} === '3 corners placed'`)
        await page.run(`[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Finish boundary').click()`)
        await page.wait(`${status} === 'Boundary ready'`)
        console.log('ok   click-to-close, undo the last corner, and finish with the labeled button')
        const tool = (name) => `document.querySelector('[aria-label="${name}"]')`
        const key = async (name) => {
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code: name })
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code: name })
        }

        await page.run(`${tool('Outline')}.click()`)
        await clickCorner(-90, -90)
        await page.wait(`${status} === '1 corner placed'`)
        await page.run(`${tool('Undo corner')}.click()`)
        await page.wait(`${status} === 'Boundary ready'`)
        await clickCorner(-90, -90)
        await key('Escape')
        await page.wait(`${status} === 'Boundary ready'`)
        await page.run(`${tool('Undo corner')}.click()`)
        await page.wait(`${status} === '2 corners placed'`)
        await page.run("document.querySelector('[data-plot-map] canvas').focus()")
        await key('Escape')
        await page.wait(`${status} === 'Boundary ready'`)
        await page.run(`${tool('Undo corner')}.click()`)
        await page.wait(`${status} === '2 corners placed'`)
        await clickCorner(60, 60)
        await key('Enter')
        await page.wait(`${status} === 'Boundary ready'`)
        console.log('ok   undo and Escape preserve the completed boundary when cancelling a replacement; Enter finishes the reopened boundary')

        // Reshape two of the triangle's vertices without selecting the tool again. Finishing chose
        // the pointer and picked the triangle up (plan 10, task 6), so no click selects it first:
        // one inside it now lands on a middle handle and adds a corner.
        assert.equal(await page.run(`!!document.querySelector('[aria-label="Pointer"]')`), false, 'editing needs no Pointer control')
        for (const [dx, east, north] of [[-60, 0, 15], [60, 20, 0]]) {
          const x = cx + dx
          const y = cy - 60
          await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
          await page.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 })
          await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x + east / 2, y: y - north / 2, buttons: 1 })
          await sleep(80)
          await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x + east, y: y - north, buttons: 1 })
          await sleep(100)
          await page.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x + east, y: y - north, button: 'left', clickCount: 1 })
          await sleep(200)
          assert.equal(await page.run(`!!document.querySelector('[aria-label="Pointer"]')`), false)
        }
        await page.press(cx - 180, cy - 110)
        if (SHOTS) console.log(`     ${await page.shot(path.join(SHOTS, 'map-drawn.png'))}`)

        await page.run(`${lookUp}.click()`)
        await page.wait(`document.querySelector('[data-plot-answer] [data-line=hansen]') || document.querySelector('[role=alert]')`, { timeout: 60_000 })
        const shown = await page.run(`({
          alert: document.querySelector('[role=alert]')?.innerText ?? null,
          size: document.querySelector('[data-area-tag]')?.textContent ?? '',
        })`)
        assert.equal(lookupRing?.length, 4, 'the restored triangle was submitted')
        // Found by place, not by order: Terra Draw winds the ring its own way since plan 10's task 5.
        // The first corner (the west one) was dragged north of the second, the second east of the third.
        const [west, ...rest] = [...lookupRing.slice(0, 3)].sort((a, b) => a[0] - b[0])
        const [third, second] = rest.sort((a, b) => a[0] - b[0])
        assert.ok(west[1] > second[1], 'the first vertex moved north of the second')
        assert.ok(second[0] > third[0], 'the second vertex moved east of the third')
        console.log('ok   two successive edits reach the lookup without reselecting the shape')
        assert.equal(shown.alert, null, `the page showed "${shown.alert}"`)
        assert.match(await readPlotSource(page, 'gfc2020'), /GFC2020/)
        assert.match(await readPlotSource(page, 'hansen'), /Global Forest Change/)
        console.log(`ok   the drawn plot looked up: ${shown.size}; both map lines shown`)

        // The area label is anchored to geographic coordinates. Its screen
        // position changes with the camera while the completed plot stays ready.
        const markerPosition = `document.querySelector('[data-area-tag]').getBoundingClientRect().left`
        const mapBox = await page.run(`document.querySelector('[data-plot-map] canvas').getBoundingClientRect().toJSON()`)
        const x = Math.round(mapBox.left + mapBox.width * .35)
        const y = Math.round(mapBox.top + mapBox.height * .45)
        const beforePan = await page.run(markerPosition)
        await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
        await page.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 })
        await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x + 40, y, buttons: 1 })
        await sleep(300)
        await page.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x + 40, y, button: 'left', clickCount: 1 })
        await page.wait(`Math.abs(${markerPosition} - ${beforePan}) > 10`)
        await sleep(500)
        const beforeZoom = await page.run(markerPosition)
        await page.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaY: -160, deltaX: 0 })
        await page.wait(`Math.abs(${markerPosition} - ${beforeZoom}) > 2`)
        // The drawing's own status line is put away with the form until Change plot.
        await page.run(`document.querySelector('[data-change-plot]').click()`)
        await page.wait(`!!document.querySelector('[data-draw-toolbar]')`)
        assert.equal(await page.run(status), 'Boundary ready')
        console.log('ok   drag pans and the mouse wheel zooms around the pointer with the finished boundary intact')

        // A screen reader hears the arrival in the one status line (P5R-14); New lookup, which
        // clears the drawing, puts focus on the chosen way (P5R-13), beside the result going.
        await page.wait(`document.getElementById('waits')?.textContent === 'The result is shown.'`, { timeout: 3000 })
        await page.run(`document.querySelector('[data-new-lookup]').focus()`)
        await page.run(`document.querySelector('[data-new-lookup]').click()`)
        await page.wait(`!document.querySelector('[data-result-pane]')`, { timeout: 3000 })
        await sleep(200)
        assert.ok(await page.run(`document.activeElement.matches('input[name=way]:checked')`), `focus went to ${await page.run('document.activeElement.outerHTML.slice(0, 80)')}`)
        console.log('ok   the arrival was said in the status line; New lookup put the focus on the chosen way')
        if (SHOTS) console.log(`     ${await page.shot(path.join(SHOTS, 'map-answer.png'))}`)

        const own = new URL(base).origin
        const outside = [...requests.values()].map((r) => r.url).filter((u) => !u.startsWith(own) && !/^(data|blob):/.test(u))
        assert.deepEqual(outside, [], 'the page asked a host other than its own')
        console.log(`ok   all ${requests.size} requests went to ${own} only`)

        assert.deepEqual(await page.run('window.__errors'), [], 'script errors or refused scripts')
        console.log('ok   no script error and no refused script')
      },
      { port: PORTS.chrome },
    )
  },
  { port: PORTS.server },
)
console.log(`on a local production build of ${execSync('git rev-parse --short HEAD').toString().trim()}`)
