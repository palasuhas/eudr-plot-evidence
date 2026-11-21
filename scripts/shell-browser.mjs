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
 *     without taking focus, and the footer note opens beside its button and closes on Escape.
 *   - The theme switch (plan 6, task 2): each of its glyphs is reached by Tab, and Enter applies one.
 *   - Settings (review PR26-2): opens over the page at both widths, its theme choice agrees with
 *     the corner switch, Escape and Back keep the page's unfinished work, a direct link closes.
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

/** Exercise the actual hover target, including controls inside native top-layer surfaces. */
async function checkTooltip(page, selector) {
  const { x, y, name } = await page.run(`(() => {
    const button = document.querySelector(${JSON.stringify(selector)})
    const r = button.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, name: button.getAttribute("aria-label") }
  })()`)
  await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
  await page.wait(`[...document.querySelectorAll('[role=tooltip]')].some(label => {
    const r = label.getBoundingClientRect()
    return label.textContent === ${JSON.stringify(name)} && getComputedStyle(label).opacity === '1'
      && r.width > 0 && r.height > 0 && r.top >= 7 && r.bottom <= innerHeight - 7
      && r.left >= 7 && r.right <= innerWidth - 7
  })`)
}

async function checkDrawingToolbar(page, base) {
  await page.go(`${base}/lookup`)
  // The page opens as a start page with no map or drawing tools; Draw on map opens both.
  await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
  await page.wait(`document.querySelector('main:not([data-start]) [aria-label="Drawing tools"]')?.offsetParent`)
  for (const width of [320, 390, 694, 900, 1440]) {
    await page.resize(width, 844)
    const layout = await page.run(`(() => {
      const bar = document.querySelector('[aria-label="Drawing tools"]')
      const controls = [...bar.querySelectorAll('button')]
      const boxes = controls.map(b => b.getBoundingClientRect())
      return { names: controls.map(b => b.getAttribute('aria-label')),
        glyphsOnly: controls.every(b => !b.textContent.trim()),
        // The toolbar sits at its row's right end: the note ends at the strip's inner right edge
        // (owner, 2026-11-21). Measured against the strip, not the toolbar itself (review PR38-9).
        atEnds: (() => { const strip = bar.parentElement, r = strip.getBoundingClientRect()
          return Math.abs(r.right - parseFloat(getComputedStyle(strip).paddingRight) - boxes.at(-1).right) <= 6 })(),
        sameLine: boxes.every(r => r.top < boxes[0].bottom && r.bottom > boxes[0].top),
        // The switch's knobs are the way switch's size, 28 with a mouse (owner, 2026-11-21);
        // Undo, Clear and the note keep 32 below 1024. Both clear WCAG's 24.
        fits: controls.every((b, i) => { const r = boxes[i], least = b.hasAttribute('aria-pressed') ? 28 : 32
          return r.left >= 0 && r.right <= innerWidth && r.width >= least && r.height >= (innerWidth >= 1024 ? 24 : least) }) }
    })()`)
    assert.deepEqual(layout.names, ['Draw an outline', 'Pan map', 'Drop a circle', 'Move or reshape', 'Undo corner', 'Clear drawing', 'How to draw'])
    assert.ok(layout.glyphsOnly, `the drawing tools, Undo and Clear show glyphs only at ${width}px`)
    assert.ok(layout.atEnds, `the toolbar sits at its row's right end at ${width}px`)
    assert.ok(layout.sameLine && layout.fits, `drawing actions fit one row at ${width}px: ${JSON.stringify(layout)}`)
    if (width === 320) {
      await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: true })
      await page.wait(`matchMedia('(pointer: coarse)').matches`)
      for (const selector of ['.area-ways label', '[role=toolbar] button']) {
        assert.ok(await page.run(`(() => {
          const boxes = [...document.querySelectorAll('${selector}')].map(el => el.getBoundingClientRect())
          return boxes.every(box => box.width >= 44 && box.height >= 44 && box.top < boxes[0].bottom && box.right <= 320)
        })()`), `320px touch layout: ${selector}`)
      }
      await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: false })
    }
    if (width === 390) {
      const selector = '[aria-label="Drop a circle"]'
      await checkTooltip(page, selector)
      await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: true })
      await page.wait(`matchMedia('(pointer: coarse)').matches`)
      assert.ok(await page.run(`[...document.querySelectorAll('[role=toolbar] button, .area-ways label')]
        .every(el => el.offsetWidth >= 44 && el.offsetHeight >= 44)`), 'touch targets are at least 44px')
      const point = await page.run(`(() => { const r = document.querySelector('${selector}').getBoundingClientRect()
        return {x:r.left+r.width/2,y:r.top+r.height/2} })()`)
      await page.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
      await page.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await page.wait(`document.querySelector('${selector}').getAttribute('aria-pressed') === 'true'`)
      await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: false })
      await page.run(`document.querySelector('[aria-label="Move or reshape"]').focus()`)
      await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key:'Enter', code:'Enter', windowsVirtualKeyCode:13, text:'\r' })
      await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key:'Enter', code:'Enter', windowsVirtualKeyCode:13 })
      await page.wait(`document.querySelector('[aria-label="Move or reshape"]').getAttribute('aria-pressed') === 'true'`)
    }
  }
  console.log('ok   drawing toolbar at the right end of its row, glyphs only, on one row from 320 through 1440px; touch and keyboard select the named tools')
}


async function checkSidebar(page, base, key) {
  await page.resize(1440, 900)
  await page.go(`${base}/lookup`)
  // The start page has no map; Draw on map opens it.
  await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
  const canvas = 'document.querySelector("[data-plot-map] canvas")'
  await page.wait(canvas)
  const original = await page.run(`${canvas}.getBoundingClientRect().width`)
  const toggle = 'document.querySelector("[data-rail] .rail-toggle")'
  await page.run(`${toggle}.focus()`)
  await key('Enter', 'Enter', 13)
  await page.wait(`${toggle}.getAttribute("aria-expanded") === "false" && ${canvas}.getBoundingClientRect().width === ${original + 152}`)
  assert.equal(await page.run(`document.activeElement === ${toggle}`), true)
  await checkTooltip(page, '[data-rail] a[href="/check"]')
  await page.run(`document.querySelector('[data-rail] a[href="/check"]').click()`)
  await page.wait(`location.pathname === "/check" && document.querySelector('[data-rail] a[aria-current="page"][href="/check"]')`)
  assert.equal(await page.run(`document.querySelector('[data-rail]').offsetWidth`), 56)
  await page.resize(390, 844)
  await page.run(`document.querySelector('button[aria-label=Pages]').click()`)
  await page.wait(`document.querySelector('[data-drawer]:popover-open a[href="/check"]').innerText === 'Check a plot file'`)
  await key('Escape', 'Escape', 27)
  await page.resize(1440, 900)
  await page.run(`${toggle}.focus()`)
  await key('Enter', 'Enter', 13)
  await page.wait(`document.querySelector('[data-rail]').offsetWidth === 208`)
  console.log('ok   sidebar returns 152px to the map, names its icons, survives navigation and expands with the keyboard')
}

/** Leave an unfinished search behind the dialog, and verify the same input survives dismissal. */
async function checkAccountDialog(page, base, key, width) {
  await page.resize(width, width < 768 ? 740 : 900)
  await page.go(`${base}/countries`)
  await page.run(`document.querySelector('input[name=q]').value = 'Ghana'`)
  await checkTooltip(page, '[data-theme-corner] button[aria-pressed=true]')
  await checkTooltip(page, '[data-app-footer] button')
  if (width < 768) await checkTooltip(page, 'button[aria-label=Pages]')
  async function openSignIn() {
    if (width < 768) {
      await page.run(`document.querySelector('button[aria-label=Pages]').click()`)
      await page.wait(`document.querySelector('[data-drawer]:popover-open') && !document.querySelector('[data-drawer]').getAnimations().some(a => a.playState === 'running')`)
      await checkTooltip(page, '[data-drawer] button[aria-label="Close menu"]')
    }
    const nav = width < 768 ? '[data-drawer]' : '[data-rail]'
    await page.run(`(() => {
      const link = document.querySelector('${nav} a[href^="/sign-in"]')
      link.focus()
      link.click()
    })()`)
    await page.wait(`document.querySelector('dialog:modal [data-account-form="sign-in"]')`)
    assert.ok(await page.run(`document.activeElement.closest('dialog:modal') !== null`), 'focus enters the account dialog')
  }
  async function returned() {
    await page.wait(`location.pathname === '/countries' && !document.querySelector('dialog:modal')`)
    assert.equal(await page.run(`document.querySelector('input[name=q]').value`), 'Ghana', 'the unfinished search survives dismissal')
  }

  if (width >= 768) {
    const listScroll = await page.run(`(() => {
      const list = document.querySelector('[role=region][aria-label="Country results"]')
      list.scrollTop = 160
      return { moved: list.scrollTop, window: document.scrollingElement.scrollTop, pane: document.querySelector('[data-pane]').scrollTop }
    })()`)
    assert.ok(listScroll.moved > 0 && listScroll.window === 0 && listScroll.pane === 0, 'the country results scroll inside the workspace')
  }
  await openSignIn()
  assert.ok(await page.run(`(() => {
    const form = document.querySelector('dialog:modal form')
    const content = form.parentElement
    const image = document.querySelector('dialog:modal [aria-hidden=true]:not(svg)')
    const art = image.getBoundingClientRect()
    const field = form.getBoundingClientRect()
    return art.width > 0 && art.right <= field.left && art.top <= field.top && art.bottom >= field.bottom
      && content.scrollWidth <= content.clientWidth + 1
  })()`), 'the popup image is left of the form at this viewport')
  await checkTooltip(page, 'dialog:modal button[aria-label=Close]')
  for (const mode of ['sign-up', 'sign-in', 'sign-up']) {
    await page.run(`document.querySelector('dialog:modal a[href^="/${mode}"]').click()`)
    await page.wait(`document.querySelector('dialog:modal [data-account-form="${mode}"]')`)
    assert.equal(await page.run(`document.querySelectorAll('dialog:modal').length`), 1)
  }
  await key('Escape', 'Escape', 27)
  await returned()
  await openSignIn()
  // The corner outside the centered dialog is its native backdrop.
  for (const type of ['mousePressed', 'mouseReleased']) {
    await page.cdp('Input.dispatchMouseEvent', { type, x: 2, y: 2, button: 'left', clickCount: 1 })
  }
  await returned()
  await openSignIn()
  await page.run('history.back()')
  await returned()
  assert.deepEqual(await page.run('window.__errors'), [], 'opening, switching and closing the account dialog')
  await page.go(`${base}/sign-in`)
  await page.wait(`document.querySelector('dialog:modal [data-account-form="sign-in"]')`)
  await page.run(`document.querySelector('dialog:modal button[aria-label*="Close" i]').click()`)
  await page.wait(`location.pathname === '/lookup' && !document.querySelector('dialog:modal')`)
  console.log(`ok   ${width}px: sign-in preserves unfinished work through account switching, Escape, backdrop and browser Back; a direct link closes to the lookup`)
}

/** Settings (review PR26-2): opens over the page from the rail or the phone menu, its theme
 *  choice agrees with the corner switch, Escape and Back return to the unfinished page, and a
 *  direct visit closes to the lookup. Signed out; the password change is in sign-in-check.mjs. */
async function checkSettingsDialog(page, base, key, width) {
  await page.resize(width, width < 768 ? 740 : 900)
  await page.go(`${base}/countries`)
  await page.run(`document.querySelector('input[name=q]').value = 'Ghana'`)
  const dialog = 'dialog:modal[aria-label=Settings]'
  async function openSettings() {
    if (width < 768) {
      await page.run(`document.querySelector('button[aria-label=Pages]').click()`)
      await page.wait(`document.querySelector('[data-drawer]:popover-open') && !document.querySelector('[data-drawer]').getAnimations().some(a => a.playState === 'running')`)
    }
    await page.run(`document.querySelector('${width < 768 ? '[data-drawer]' : '[data-rail]'} a[href="/settings"]').click()`)
    await page.wait(`location.pathname === '/settings' && document.querySelector('${dialog} [aria-label="Display mode"]')`)
    assert.ok(await page.run(`document.activeElement.closest('${dialog}') !== null && !!document.querySelector('${dialog} h2')`), 'focus enters Settings, headed one level down')
  }
  async function returned() {
    await page.wait(`location.pathname === '/countries' && !document.querySelector('dialog:modal')`)
    assert.equal(await page.run(`document.querySelector('input[name=q]').value`), 'Ghana', 'the unfinished search survives Settings')
  }
  await openSettings()
  await page.run(`[...document.querySelectorAll('${dialog} [aria-label="Display mode"] button')].find(b => b.textContent.trim() === 'Dark').click()`)
  await page.wait(`document.documentElement.dataset.theme === 'dark'`, { timeout: 3000 })
  await page.wait(`document.querySelector('[data-theme-corner] button[aria-pressed=true]')?.getAttribute('aria-label') === 'Dark'`)
  await key('Escape', 'Escape', 27)
  await returned()
  assert.equal(await page.run(`document.documentElement.dataset.theme`), 'dark', 'the theme chosen in Settings stays after closing')
  await openSettings()
  await page.run('history.back()')
  await returned()
  await page.run(`localStorage.removeItem('eudr:theme')`)
  await page.go(`${base}/settings`)
  await page.wait(`document.querySelector('${dialog} h1')`)
  await page.run(`document.querySelector('${dialog} button[aria-label*="Close" i]').click()`)
  await page.wait(`location.pathname === '/lookup' && !document.querySelector('dialog:modal')`)
  assert.deepEqual(await page.run('window.__errors'), [], 'opening and closing Settings')
  if (width >= 1024) {
    await page.run(`document.querySelector('input[name=lookup-layout][value=wide]').click()`)
    await page.wait(`document.querySelector('.lookup-top-nav')?.offsetHeight > 0`)
    await page.run(`document.querySelector('.lookup-top-nav button').click()`)
    await page.run(`document.querySelector('[data-drawer]:popover-open a[href="/settings"]').click()`)
    await page.wait(`document.querySelector('${dialog}')`)
    assert.ok(await page.run(`document.querySelector('.lookup-top-nav')?.offsetHeight > 0 && !document.querySelector('[data-rail]').offsetWidth`),
      'opening Settings preserves the wide map behind the dialog')
    await key('Escape', 'Escape', 27)
    await page.wait(`location.pathname === '/lookup' && !document.querySelector('dialog:modal')`)
    assert.ok(await page.run(`document.querySelector('input[name=lookup-layout][value=wide]').checked`))
  }
  console.log(`ok   ${width}px: Settings opens over the page, its theme choice agrees with the corner, Escape and Back keep unfinished work; a direct link closes to the lookup`)
}

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        await page.onNewDocument(WATCH_ERRORS)
        for (const theme of ['light', 'dark']) {
          for (const width of [1440, 400]) {
            await page.theme(theme)
            await page.resize(width, 900)
            await page.go(`${base}/lookup`)
            await page.wait('document.querySelector("[data-theme-corner] [aria-pressed=true]")')
            const state = await page.run(`({
              errors: window.__errors,
              overflow: document.documentElement.scrollWidth - innerWidth,
              background: getComputedStyle(document.body).backgroundColor,
              themes: document.querySelectorAll('[data-theme-corner] [aria-label="Display mode"]').length,
              themeRect: document.querySelector('[data-theme-corner] [aria-pressed=true]').getBoundingClientRect().toJSON(),
              footer: document.querySelector('footer[data-app-footer]')?.getBoundingClientRect().toJSON(),
              privacy: document.querySelector('[data-app-footer] a[href="/privacy"]')?.innerText.trim(),
              note: !!document.querySelector('[data-app-footer] button[aria-label="About this app"]'),
              duplicatePrivacy: !!document.querySelector('[data-rail] a[href="/privacy"], [data-drawer] a[href="/privacy"]'),

            })`)
            assert.deepEqual(state.errors, [], `${theme} at ${width}: script errors`)
            assert.ok(state.overflow <= 0, `${theme} at ${width}: scrolls sideways by ${state.overflow}px`)
            assert.equal(state.themes, 1, `${width}: one theme switch`)
            assert.ok(state.themeRect.top >= 0 && state.themeRect.top <= 40 && state.themeRect.right >= width - 48 && state.themeRect.right <= width, `${width}: theme outside the top-right corner`)
            assert.ok(state.footer?.height > 0 && Math.abs(900 - state.footer.bottom) <= 2, `${width}: footer outside the viewport`)
            assert.equal(state.privacy, 'Privacy')
            assert.ok(state.note)
            assert.equal(state.duplicatePrivacy, false)
            if (SHOTS) await page.shot(path.join(SHOTS, `shell-${theme}-${width}.png`))
            console.log(`ok   ${theme} at ${width}: no script error, no sideways scroll, page ${state.background}`)
          }
        }

        await page.theme('light')
        await page.resize(1440, 900)
        await page.go(`${base}/lookup`)
        await page.wait('document.querySelector("button[aria-pressed=true]")')
        await page.run('document.querySelector("[data-theme-corner] button[aria-label=Dark]").click()')
        // The theme crossfades (plan 5, task 8), so it applies a frame after the press.
        await page.wait(`document.documentElement.dataset.theme === 'dark'`, { timeout: 3000 })
        await page.onNewDocument(
          'new MutationObserver((_, o)=>{if(document.body){window.__themeBeforeBody=document.documentElement.getAttribute("data-theme")??"none";o.disconnect()}})' +
            '.observe(document,{childList:true,subtree:true})',
        )
        await page.go(`${base}/lookup`)
        assert.equal(await page.run('window.__themeBeforeBody'), 'dark', 'the chosen theme was not applied before the body')
        assert.equal(await page.run(`document.querySelector('[data-theme-corner] [aria-label="Display mode"] button[aria-pressed=true]')?.getAttribute('aria-label')`), 'Dark')
        await page.resize(390, 844)
        await page.run('document.querySelector("[data-theme-corner] button[aria-label=Light]").click()')
        await page.wait(`document.documentElement.dataset.theme === 'light'`)
        await page.resize(1440, 900)
        assert.equal(await page.run('document.querySelector("[data-theme-corner] button[aria-pressed=true]").getAttribute("aria-label")'), 'Light')
        assert.deepEqual(await page.run('window.__errors'), [], 'script errors after switching theme')
        console.log('ok   the chosen theme survives a reload and can be changed from the corner at either width')

        // --- the frame (plan 5, task 3) ------------------------------------------------------
        // Back to following the computer, so the emulated theme below is the one drawn.
        await page.run(`localStorage.removeItem('eudr:theme')`)
        await page.theme('light')
        await page.resize(1440, 900)
        for (const [address, label] of [['/lookup', 'Look up a plot'], ['/check', 'Check a plot file'], ['/countries', 'Country overview'], ['/method', 'Sources and method'], ['/next-steps', 'Next steps'], ['/about', 'About']]) {
          await page.go(`${base}${address}`)
          const frame = await page.run(`({
            rail: [...document.querySelectorAll('[data-rail] a[href]')].map((a) => a.textContent.trim() || a.querySelector('[role=img]')?.getAttribute('aria-label')),
            current: document.querySelector('[data-rail] [aria-current=page]')?.textContent.trim(),
            currentColour: getComputedStyle(document.querySelector('[data-rail] [aria-current=page]')).color,
            accent: getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim(),
            inPane: !!document.querySelector('[data-pane] main'),
            windowScrolls: document.scrollingElement.scrollHeight > innerHeight,
            filled: [...document.querySelectorAll('.bg-gradient-main')].filter((b) => b.offsetParent).length,
            errors: window.__errors,
          })`)
          assert.deepEqual(frame.errors, [], `${address}: script errors`)
          assert.deepEqual(frame.rail, ['Deforest Lens', 'Look up a plot', 'Check a plot file', 'Country overview', 'Sources and method', 'Next steps', 'About', 'Settings', 'Sign in'], `${address}: the rail (signed out)`)
          assert.equal(frame.current, label, `${address}: the current page is not marked`)
          assert.ok(frame.inPane, `${address}: the page is not inside the pane`)
          assert.equal(frame.windowScrolls, false, `${address}: the window itself scrolls at 1440 by 900`)
          assert.ok(frame.filled <= 1, `${address}: ${frame.filled} filled buttons`)
          console.log(`ok   ${address}: in the frame, "${label}" marked in ${frame.currentColour} (accent ${frame.accent}), window still, ${frame.filled} filled button`)
        }

        await page.go(`${base}/privacy`)
        assert.equal(await page.run(`document.querySelector('[data-app-footer] a[href="/privacy"]').getAttribute('aria-current')`), 'page')
        await page.go(`${base}/lookup`)
        // Tab is sent through the DevTools protocol, as a person's key press would be.
        const reached = []
        for (let i = 0; i < 6; i++) {
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
          reached.push(await page.run(`document.activeElement?.closest('[data-rail]') || document.activeElement?.getAttribute('href') === '#main' ? (document.activeElement.textContent.trim() || document.activeElement.getAttribute('aria-label') || document.activeElement.querySelector('[role=img]')?.getAttribute('aria-label')) : ''`))
        }
        // The skip link first (task 20, W20-3), then the rail.
        assert.deepEqual(reached.slice(0, 6), ['Skip to the page', 'Deforest Lens', 'Collapse sidebar', 'Look up a plot', 'Check a plot file', 'Country overview'], 'the rail by Tab')
        console.log('ok   the skip link, then the rail, are reached by Tab alone, in order')

        // The theme switch (plan 6, task 2): Tab reaches each of its three glyphs, and Enter on
        // one applies it. Tab on from the rail's last page until a theme glyph holds focus.
        // Enter carries its character, as a real key press does, or the browser presses nothing.
        const key = async (name, code, vk) => {
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code, windowsVirtualKeyCode: vk, ...(name === 'Enter' ? { text: '\r' } : {}) })
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: vk })
        }
        const themes = []
        for (let i = 0; i < 100 && themes.length < 3; i++) {
          const label = await page.run(`document.activeElement?.closest('[data-theme-corner] [aria-label="Display mode"]') ? document.activeElement.getAttribute('aria-label') : ''`)
          if (label && !themes.includes(label)) themes.push(label)
          if (themes.length < 3) await key('Tab', 'Tab', 9)
        }
        assert.deepEqual([...themes].sort(), ['Dark', 'Light', 'System'], 'the theme switch by Tab')
        await page.run(`document.querySelector('[data-theme-corner] button[aria-label=Light]').focus()`)
        await key('Enter', 'Enter', 13)
        await page.wait(`document.documentElement.dataset.theme === 'light'`, { timeout: 3000 })
        console.log('ok   the theme switch is reached by Tab, and Enter on a glyph applies it')

        // Start at the footer link so this remains independent of the number of controls in a page.
        await page.run(`document.querySelector('[data-app-footer] a[href="/privacy"]').focus()`)
        for (let i = 0; i < 6; i++) {
          if (await page.run(`document.activeElement?.getAttribute('aria-label') === 'About this app'`)) break
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
          await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
        }
        assert.ok(await page.run(`document.activeElement?.getAttribute('aria-label') === 'About this app'`), 'Tab never reached the note button')
        await page.wait(`[...document.querySelectorAll('[role=tooltip]')].some(t => t.textContent === 'About this app' && getComputedStyle(t).opacity === '1')`, { timeout: 2000 })
        console.log('ok   a glyph button names itself on keyboard focus, and the name takes no focus')

        await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' })
        await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
        await page.wait(`!!document.querySelector('[data-app-footer] [popover=auto]:popover-open')`, { timeout: 2000 })
        const placed = await page.run(`(() => {
          const note = document.querySelector('[data-app-footer] [popover=auto]:popover-open').getBoundingClientRect()
          const button = document.activeElement.getBoundingClientRect()
          return { inside: note.left >= 0 && note.right <= innerWidth && note.top >= 0 && note.bottom <= innerHeight, below: note.top >= button.bottom, above: note.bottom <= button.top }
        })()`)
        assert.ok(placed.inside, 'the note leaves the window')
        assert.ok(placed.below || placed.above, 'the note covers its button')
        await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
        await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
        await page.wait(`!document.querySelector('[data-app-footer] [popover=auto]:popover-open')`, { timeout: 2000 })
        console.log(`ok   the note opens ${placed.below ? 'below' : 'above'} its button inside the window, and Escape closes it`)
        await checkSidebar(page, base, key)
        await checkDrawingToolbar(page, base)
        for (const width of [1440, 390]) await checkAccountDialog(page, base, key, width)
        for (const width of [1440, 390]) await checkSettingsDialog(page, base, key, width)
        await page.resize(1440, 900)
        if (SHOTS) {
          for (const theme of ['light', 'dark']) {
            await page.theme(theme)
            for (const address of ['/lookup', '/check', '/method']) {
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
