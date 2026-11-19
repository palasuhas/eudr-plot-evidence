/**
 * PURPOSE
 *
 *   The page shell has to look right and work in both themes, on a wide screen and a phone,
 *   before anything is built on it. This opens the production build in a sealed headless Chrome
 *   and checks each case the way a person would meet it.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/shell-browser.mjs [folder for screenshots]
 *   - Light and dark, at 1440 and 400 pixels wide: no script error, no refused script, and no
 *     sideways scroll.
 *   - Choosing Dark in the theme switch survives a reload, applied before the page's own code.
 *   - The frame (plan 5, task 3): every page sits beside the rail, the current page is marked
 *     without the accent, the window does not scroll at 1440 by 900, each page shows at most one
 *     filled button at a time, the rail is reached by Tab alone, a glyph's name shows on keyboard focus
 *     without taking focus, and the note opens below its button and closes on Escape.
 *   - The theme switch (plan 6, task 2): each of its glyphs is reached by Tab, and Enter applies one.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Not in `npm test`: it needs a build and Chrome. It uses scripts/shoot.mjs, the project's
 *   sealed headless instance, torn down by process id.
 *   WATCH_ERRORS
 *     shoot.mjs's shared watcher: uncaught errors, rejected promises and script-policy refusals,
 *     so the theme script's nonce is checked too.
 *   Screenshots
 *     Only when a folder is given, and never into the repo by default.
 *
 * → ../src/app/layout.tsx, ../src/components/ThemeToggle.tsx, ../src/app/globals.css
 * → ../src/components/Rail.tsx, ../src/components/Note.tsx, ../src/components/ui.ts
 * → ./shoot.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3157, chrome: 9357 }
const SHOTS = process.argv[2]

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        await page.onNewDocument(WATCH_ERRORS)
        for (const theme of ['light', 'dark']) {
          for (const width of [1440, 400]) {
            await page.theme(theme)
            await page.resize(width, 900)
            await page.go(`${base}/`)
            const state = await page.run(`({
              errors: window.__errors,
              overflow: document.documentElement.scrollWidth - innerWidth,
              background: getComputedStyle(document.body).backgroundColor,
            })`)
            assert.deepEqual(state.errors, [], `${theme} at ${width}: script errors`)
            assert.ok(state.overflow <= 0, `${theme} at ${width}: scrolls sideways by ${state.overflow}px`)
            if (SHOTS) await page.shot(path.join(SHOTS, `shell-${theme}-${width}.png`))
            console.log(`ok   ${theme} at ${width}: no script error, no sideways scroll, page ${state.background}`)
          }
        }

        await page.theme('light')
        await page.resize(1440, 900)
        await page.go(`${base}/`)
        await page.wait('document.querySelector("button[aria-pressed=true]")')
        await page.run('document.querySelector("[data-rail] button[aria-label=Dark]").click()')
        // The theme crossfades (plan 5, task 8), so it applies a frame after the press.
        await page.wait(`document.documentElement.dataset.theme === 'dark'`, { timeout: 3000 })
        await page.onNewDocument(
          'new MutationObserver((_, o)=>{if(document.body){window.__themeBeforeBody=document.documentElement.getAttribute("data-theme")??"none";o.disconnect()}})' +
            '.observe(document,{childList:true,subtree:true})',
        )
        await page.go(`${base}/`)
        assert.equal(await page.run('window.__themeBeforeBody'), 'dark', 'the chosen theme was not applied before the body')
        assert.equal(await page.run('document.querySelector("[aria-label=Theme] button[aria-pressed=true]")?.getAttribute("aria-label")'), 'Dark')
        // The rail's switch and the phone drawer's switch read one theme (P5R-11).
        assert.deepEqual(await page.run('[...document.querySelectorAll("[aria-label=Theme] button[aria-pressed=true]")].map((b) => b.getAttribute("aria-label"))'), ['Dark', 'Dark'], 'the two theme switches disagree')
        // And at once, with no reload: a choice in the drawer's switch shows in the rail's (plan 6
        // wrap-up, H1; Odyss's switch keeps its own state, so this failed before the fix).
        await page.run('document.querySelector("[data-drawer] [aria-label=Theme] button[aria-label=Light]").click()')
        await page.wait(`document.documentElement.dataset.theme === 'light'`, { timeout: 3000 })
        await page.wait(`document.querySelector("[data-rail] [aria-label=Theme] button[aria-pressed=true]")?.getAttribute("aria-label") === "Light"`, { timeout: 3000 })
        assert.deepEqual(await page.run('window.__errors'), [], 'script errors after choosing Dark')
        console.log('ok   choosing Dark survives a reload, applied before the body was drawn, and a choice in one switch shows in the other at once')

        // --- the frame (plan 5, task 3) ------------------------------------------------------
        // Back to following the computer, so the emulated theme below is the one drawn.
        await page.run(`localStorage.removeItem('eudr:theme')`)
        await page.theme('light')
        await page.resize(1440, 900)
        for (const [address, label] of [['/', 'Look up a plot'], ['/check', 'Check a plot file'], ['/method', 'Sources and method'], ['/about', 'About']]) {
          await page.go(`${base}${address}`)
          const frame = await page.run(`({
            rail: [...document.querySelectorAll('[data-rail] a[href]')].map((a) => a.textContent.trim()),
            current: document.querySelector('[data-rail] [aria-current=page]')?.textContent.trim(),
            currentColour: getComputedStyle(document.querySelector('[data-rail] [aria-current=page]')).color,
            accent: getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim(),
            inPane: !!document.querySelector('[data-pane] main'),
            windowScrolls: document.scrollingElement.scrollHeight > innerHeight,
            filled: [...document.querySelectorAll('.bg-gradient-main')].filter((b) => b.offsetParent).length,
            errors: window.__errors,
          })`)
          assert.deepEqual(frame.errors, [], `${address}: script errors`)
          assert.deepEqual(frame.rail, ['EUDR plot evidence', 'Look up a plot', 'Check a plot file', 'Sources and method', 'About', 'Sign in', 'Privacy'], `${address}: the rail (signed out)`)
          assert.equal(frame.current, label, `${address}: the current page is not marked`)
          assert.ok(frame.inPane, `${address}: the page is not inside the pane`)
          assert.equal(frame.windowScrolls, false, `${address}: the window itself scrolls at 1440 by 900`)
          assert.ok(frame.filled <= 1, `${address}: ${frame.filled} filled buttons`)
          console.log(`ok   ${address}: in the frame, "${label}" marked in ${frame.currentColour} (accent ${frame.accent}), window still, ${frame.filled} filled button`)
        }

        await page.go(`${base}/`)
        // Tab is sent through the DevTools protocol, as a person's key press would be.
        const reached = []
        for (let i = 0; i < 6; i++) {
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
          reached.push(await page.run(`document.activeElement?.closest('[data-rail]') || document.activeElement?.getAttribute('href') === '#main' ? document.activeElement.textContent.trim() : ''`))
        }
        // The skip link first (task 20, W20-3), then the rail.
        assert.deepEqual(reached.slice(0, 5), ['Skip to the page', 'EUDR plot evidence', 'Look up a plot', 'Check a plot file', 'Sources and method'], 'the rail by Tab')
        console.log('ok   the skip link, then the rail, are reached by Tab alone, in order')

        // The theme switch (plan 6, task 2): Tab reaches each of its three glyphs, and Enter on
        // one applies it. Tab on from the rail's last page until a theme glyph holds focus.
        // Enter carries its character, as a real key press does, or the browser presses nothing.
        const key = async (name, code, vk) => {
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code, windowsVirtualKeyCode: vk, ...(name === 'Enter' ? { text: '\r' } : {}) })
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: vk })
        }
        const themes = []
        for (let i = 0; i < 8 && themes.length < 3; i++) {
          const label = await page.run(`document.activeElement?.closest('[data-rail] [aria-label=Theme]') ? document.activeElement.getAttribute('aria-label') : ''`)
          if (label && !themes.includes(label)) themes.push(label)
          if (themes.length < 3) await key('Tab', 'Tab', 9)
        }
        assert.deepEqual([...themes].sort(), ['Dark', 'Light', 'System'], 'the theme switch by Tab')
        await page.run(`document.querySelector('[data-rail] button[aria-label=Light]').focus()`)
        await key('Enter', 'Enter', 13)
        await page.wait(`document.documentElement.dataset.theme === 'light'`, { timeout: 3000 })
        console.log('ok   the theme switch is reached by Tab, and Enter on a glyph applies it')

        // Tab on to the note's button: its name shows, and focus stays on the button.
        for (let i = 0; i < 6; i++) {
          if (await page.run(`document.activeElement?.getAttribute('aria-label') === 'About this app'`)) break
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
        }
        assert.ok(await page.run(`document.activeElement?.getAttribute('aria-label') === 'About this app'`), 'Tab never reached the note button')
        await page.wait(`getComputedStyle(document.activeElement.querySelector('[aria-hidden=true]:not(svg)')).opacity === '1'`, { timeout: 2000 })
        console.log('ok   a glyph button names itself on keyboard focus, and the name takes no focus')

        await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' })
        await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
        await page.wait(`!!document.querySelector('[popover]:popover-open')`, { timeout: 2000 })
        const placed = await page.run(`(() => {
          const note = document.querySelector('[popover]:popover-open').getBoundingClientRect()
          const button = document.activeElement.getBoundingClientRect()
          return { inside: note.left >= 0 && note.right <= innerWidth && note.top >= 0 && note.bottom <= innerHeight, below: note.top >= button.bottom, above: note.bottom <= button.top }
        })()`)
        assert.ok(placed.inside, 'the note leaves the window')
        assert.ok(placed.below || placed.above, 'the note covers its button')
        await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
        await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
        await page.wait(`!document.querySelector('[popover]:popover-open')`, { timeout: 2000 })
        console.log(`ok   the note opens ${placed.below ? 'below' : 'above'} its button inside the window, and Escape closes it`)
        if (SHOTS) {
          for (const theme of ['light', 'dark']) {
            await page.theme(theme)
            for (const address of ['/', '/check', '/method']) {
              await page.go(`${base}${address}`)
              await page.shot(path.join(SHOTS, `task-3-${address === '/' ? 'home' : address.slice(1)}-${theme}-1440.png`))
            }
          }
        }
      },
      { port: PORTS.chrome },
    )
  },
  { port: PORTS.server },
)
