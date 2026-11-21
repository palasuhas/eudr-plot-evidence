/**
 * PURPOSE
 *
 *   Most people meet a page first on a phone. This check opens the built app in a 390-pixel-wide
 *   window and uses it as a phone user would: the pages behind a menu, a result rising from the
 *   bottom, and nothing that slides sideways off the screen at any of four widths.
 *
 * SUMMARY
 *
 *   - At 390, 768, 900 and 1440 wide, no page scrolls sideways.
 *   - At 390: the rail is a drawer behind a menu button, opened by a tap, closed by Escape or by
 *     choosing a page; buttons are one step taller and none spans the width.
 *   - A spot's result opens as a sheet from the bottom edge, and closes by Escape, by its close
 *     button, by a tap above it and by its "Look up another", which is a second-choice button,
 *     never a second filled one (plan 6, task 9).
 *   - `--fixture` answers the spot lookups inside the sealed browser with a fixed answer, for a day
 *     the live forest map cannot be reached; without it the lookups are live, as before.
 *   - Saves screenshots at 390 when a folder is named.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run `npm run build` first, then `node scripts/phone-browser.mjs [--fixture] [folder]`. It reads
 *   the live forest map for the spot lookups unless `--fixture` is given.
 *   FIXTURE
 *     A LookupAnswer as lib/lookup.ts types it, made up for the layout: the sheet, not the map's
 *     reading, is what this check is about. A screenshot taken with it is named `fixture`.
 *   A real width
 *     Chrome is started 390 wide and the page is laid out at that width, with no phone
 *     emulation, because of the doubt in docs/status.md about earlier phone checks drawn at 980.
 *
 * → ./shoot.mjs, ../src/components/Rail.tsx, ../src/components/Workspace.tsx
 * → ../docs/plans/5-interface/interface-tasks.md#7-the-phone-layout
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3161, chrome: 9361 }
const SHOTS = process.argv.slice(2).find((a) => !a.startsWith('--'))
const USE_FIXTURE = process.argv.includes('--fixture')
const FIXTURE = {
  point: { latitude: -4.5, longitude: -64 },
  value: 'forest',
  source: { name: 'JRC Global Forest Cover 2020 (GFC2020)', version: '4', date: '2020', link: 'https://forobs.jrc.ec.europa.eu/GFC' },
  at: '2026-11-16T12:00:00.000Z',
}
const shot = (name) => (USE_FIXTURE ? name.replace('-light-390', '-fixture-light-390') : name)
const PAGES = ['/', '/lookup', '/check', '/countries', '/countries/GHA', '/method', '/next-steps', '/about']

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        const key = async (k, code, vk) => {
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk })
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk })
        }
        const tap = async (x, y) => {
          for (const type of ['mousePressed', 'mouseReleased']) await page.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 })
        }
        await page.onNewDocument(WATCH_ERRORS)
        await page.theme('light')
        if (USE_FIXTURE) {
          await page.cdp('Fetch.enable', { patterns: [{ urlPattern: '*/api/lookup*', requestStage: 'Request' }] })
          page.on((message) => {
            if (message.method !== 'Fetch.requestPaused') return
            page.cdp('Fetch.fulfillRequest', {
              requestId: message.params.requestId,
              responseCode: 200,
              responseHeaders: [{ name: 'content-type', value: 'application/json' }],
              body: Buffer.from(JSON.stringify(FIXTURE)).toString('base64'),
            })
          })
        }

        for (const width of [390, 768, 900, 1440]) {
          await page.resize(width, 844)
          for (const address of PAGES) {
            await page.go(`${base}${address}`)
            const over = await page.run('document.documentElement.scrollWidth - innerWidth')
            assert.ok(over <= 0, `${address} at ${width}: scrolls sideways by ${over}px`)
          }
        }
        console.log('ok   no page scrolls sideways at 390, 768, 900 or 1440')

        await page.resize(390, 844)
        await page.go(`${base}/lookup`)
        const phone = await page.run(`({
          coarse: matchMedia('(pointer: coarse)').matches,
          rail: !!document.querySelector('[data-rail]').offsetParent,
          menu: document.querySelector('[aria-label="Pages"][popovertarget]')?.getBoundingClientRect().width,
          filled: [...document.querySelectorAll('.bg-gradient-main')].find((b) => b.offsetParent).getBoundingClientRect().height,
          wide: [...document.querySelectorAll('button')].filter((b) => b.offsetParent && b.getBoundingClientRect().width > innerWidth - 48).map((b) => b.innerText),
        })`)
        assert.equal(phone.rail, false, 'the rail shows on a phone')
        assert.equal(phone.menu, 36, `the menu button is ${phone.menu} wide, not 36`)
        assert.equal(phone.filled, phone.coarse ? 44 : 36, 'primary action height for the active pointer')
        assert.deepEqual(phone.wide, [], 'a button spans the width')
        console.log('ok   at 390 the rail is folded away, the menu button is 36, the main action uses the pointer-specific height, no button spans the width')

        await page.run(`document.querySelector('[popovertarget=drawer]').click()`)
        await page.wait(`document.querySelector('[data-drawer]').matches(':popover-open')`)
        assert.ok(await page.run(`[...document.querySelectorAll('[data-drawer] a')].every((a) => a.offsetParent)`), 'the drawer links do not show')
        // The drawer slides in over 480 ms; shoot it where it comes to rest.
        await page.wait(`document.getAnimations().every((a) => a.playState !== 'running')`)
        if (SHOTS) await page.shot(path.join(SHOTS, 'task-9-drawer-light-390.png'))
        await key('Escape', 'Escape', 27)
        await page.wait(`!document.querySelector('[data-drawer]').matches(':popover-open')`)
        await page.run(`document.querySelector('[popovertarget=drawer]').click()`)
        await page.wait(`document.querySelector('[data-drawer]').matches(':popover-open')`)
        await page.run(`[...document.querySelectorAll('[data-drawer] a')].find((a) => a.innerText.includes('Check a plot file')).click()`)
        await page.wait(`location.pathname === '/check' && !document.querySelector('[data-drawer]').matches(':popover-open')`)
        if (SHOTS) await page.shot(path.join(SHOTS, 'task-9-check-light-390.png'))
        console.log('ok   the drawer opens from the menu button, closes on Escape, and closes on choosing a page')

        await page.go(`${base}/lookup`)
        // A spot is one coordinate in the Coordinates box. React takes the typing in before the
        // form is sent, so the send waits for the reading under the box.
        const ask = `(async () => {
          const box = document.querySelector('textarea[name=coordinates]')
          Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, '-4.5, -64.0'); box.dispatchEvent(new Event('input', { bubbles: true }))
          // Waits for the reading under the box, not a set time (review PR36 L10).
          while (!document.querySelector('[data-reading=read]')) await new Promise((resolve) => requestAnimationFrame(resolve))
          box.form.requestSubmit()
        })()`
        const open = `document.querySelector('dialog[data-sheet][open] [data-answer]')`
        const shut = `!document.querySelector('dialog[data-sheet]')`
        for (const how of ['Escape', 'its close button', 'a tap above it', 'Look up another']) {
          await page.run(ask)
          await page.wait(open, { timeout: 60_000 })
          // The sheet slides up over 480 ms; measure it where it comes to rest.
          await page.wait(`document.getAnimations().every((a) => a.playState !== 'running')`)
          const sheet = await page.run(`(() => { const r = document.querySelector('dialog[data-sheet]').getBoundingClientRect(); return { bottom: Math.round(r.bottom), top: Math.round(r.top), width: Math.round(r.width) } })()`)
          assert.equal(sheet.bottom, 844, `the sheet does not sit on the bottom edge (${sheet.bottom})`)
          assert.equal(sheet.width, 390, "the sheet is not the window's width")
          if (SHOTS && how === 'Escape') await page.shot(path.join(SHOTS, shot('task-9-sheet-light-390.png')))
          if (how === 'Look up another') {
            const look = await page.run(`(() => { const b = document.querySelector('dialog[data-sheet] [data-sheet-second]'); return { second: b.classList.contains('edge-gradient'), filled: b.classList.contains('bg-gradient-main'), wide: b.getBoundingClientRect().width > innerWidth - 48 } })()`)
            assert.deepEqual(look, { second: true, filled: false, wide: false }, '"Look up another" is not a second-choice button')
            await page.run(`document.querySelector('dialog[data-sheet] [data-sheet-second]').click()`)
          } else if (how === 'Escape') await key('Escape', 'Escape', 27)
          else if (how === 'its close button') await page.run(`document.querySelector('dialog[data-sheet] [aria-label="Close the result"]').click()`)
          else await tap(195, Math.max(10, sheet.top - 40))
          await page.wait(shut, { timeout: 3000 })
        }
        console.log(`ok   a result rises as a sheet on the bottom edge, and Escape, its close button, a tap above it and its second-choice "Look up another" each close it${USE_FIXTURE ? ' (answers from the fixture)' : ''}`)
        await page.resize(1440, 900)
        for (const preference of ['no-preference', 'reduce']) {
          await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: preference }] })
          await page.run(ask)
          await page.wait("document.querySelector('aside[data-result-pane] [data-answer]')")
          await page.wait("document.querySelector('aside[data-result-pane]').getAnimations().length === 0")
          await page.run(`document.querySelector('aside[data-result-pane] [aria-label="Close the result"]').click()`)
          await page.wait("!document.querySelector('aside[data-result-pane]')")
          assert.ok(await page.run("document.activeElement.matches('[data-look-up]')"), 'closing the result returns focus')
        }
        assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
        console.log('ok   no script error and no refused script')
      },
      { port: PORTS.chrome, width: 390, height: 844 },
    )
  },
  { port: PORTS.server },
)
