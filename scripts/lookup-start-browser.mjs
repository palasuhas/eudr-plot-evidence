/**
 * PURPOSE
 *
 *   The lookup opens as a start page with one box and no map, and "Look up" opens the map
 *   (owner, 2026-11-21). This walks that in a browser: the start page, what the page does with
 *   what is typed in the box, the map opening on a lookup, a dropped file, and Draw on map opening the map by
 *   itself. The map answers are made up inside the browser, so the live forest maps are not needed.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/lookup-start-browser.mjs
 *     Give SHOTS=<folder> to keep a screenshot of each state.
 *   - The start page shows three ways, the box and a disabled "Look up", and no map; the help line
 *     names the Tab shortcut. A mouse click into the box changes nothing around it; the keyboard
 *     rings it.
 *   - Coordinates code reads enable "Look up" with no AI line; text code cannot read shows the line
 *     saying "Look up" will send it to the AI. Plan 11 took away the reading line under the box and
 *     the disabled "Look up" for such text, so those two steps now check this instead.
 *   - Swap, beside "Look up", trades each pair's numbers in the box itself, so a person sees it work
 *     with no map on screen, and a second press puts the text back. What the swapped text is read as
 *     is in ./read-place.test.mjs
 *     (owner, 2026-11-23, plan 12, P12-2: a swap kept apart from the text showed nothing).
 *   - "Look up" sends the plot's corners as GeoJSON, opens the map and the result, and keeps the
 *     typed text. One coordinate gets a spot's result and a pin. The three ways stay a switch
 *     beside the result, and no drop-down is on the page.
 *   - Closing the result goes back to the start page with the text kept.
 *   - A dropped file fills the box and can be looked up. Draw on map opens the map without a lookup, and choosing
 *     Coordinates again goes back to the start page.
 *   - At a phone's width the start page does not scroll sideways.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   /api/lookup is answered by Fetch.fulfillRequest, as ./spot-map-browser.mjs does. Nothing here
 *   presses Look up on text code cannot read; that path, sign-in included, is
 *   ./lookup-intake-browser.mjs.
 *   Not in `npm test`: it needs a build and Chrome. It uses scripts/shoot.mjs.
 *
 * → ../src/components/Workspace.tsx, ../src/components/PlotLookup.tsx, ../src/lib/read-place.ts
 * → ./shoot.mjs, ./read-place.test.mjs, ./lookup-intake-browser.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS, CODE_READ } from './shoot.mjs'

const PORTS = { server: 3197, chrome: 9397 }
const SHOTS = process.env.SHOTS

const SOURCE = { name: 'JRC Global Forest Cover 2020 (GFC2020)', version: '4', date: '2020', link: 'https://forobs.jrc.ec.europa.eu/GFC' }
const SPOT = { latitude: -7.57488, longitude: -63.04779 }
const SPOT_ANSWER = { at: '2026-11-21T12:00:00.000Z', point: SPOT, value: 'forest', source: SOURCE }
const SQUARE = [[[-63.0, -9.9], [-62.991, -9.9], [-62.991, -9.909], [-63.0, -9.909], [-63.0, -9.9]]]
const PLOT_ANSWER = {
  at: '2026-11-21T12:00:00.000Z',
  plot: { name: null, hectares: 98.6, polygons: [SQUARE] },
  gfc2020: { label: 'Evidence for this plot', value: { forest: 1, notForest: 0, notCovered: 0 }, unreachable: false, source: SOURCE },
  hansen: {
    label: 'Evidence for this plot',
    value: { years: [{ year: 2021, hectares: 0 }], notCovered: 0 },
    unreachable: false,
    source: { name: 'Hansen/UMD/Google/USGS/NASA Global Forest Change, tree cover loss year', version: 'GFC-2025-v1.13', date: '2001–2025', link: 'https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/download.html' },
  },
}
const CORNERS = '-9.900, -63.000\\n-9.900, -62.991\\n-9.909, -62.991\\n-9.909, -63.000'
const FILE = JSON.stringify({ type: 'Polygon', coordinates: SQUARE })

/** Fills the box the way typing does, so React sees it. */
const type = (text) => `(() => { const box = document.querySelector('form[data-intake] textarea'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, '${text}'); box.dispatchEvent(new Event('input', { bubbles: true })) })()`
const lookUp = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`
const boxText = `document.querySelector('form[data-intake] textarea').value`
const shot = async (page, name) => SHOTS && page.shot(path.join(SHOTS, `${name}.png`))

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        await page.onNewDocument(WATCH_ERRORS)
        const sent = []
        await page.cdp('Fetch.enable', { patterns: [{ urlPattern: '*/api/lookup*', requestStage: 'Request' }] })
        page.on((message) => {
          if (message.method !== 'Fetch.requestPaused') return
          const body = message.params.request.postData ?? ''
          sent.push(body)
          page.cdp('Fetch.fulfillRequest', {
            requestId: message.params.requestId,
            responseCode: 200,
            responseHeaders: [{ name: 'content-type', value: 'application/json' }],
            body: Buffer.from(JSON.stringify(body.includes('"geojson"') ? PLOT_ANSWER : SPOT_ANSWER)).toString('base64'),
          })
        })

        // The start page.
        await page.go(`${base}/lookup`)
        await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
        const start = JSON.parse(await page.run(`JSON.stringify({
          ways: [...document.querySelectorAll('input[name=way]')].map((r) => r.value + (r.checked ? '*' : '')),
          map: !!document.querySelector('[data-plot-map]'),
          disabled: ${lookUp}.disabled,
          help: document.querySelector('main[data-start] #lookup-input-help')?.textContent ?? '',
        })`))
        assert.deepEqual(start.ways, ['coordinates*', 'file', 'draw'], 'three ways, Coordinates chosen')
        assert.equal(start.map, false, 'the start page draws a map')
        assert.equal(start.disabled, true, '"Look up" is enabled with nothing in the box')
        assert.match(start.help, /coordinates/i)
        assert.match(start.help, /Tab/, 'the help line names the Tab shortcut')
        await shot(page, 'start-coordinates-1440')
        console.log('ok   the start page shows three ways, the box, the Tab shortcut and no map')

        // The help line is wider than the way switch and no wider than the card it captions, at
        // every desktop width (owner, 2026-11-23, plan 12, P12-1).
        const widths = `JSON.stringify({ help: document.querySelector('#lookup-input-help').getBoundingClientRect().width, ways: document.querySelector('input[name=way]').closest('label').parentElement.getBoundingClientRect().width, card: document.querySelector('main[data-start] form[data-intake]').getBoundingClientRect().width })`
        for (const width of [1024, 1366, 1920, 1440]) {
          await page.resize(width, 900)
          const { help, ways, card } = JSON.parse(await page.run(widths))
          assert.ok(help > ways && help <= card + 0.5, `at ${width} wide the help line is ${help}px, the switch ${ways}px and the card ${card}px`)
        }
        console.log('ok   the help line sits between the switch\'s width and the card\'s')

        // The title, switch and box sit near the window's middle, a little above it (owner,
        // 2026-11-23, plan 12): their centre within 12% of the window's height above the middle.
        const middle = `(() => { const top = document.querySelector('main[data-start] h1').getBoundingClientRect().top; const bottom = document.querySelector('main[data-start] form[data-intake]').getBoundingClientRect().bottom; return JSON.stringify({ centre: (top + bottom) / 2, height: innerHeight }) })()`
        for (const height of [720, 768, 900, 1080]) {
          await page.resize(1440, height)
          const { centre, height: seen } = JSON.parse(await page.run(middle))
          const above = seen / 2 - centre
          assert.ok(above >= 0 && above <= seen * 0.12, `at 1440×${height} the start page's centre is ${Math.round(above)}px above the middle`)
        }
        await page.resize(1440, 900)
        console.log('ok   the start page sits near the window\'s middle, a little above it')

        // Clicking into the box with a mouse changes nothing around it, as Odyss's box does; the
        // keyboard still rings it (owner, 2026-11-21). A real mouse press, so the browser's own
        // focus-visible rule runs as it does for a person.
        const frame = `(() => { const c = getComputedStyle(document.querySelector('main[data-start] form[data-intake]')); return JSON.stringify({ border: c.borderTopColor, outline: c.outlineStyle }) })()`
        const rest = JSON.parse(await page.run(frame))
        const [x, y] = JSON.parse(await page.run(`(() => { const r = document.querySelector('main[data-start] form[data-intake] textarea').getBoundingClientRect(); return JSON.stringify([r.x + 40, r.y + 20]) })()`))
        await page.press(x, y)
        await page.wait(`document.activeElement === document.querySelector('main[data-start] form[data-intake] textarea')`)
        assert.deepEqual(JSON.parse(await page.run(frame)), rest, 'clicking into the box changed its border or drew a ring')
        // Real keys, as ./focus-ring-browser.mjs does: Shift+Tab out and Tab back. A made-up Tab
        // aimed at the document no longer counts as the keyboard, since layout.tsx's KEYS_SCRIPT
        // reads the key's target to leave Tab in the empty box to the example (PR #47).
        await page.key('Tab', { shift: true })
        await page.key('Tab')
        await page.wait(`document.activeElement === document.querySelector('main[data-start] form[data-intake] textarea')`)
        assert.equal(JSON.parse(await page.run(frame)).outline, 'solid', 'the keyboard does not ring the box')
        assert.equal(await page.run(`getComputedStyle(document.querySelector('main[data-start] form[data-intake] > label:has(textarea)')).outlineStyle`), 'none', 'the keyboard rings the label inside the box as well (review PR40-R5)')
        await page.run(`document.activeElement.blur()`)
        console.log('ok   a mouse click into the box changes nothing around it; the keyboard rings it')

        // What code reads, and what it cannot: the second is announced before anything is sent.
        await page.run(type('The farm is at -9.9, -63.0'))
        await page.wait(`document.querySelector('[data-ai-notice]')`)
        assert.equal(await page.run(`${lookUp}.disabled`), false, '"Look up" is disabled for text it would send to the AI')
        await shot(page, 'start-unread-1440')
        await page.run(type(`${SPOT.latitude}, ${SPOT.longitude}`))
        await page.wait(CODE_READ)
        console.log('ok   a coordinate code reads enables "Look up" with no AI line; unread text says it will go to the AI')

        // Swap trades the numbers in the box, with a real press, so the change is seen on the start
        // page, which has no map; a second press puts the text back (plan 12, P12-2).
        await page.run(type('-9.9, -63.0'))
        await page.wait(CODE_READ)
        const swapAt = JSON.parse(await page.run(`(() => { const r = document.querySelector('[data-swap-order]').getBoundingClientRect(); return JSON.stringify([r.x + r.width / 2, r.y + r.height / 2]) })()`))
        await page.press(...swapAt)
        await page.wait(`${boxText} === '-63.0, -9.9'`)
        await page.press(...swapAt)
        await page.wait(`${boxText} === '-9.9, -63.0'`)
        console.log('ok   Swap trades the numbers in the box, and a second press puts them back')

        // A plot's corners: "Look up" opens the map and the result, and the text stays.
        await page.run(type(CORNERS))
        await page.wait(CODE_READ)
        await shot(page, 'start-corners-1440')
        await page.run(`${lookUp}.click()`)
        await page.wait('document.querySelector("main:not([data-start]) [data-plot-map] canvas")', { timeout: 30_000 })
        await page.wait('document.querySelector("[data-result-pane] [data-plot-answer]")', { timeout: 20_000 })
        const corners = JSON.parse(sent.at(-1)).geojson
        assert.equal(corners.type, 'Polygon')
        assert.deepEqual(corners.coordinates[0], [[-63, -9.9], [-62.991, -9.9], [-62.991, -9.909], [-63, -9.909], [-63, -9.9]], 'the corners are sent longitude first and closed')
        assert.match(await page.run(`document.querySelector('form[data-intake] textarea').value`), /^-9\.900, -63\.000\n/, 'the typed corners left the box')
        await page.wait('document.querySelector("[data-area-tag]")', { timeout: 20_000 })
        await new Promise((resolve) => setTimeout(resolve, 1500))
        await shot(page, 'opened-plot-1440')
        // The form is put away beside the result (owner, 2026-12-24); Change plot brings it back,
        // the three ways still the switch, and there is no drop-down.
        await page.run(`document.querySelector('[data-change-plot]').click()`)
        await page.wait(`document.querySelector('form[data-intake]').offsetParent`)
        assert.equal(await page.run(`[...document.querySelectorAll('input[name=way]')].filter((r) => r.closest('label').offsetParent).length`), 3, 'the switch is not shown beside a result')
        assert.equal(await page.run(`document.querySelectorAll('main select').length`), 0, 'a drop-down is on the lookup page')
        console.log('ok   "Look up" sends the corners as a closed outline, opens the map and the result, and keeps the text and the switch behind Change plot')

        // One coordinate: a spot's result and a pin, in the open workspace.
        await page.run(type(`${SPOT.latitude}, ${SPOT.longitude}`))
        await page.run(`${lookUp}.click()`)
        await page.wait('document.querySelector("[data-result-pane] [data-answer] [data-line=gfc2020]")', { timeout: 20_000 })
        await page.wait('document.querySelector("[data-spot-pin]")', { timeout: 10_000 })
        assert.deepEqual(JSON.parse(sent.at(-1)), SPOT, 'a lone coordinate is sent as a spot')
        assert.equal(await page.run(`document.querySelector('[data-result-head] h1')?.textContent`), 'Result', 'the spot result names itself in its heading (plan 12, P12-12)')
        console.log('ok   one coordinate gets a spot\'s result and a pin')

        // New lookup goes back to the start page with an empty box; Change plot is the way to keep
        // the text (owner, 2026-12-24).
        await page.run(`document.querySelector('[data-new-lookup]').click()`)
        // The map is kept, hidden, so its view survives (owner, 2026-11-21, review PR36 L5).
        await page.wait('document.querySelector("main[data-start]") && !document.querySelector("[data-plot-map]").offsetParent', { timeout: 10_000 })
        assert.equal(await page.run(`document.querySelector('textarea[name=coordinates]').value`), '', 'New lookup left the old text in the box')
        console.log('ok   New lookup goes back to the start page with an empty box')

        // A fresh page: a dropped file, then Draw on map.
        await page.go(`${base}/lookup`)
        await page.wait('document.querySelector("main[data-start]")')
        await page.run(`document.querySelector('input[name=way][value=file]').click()`)
        await page.wait('document.querySelector("form[data-intake=file] textarea[name=geojson]")')
        await page.run(`(() => { const data = new DataTransfer(); data.items.add(new File(['${FILE}'], 'plot.geojson', { type: 'application/geo+json' }))
          document.querySelector('form[data-intake]').dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true })) })()`)
        await page.wait(`document.querySelector('textarea[name=geojson]').value.length > 0 && ${CODE_READ}`)
        assert.equal(await page.run(`document.querySelector('textarea[name=geojson]').value`), FILE, 'the dropped file is not in the box')
        await shot(page, 'start-file-1440')
        console.log('ok   a dropped file fills the box and can be looked up')

        await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
        await page.wait('document.querySelector("main:not([data-start]) [data-plot-map] canvas")', { timeout: 30_000 })
        assert.equal(await page.run(`[...document.querySelectorAll('input[name=way]')].filter((r) => r.closest('label').offsetParent).length`), 3, 'the switch is not shown under Draw')
        await page.run(`document.querySelector('input[name=way][value=coordinates]').click()`)
        await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
        assert.equal(await page.run(`!!document.querySelector('[data-plot-map]')?.offsetParent`), false, 'the map stays under Coordinates with no result')
        // Back to Draw, the same map comes back, so where it was panned and zoomed to is kept (review PR36 L5).
        await page.run(`void (window.__map = document.querySelector('[data-plot-map]'))`)
        await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
        await page.wait('document.querySelector("main:not([data-start]) [data-plot-map]")?.offsetParent')
        assert.equal(await page.run(`window.__map === document.querySelector('[data-plot-map]')`), true, 'the map was made again')
        await page.run(`document.querySelector('input[name=way][value=coordinates]').click()`)
        await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
        // Each way keeps its own text: the dropped file stays in the File box.
        assert.equal(await page.run(`document.querySelector('textarea[name=coordinates]').value`), '', 'the Coordinates box took the file box\'s text')
        console.log('ok   Draw on map opens the map by itself; choosing Coordinates goes back to the start page')

        // A phone's width.
        await page.resize(390, 844)
        await page.go(`${base}/lookup`)
        await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
        const overflow = await page.run('document.documentElement.scrollWidth - innerWidth')
        assert.ok(overflow <= 0, `the start page scrolls sideways by ${overflow}px at 390 wide`)
        await shot(page, 'start-coordinates-390')
        console.log('ok   the start page fits a phone 390 wide')

        assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
      },
      { port: PORTS.chrome, width: 1440, height: 900 },
    )
  },
  { port: PORTS.server },
)
