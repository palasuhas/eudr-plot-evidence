/**
 * PURPOSE
 *
 *   Takes pictures of the lookup as plan 11 left it and checks the layout holds at every common
 *   window size: nothing scrolls sideways, the row of actions under a result stays inside its box
 *   and on one line on a desktop with no model menu in it (owner, 2026-11-23), dark mode draws, and
 *   printing leaves the action row out.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/lookup-polish-browser.mjs [folder for pictures]
 *   - The maps are answered by fixtures; no sign-in and no AI. Motion is reduced for steady pictures.
 *   - Sizes: 1440, 1280, 1024, 768, 390, 320, 720 by 450 and 1920 wide.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Changing the window size approximates reflow; it is not a phone or the browser's own zoom.
 *   Sign-in, drawing, saving and the dividers have checks of their own. Not in `npm test`: it needs
 *   a build and Chrome.
 *
 * → ../src/components/PlotLookup.tsx, ../src/components/PlotConversation.tsx, ../src/components/LookupWorkspace.module.css
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'

const SHOTS = process.argv[2]
const PLOT = '-9.910, -63.010\n-9.910, -63.000\n-9.900, -63.000\n-9.900, -63.010'
const SIZES = [[1440, 900], [1280, 720], [1024, 768], [768, 1024], [390, 844], [320, 700], [720, 450], [1920, 1080]]
const pause = (ms) => new Promise((done) => setTimeout(done, ms))

await withServer((origin) => withChrome(async (page) => {
  const shot = async (name) => { if (SHOTS) await page.shot(path.join(SHOTS, name)) }
  await page.onNewDocument(WATCH_ERRORS)
  await fakeAnswers(page)
  await page.resize(1440, 900)
  await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await page.go(origin + '/lookup')
  await shot('start.png')
  await page.run(`(() => {
    const box = document.querySelector('textarea')
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(PLOT)})
    box.dispatchEvent(new Event('input', { bubbles: true }))
  })()`)
  await page.run(`document.querySelector('[data-look-up]').click()`)
  await page.wait(`!!document.querySelector('[data-save-plot=open]') && !!document.querySelector('[data-map-ready]')`, { timeout: 30000 })
  await page.wait(`!document.querySelector('[data-layer-panel]:popover-open')`, { timeout: 7000 })

  for (const [w, h] of SIZES) {
    await page.resize(w, h)
    await pause(500)
    assert.equal(await page.run('document.documentElement.scrollWidth <= innerWidth'), true, `no sideways scroll at ${w}`)
    const row = await page.run(`(() => {
      const row = document.querySelector('[data-result-head]') ?? document.querySelector('dialog[data-sheet] [data-pane-title]').parentElement, box = row.getBoundingClientRect()
      return [...row.querySelectorAll('button:not([data-change-plot])')].map((control) => {
        const r = control.getBoundingClientRect()
        return { middle: r.top + r.height / 2, contained: r.left >= box.left && r.right <= box.right }
      })
    })()`)
    assert.ok(row.every((control) => control.contained), `actions inside their row at ${w}`)
    assert.equal(await page.run(`document.querySelectorAll('[data-result-pane] select').length`), 0, `no model menu in the Overview at ${w}`)
    if (w >= 1024) {
      const middles = row.map((control) => control.middle)
      assert.ok(Math.max(...middles) - Math.min(...middles) < 8, `one line of actions at ${w}: ${JSON.stringify(row)}`)
    }
    await shot(`result-${w}.png`)
  }

  await page.resize(1440, 900)
  await page.theme('dark')
  await shot('result-dark.png')
  await page.theme('light')
  await page.cdp('Emulation.setEmulatedMedia', { media: 'print' })
  assert.equal(await page.run(`[...document.querySelectorAll('[data-in-plain-words] button, [role=tab]')].some((b) => b.getClientRects().length > 0)`), false, 'the result\'s buttons do not print')
  await page.cdp('Emulation.setEmulatedMedia', { media: '' })

  await page.go(origin + '/lookup')
  await page.run(`document.querySelector('[name=way][value=draw]').click()`)
  await page.wait(`!!document.querySelector('[data-map-ready]')`, { timeout: 30000 })
  await shot('drawing.png')
  await page.run(`document.querySelector('[data-rail] a[href="/settings"]').click()`)
  await page.wait(`!!document.querySelector('[data-settings]')`)
  await shot('settings.png')
  assert.deepEqual(await page.run('window.__errors'), [])
  console.log('PASS combined reflow, one action row, light/dark captures, reduced motion and print action hiding')
}, { port: 9472 }), { port: 3272 })
