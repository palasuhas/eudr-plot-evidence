/**
 * PURPOSE
 *
 *   Checks, in a real browser, the divider a person drags to resize the sidebar. It must work by
 *   keyboard and by mouse, stay within its limits and leave the page usable at every window size.
 *   It is the only one: the result's own dividers went with the tabs (owner, 2026-12-24).
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/splitters-browser.mjs [folder for pictures]
 *   - The maps are answered by a fixture.
 *   - Checks: Home, End and Enter; a mouse drag; a lost pointer clearing the drag; no sideways
 *     scroll and the chat's typing box in view from 320 to 1920 pixels wide; no divider on a phone.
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

import { FIXTURE } from './fixtures/plot-answer.mjs'

const SHOTS = process.argv[2]
const PLOT = '-9.9, -63\n-9.9, -62.991\n-9.909, -62.991'
const RAIL = 'Sidebar width'
const separator = (label) => `[role=separator][aria-label="${label}"]`
const has = (selector) => `!!document.querySelector(${JSON.stringify(selector)})`
const press = (selector) => `document.querySelector(${JSON.stringify(selector)}).click()`
const pause = (ms) => new Promise((done) => setTimeout(done, ms))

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

  /* A mouse drag, with Ask open beside it. */
  await page.run(press('[data-result-tab=ask]'))
  await page.wait(has('[data-plot-chat]'))
  assert.equal(await page.run(`document.querySelectorAll('[role=separator]').length`), 1, 'the result has no divider of its own')
  await pause(700)
  await shot('before-drag.png')
  const grab = await centre(RAIL)
  await page.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...grab, button: 'left', clickCount: 1 })
  await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: grab.x + 32, y: grab.y, button: 'left', buttons: 1 })
  await page.wait(`Math.abs(Number(document.querySelector('${separator(RAIL)}').getAttribute('aria-valuenow')) - 240) < 2`)
  await page.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: grab.x + 32, y: grab.y, button: 'left', clickCount: 1 })
  assert.equal(await page.run('document.documentElement.hasAttribute("data-resizing")'), false)

  /* A pointer the browser takes away still ends the drag. */
  const seam = await page.run(`(() => {
    const r = document.querySelector('${separator(RAIL)}').getBoundingClientRect()
    return { x: r.x + 5, y: r.y + 30 }
  })()`)
  await page.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...seam, button: 'left', clickCount: 1 })
  await page.wait('document.documentElement.hasAttribute("data-resizing")')
  await page.run(`document.querySelector('${separator(RAIL)}').releasePointerCapture(1)`)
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
  await shot('reset.png')
  assert.deepEqual(await page.run('window.__errors'), [])
  console.log('PASS the sidebar divider, keyboard bounds and reset, pointer sizing, responsive containment and chat typing box')
}, { port: 9469 }), { port: 3269 })
