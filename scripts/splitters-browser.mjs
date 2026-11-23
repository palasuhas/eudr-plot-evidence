/**
 * PURPOSE
 *
 *   Checks, in a real browser, the three dividers a person drags to resize the lookup: the
 *   sidebar's width, the result pane's width against the map, and the result's height against the
 *   chat. Each must work by keyboard and by mouse, stay within its limits, come back after Expand
 *   or Minimise, and leave the page usable at every window size.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node --env-file=.env.local scripts/splitters-browser.mjs [folder for pictures]
 *   - The maps are answered by a fixture; the chat waits for a summary since plan 12, so a
 *     throwaway account on the development database is signed in and the summary made up in the
 *     page (./dev-account.mjs), then deleted.
 *   - Checks: Home, End and Enter on the sidebar divider; an arrow on the pane divider, kept
 *     through Expand; Home and Shift+Down on the height divider; a mouse drag; the height kept
 *     through Minimise and the chat's own minimise; a lost pointer clearing the drag; no sideways
 *     scroll and the chat's typing box in view from 320 to 1920 pixels wide; no dividers on a phone.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   A divider's size is read from its aria-valuenow. Keys go through the DevTools Input domain, so
 *   they arrive as a person's would. Not in `npm test`: it needs a build and Chrome.
 *
 * → ../src/components/Splitter.tsx, ../src/lib/pane-size.ts, ../src/components/Workspace.tsx
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { openChat, requireDevelopmentDatabase, signInForChat } from './dev-account.mjs'

/* Checked before the server starts, so it never starts against production (review PR12-S1). */
requireDevelopmentDatabase()
let endAccount
import { FIXTURE } from './fixtures/plot-answer.mjs'

const SHOTS = process.argv[2]
const PLOT = '-9.9, -63\n-9.9, -62.991\n-9.909, -62.991'
const RAIL = 'Sidebar width'
const WIDTH = 'Map and results width'
const HEIGHT = 'Results and chat height'
const separator = (label) => `[role=separator][aria-label="${label}"]`
const has = (selector) => `!!document.querySelector(${JSON.stringify(selector)})`
const press = (selector) => `document.querySelector(${JSON.stringify(selector)}).click()`
const pause = (ms) => new Promise((done) => setTimeout(done, ms))

try {
await withServer((origin) => withChrome(async (page) => {
  await page.onNewDocument(WATCH_ERRORS)
  await page.cdp('Fetch.enable', { patterns: [{ urlPattern: '*/api/lookup', requestStage: 'Request' }] })
  page.on((message) => {
    if (message.method !== 'Fetch.requestPaused') return
    void page.cdp('Fetch.fulfillRequest', {
      requestId: message.params.requestId,
      responseCode: 200,
      responseHeaders: [{ name: 'content-type', value: 'application/json' }],
      body: Buffer.from(JSON.stringify(FIXTURE)).toString('base64'),
    })
  })
  const key = async (label, name, shift = false) => {
    await page.run(`document.querySelector('${separator(label)}').focus()`)
    await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code: name, modifiers: shift ? 8 : 0 })
    await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code: name })
  }
  const value = (label) => page.run(`Number(document.querySelector('${separator(label)}').getAttribute('aria-valuenow'))`)
  const centre = (label, dx = 0, dy = 0) => page.run(`(() => {
    const r = document.querySelector('${separator(label)}').getBoundingClientRect()
    return { x: r.x + r.width / 2 + ${dx}, y: r.y + r.height / 2 + ${dy} }
  })()`)
  const shot = async (name) => { if (SHOTS) await page.shot(path.join(SHOTS, name)) }

  // The chat waits for a summary, which needs an account (plan 12).
  endAccount = await signInForChat(page, origin, 'splitters')
  await page.go(origin + '/lookup')
  await page.run(`(() => {
    const box = document.querySelector('textarea')
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(PLOT)})
    box.dispatchEvent(new Event('input', { bubbles: true }))
  })()`)
  await page.run(press('form[data-intake] [data-look-up]'))
  await page.wait(has('[data-summary-action]'), { timeout: 30000 })

  /* The sidebar: End, Home and Enter reach its limits and its usual width. */
  await page.wait(has(separator(RAIL)))
  await key(RAIL, 'End')
  assert.equal(await value(RAIL), 360)
  await key(RAIL, 'Home')
  assert.equal(await value(RAIL), 180)
  await key(RAIL, 'Enter')
  assert.equal(await value(RAIL), 208)

  /* The pane: one arrow press is 16 pixels, and the width comes back after Expand. */
  const before = await value(WIDTH)
  await key(WIDTH, 'ArrowLeft')
  assert.equal(await value(WIDTH), before + 16)
  await page.run(press('[data-expand]'))
  await page.wait(has('main[data-expanded]'))
  assert.equal(await page.run(has(separator(WIDTH))), false, 'no width divider while expanded')
  await page.run(press('[data-expand]'))
  await page.wait(`!document.querySelector('main[data-expanded]')`)
  assert.equal(await value(WIDTH), before + 16)

  /* The height divider appears with the chat; keys, then a mouse drag. */
  await openChat(page, 'aside[data-result-pane]')
  await page.wait(has(separator(HEIGHT)))
  await key(HEIGHT, 'Home')
  assert.equal(await value(HEIGHT), 180)
  await key(HEIGHT, 'ArrowDown', true)
  assert.equal(await value(HEIGHT), 244)
  await pause(700)
  await shot('before-drag.png')
  const grab = await centre(HEIGHT)
  await page.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...grab, button: 'left', clickCount: 1 })
  await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: grab.x, y: grab.y + 32, button: 'left', buttons: 1 })
  await page.wait(`Math.abs(Number(document.querySelector('${separator(HEIGHT)}').getAttribute('aria-valuenow')) - 276) < 2`)
  await page.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: grab.x, y: grab.y + 32, button: 'left', clickCount: 1 })
  assert.ok(Math.abs(await value(HEIGHT) - 276) < 2)
  assert.equal(await page.run('document.documentElement.hasAttribute("data-resizing")'), false)

  /* Minimising the result or the chat hides the divider; restoring brings the same height back. */
  await page.run(press('[data-minimise]'))
  await page.wait(`!document.querySelector('${separator(HEIGHT)}')`)
  await page.run(press('[data-minimise]'))
  await page.wait(has(separator(HEIGHT)))
  assert.ok(Math.abs(await value(HEIGHT) - 276) < 2)
  await page.run(press('[data-chat-minimise]'))
  await page.wait(`!document.querySelector('${separator(HEIGHT)}')`)
  await page.run(press('[data-chat-minimise]'))
  await page.wait(has(separator(HEIGHT)))

  /* A pointer the browser takes away still ends the drag. */
  const seam = await page.run(`(() => {
    const r = document.querySelector('${separator(WIDTH)}').getBoundingClientRect()
    return { x: r.x + 5, y: r.y + 30 }
  })()`)
  await page.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...seam, button: 'left', clickCount: 1 })
  await page.wait('document.documentElement.hasAttribute("data-resizing")')
  await page.run(`document.querySelector('${separator(WIDTH)}').releasePointerCapture(1)`)
  await page.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', ...seam, button: 'left', clickCount: 1 })
  await page.wait('!document.documentElement.hasAttribute("data-resizing")')
  await shot('resized.png')

  /* Every size: no sideways scroll; the chat's typing box in view; no dividers on a phone. */
  for (const [w, h] of [[1024, 768], [1280, 720], [1920, 1080], [768, 1024], [390, 844], [320, 700], [1440, 900]]) {
    await page.resize(w, h)
    await pause(500)
    assert.equal(await page.run('document.documentElement.scrollWidth <= innerWidth'), true, `no sideways scroll at ${w}`)
    if (w < 768) {
      assert.equal(await page.run(`[...document.querySelectorAll('[role=separator]')].filter((e) => e.getBoundingClientRect().width > 0).length`), 0, `no dividers at ${w}`)
    } else {
      assert.equal(await page.run(`(() => {
        const chat = document.querySelector('[data-plot-chat]')
        const box = chat?.querySelector('[aria-label="Question about this plot"]')
        return !!box && box.getBoundingClientRect().bottom <= chat.getBoundingClientRect().bottom
      })()`), true, `typing box in view at ${w}`)
    }
  }
  assert.ok(Math.abs(await value(HEIGHT) - 276) < 2, 'the height dragged to comes back')
  await key(HEIGHT, 'Enter')
  await key(WIDTH, 'Enter')
  await shot('reset.png')
  assert.deepEqual(await page.run('window.__errors'), [])
  console.log('PASS all splitters, keyboard bounds/reset, pointer sizing, expand/minimise restoration, responsive containment and chat typing box')
}, { port: 9469 }), { port: 3269 })
} finally {
  await endAccount?.()
}
