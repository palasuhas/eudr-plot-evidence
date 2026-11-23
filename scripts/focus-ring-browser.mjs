/**
 * PURPOSE
 *
 *   A focus ring shows only while the keyboard is in use, never after a mouse click (owner,
 *   2026-11-21). The owner saw the lookup's radius box ringed after a click. This clicks every
 *   control that draws its own ring with a real mouse press and finds no ring, then reaches the
 *   same control with the real Tab key and finds the ring there.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node --env-file=.env.local scripts/focus-ring-browser.mjs
 *     It signs in a throwaway account on the development database, since the chat waits for a
 *     summary (plan 12; ./dev-account.mjs).
 *   - Each control, clicked: no outer ring. A text box still takes its accent edge, as Odyss's
 *     does (owner, 2026-11-21).
 *   - The same control, reached with Shift+Tab then Tab: one ring, the app's, that nothing cuts
 *     off. MapLibre's own blue glow no longer shows beside it (owner, 2026-11-21).
 *   - Covered: the lookup's three ways, the radius box, the plot chat's box,
 *     the map's zoom and credit buttons, and Settings' display mode choice. In dark mode, as the
 *     owner's screenshot was. Plan 11 hid Settings' palette choices, so that step now checks the
 *     display mode buttons, the choice left in Settings.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Mouse and keys go through CDP's Input domain (shoot.mjs `page.press`, `page.key`), so the browser's own `:focus-visible` rule and
 *   layout.tsx's KEYS_SCRIPT both run as they do for a person; a script's `focus()` or a made-up
 *   KeyboardEvent would not show the bug. /api/lookup is answered by Fetch.fulfillRequest, as
 *   ./lookup-start-browser.mjs does. Not in `npm test`: it needs a build and Chrome.
 *
 * → ../src/app/globals.css (`data-keys`, `key-focus`), ./lookup-start-browser.mjs, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { withServer, withChrome, WATCH_ERRORS, CODE_READ } from './shoot.mjs'
import { openChat, requireDevelopmentDatabase, signInForChat } from './dev-account.mjs'

/* Checked before the server starts, so it never starts against production (review PR12-S1). */
requireDevelopmentDatabase()
let endAccount

const PORTS = { server: 3198, chrome: 9398 }

const SOURCE = { name: 'JRC Global Forest Cover 2020 (GFC2020)', version: '4', date: '2020', link: 'https://forobs.jrc.ec.europa.eu/GFC' }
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
const paste = (text) => `(() => { const box = document.querySelector('form[data-intake] textarea'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, '${text}'); box.dispatchEvent(new Event('input', { bubbles: true })) })()`

/** A real left click at the middle of the first visible element that matches. */
async function click(page, selector) {
  const [x, y, hit] = JSON.parse(await page.run(`(() => {
    const e = [...document.querySelectorAll(${JSON.stringify(selector)})].find((e) => e.getClientRects().length)
    if (!e) return JSON.stringify([0, 0, 'nothing visible matches'])
    e.scrollIntoView({ block: 'center' })
    const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y)
    return JSON.stringify([x, y, e.contains(top) || top?.contains(e) ? '' : 'it lies under ' + (top?.outerHTML.slice(0, 120) ?? 'nothing')])
  })()`))
  assert.equal(hit, '', `cannot click ${selector}: ${hit}`)
  await page.press(x, y)
}

/**
 * The ring element's outline, box shadow and edge colour, whether `focus` holds the focus, and
 * whether the nearest ancestor that clips its overflow cuts the outline off (review PR40-R3: the
 * zoom buttons' box hid all but a stripe of their ring).
 */
const look = (page, ring, focus) => page.run(`(() => {
  const e = [...document.querySelectorAll(${JSON.stringify(ring)})].find((e) => e.getClientRects().length)
  const c = getComputedStyle(e), r = e.getBoundingClientRect()
  const grow = parseFloat(c.outlineOffset) + parseFloat(c.outlineWidth)
  let cut = false
  for (let a = e.parentElement; a; a = a.parentElement) {
    if (getComputedStyle(a).overflow === 'visible') continue
    const b = a.getBoundingClientRect()
    cut = r.left - grow < b.left || r.top - grow < b.top || r.right + grow > b.right || r.bottom + grow > b.bottom
    break
  }
  return JSON.stringify({ outline: c.outlineStyle, shadow: c.boxShadow, edge: c.borderTopColor, cut, focused: document.activeElement.matches(${JSON.stringify(focus)}) })
})()`).then(JSON.parse)

/**
 * Clicks `target`, checks `focus` took the focus and `ring` drew no ring; then Shift+Tab and Tab
 * bring the focus back by keyboard, and the ring must show. `edge` says a text box's own edge
 * changes on the click (the owner's choice) rather than staying put.
 */
async function check(page, name, { target, focus, ring, edge = false }) {
  const rest = await look(page, ring, focus)
  await click(page, target)
  await page.wait(`document.activeElement.matches(${JSON.stringify(focus)})`)
  // The pointer leaves the control, so a hover colour cannot pass for the clicked edge (review PR40-R2).
  await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 })
  const clicked = await look(page, ring, focus)
  assert.equal(clicked.outline, 'none', `${name}: a mouse click drew an outline ring`)
  assert.equal(clicked.shadow, rest.shadow, `${name}: a mouse click drew a shadow ring (${clicked.shadow})`)
  if (edge) assert.notEqual(clicked.edge, rest.edge, `${name}: clicked into, the box kept its resting edge`)
  else assert.equal(clicked.edge, rest.edge, `${name}: a mouse click changed its edge`)
  await page.key('Tab', { shift: true })
  await page.key('Tab')
  const keyed = await look(page, ring, focus)
  assert.ok(keyed.focused, `${name}: Shift+Tab then Tab did not come back to it`)
  // One ring, the app's: an outline nothing cuts off, and no second glow (review PR40-R1, R3).
  assert.notEqual(keyed.outline, 'none', `${name}: the keyboard does not ring it`)
  assert.equal(keyed.shadow, rest.shadow, `${name}: the keyboard draws a glow beside the ring (${keyed.shadow})`)
  assert.equal(keyed.cut, false, `${name}: the box around it cuts its ring off`)
  await click(page, 'h1')
  console.log(`ok   ${name}: no ring after a mouse click, a ring from the keyboard`)
}

try {
await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        await page.onNewDocument(WATCH_ERRORS)
        await page.theme('dark')
        // The chat waits for a summary, which needs an account (plan 12).
        endAccount = await signInForChat(page, base, 'focus')
        await page.cdp('Fetch.enable', { patterns: [{ urlPattern: '*/api/lookup*', requestStage: 'Request' }] })
        page.on((message) => {
          if (message.method !== 'Fetch.requestPaused') return
          page.cdp('Fetch.fulfillRequest', {
            requestId: message.params.requestId,
            responseCode: 200,
            responseHeaders: [{ name: 'content-type', value: 'application/json' }],
            body: Buffer.from(JSON.stringify(PLOT_ANSWER)).toString('base64'),
          })
        })

        // A plot's result, so the workspace, the map and the chat are all on the page.
        await page.go(`${base}/lookup`)
        await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
        await page.run(paste(CORNERS))
        // Code read the corners: "Look up" is enabled, with no line saying they would go to the AI.
        await page.wait(CODE_READ)
        await page.run(`[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent).click()`)
        await page.wait('document.querySelector("main:not([data-start]) [data-plot-map] canvas")', { timeout: 30_000 })
        await page.wait('document.querySelector("[data-result-pane] [data-plot-answer]")', { timeout: 20_000 })
        await page.wait('document.querySelector(".maplibregl-ctrl-zoom-in")')
        // The glide into the workspace covers the page with its picture; a click in it reaches nothing.
        await page.wait('document.querySelector("[data-area-tag]")', { timeout: 20_000 })
        await new Promise((resolve) => setTimeout(resolve, 1500))

        await check(page, 'the radius box (the owner\'s screenshot)', { target: 'input[name=radius]', focus: 'input[name=radius]', ring: 'form.area-strip > label:has(input[name=radius])', edge: true })
        await check(page, 'the way switch', { target: 'label:has(> input[name=way][value=coordinates])', focus: 'input[name=way]', ring: 'label:has(> input[name=way][value=coordinates])' })
        // The chat waits behind its button (plan 10, task 9): opened first, so its box is there.
        await openChat(page, '[data-result-pane]')
        // Opening puts the keyboard in the box; it is let go, so its resting edge can be read.
        await page.wait(`document.activeElement === document.querySelector('input[aria-label="Question about this plot"]')`)
        await page.run('document.activeElement.blur()')
        await check(page, 'the plot chat\'s box', { target: 'input[aria-label="Question about this plot"]', focus: 'input[aria-label="Question about this plot"]', ring: 'div:has(> input[aria-label="Question about this plot"])', edge: true })
        await check(page, 'the map\'s zoom button', { target: '.maplibregl-ctrl-zoom-in', focus: '.maplibregl-ctrl-zoom-in', ring: '.maplibregl-ctrl-zoom-in' })
        await check(page, 'the map\'s credit button', { target: '.maplibregl-ctrl-attrib-button', focus: '.maplibregl-ctrl-attrib-button', ring: '.maplibregl-ctrl-attrib-button' })

        await page.go(`${base}/settings`)
        // Settings' own card is a modal dialog; the layout's corner display switch (ThemeToggle) has
        // the same name and lies inert under it, so the choice is looked for inside the open card.
        const MODE = 'dialog[open] [aria-label="Display mode"] button[aria-pressed=true]'
        await page.wait(`document.querySelector('${MODE}')`)
        await check(page, 'Settings\' display mode choice', { target: MODE, focus: MODE, ring: MODE })

        assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
      },
      { port: PORTS.chrome, width: 1440, height: 900 },
    )
  },
  { port: PORTS.server },
)
} finally {
  await endAccount?.()
}
