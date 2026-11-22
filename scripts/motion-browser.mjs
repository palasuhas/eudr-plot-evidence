/**
 * PURPOSE
 *
 *   The motion test reads the stylesheet; this one watches the built app move. It changes page
 *   and theme in a sealed headless Chrome and reads the lengths of the movements the browser is
 *   actually running, so a slide that never starts, or runs at the wrong length, fails.
 *
 * SUMMARY
 *
 *   - A page change down the rail slides the new page in from the right and up it from the left,
 *     the old page fading over 160 ms and the new arriving over 240, with the rail standing still.
 *   - The theme crossfades over 480 ms.
 *   - A note and the dialog arrive over 240 and leave over 160; the drawer and sheet travel 480.
 *   - A link inside a page, a back link, the browser's Back and Forward and the phone drawer slide
 *     too; opening the sign-in does not.
 *   - The lookup's start page glides into its workspace and back, the rest of the page fading out
 *     over 240 ms and in over 480.
 *   - A slow page, made by holding the server's answers back: the loading block shows, or the old
 *     page stays with no slide played on it and the corner ring turns until the new one lands.
 *   - With reduced motion asked for, no page transition starts and every length is 0.01 ms.
 *   - It cannot say how a movement feels: no person watched these.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run `npm run build` first, then `node scripts/motion-browser.mjs`.
 *   watch
 *     Clicks, then polls the page's running animations for the view transition's own until they
 *     appear, and reports each one's pseudo-element, length and the side it starts from.
 *
 * → ./shoot.mjs, ../src/lib/transition.ts, ../src/app/globals.css
 * → ../docs/plans/5-interface/interface-tasks.md#8-motion
 */
import assert from 'node:assert/strict'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3162, chrome: 9362 }

const watch = (click) => `(async () => {
  ${click}
  for (let i = 0; i < 100; i++) {
    const running = document.getAnimations().filter((a) => a.effect?.pseudoElement?.startsWith('::view-transition'))
    if (running.length) return {
      motion: document.documentElement.dataset.motion ?? null,
      animations: running.map((a) => ({
        on: a.effect.pseudoElement,
        length: a.effect.getTiming().duration,
        from: getComputedStyle(document.documentElement, a.effect.pseudoElement).getPropertyValue('--rise-x').trim(),
      })),
    }
    await new Promise((r) => setTimeout(r, 10))
  }
  return { motion: document.documentElement.dataset.motion ?? null, animations: [] }
})()`

const rail = (label) => `[...document.querySelectorAll('[data-rail] a')].find((a) => a.innerText.includes('${label}')).click()`
const pick = (moved, on) => moved.animations.find((a) => a.on === on)

await withServer(
  async (base) => {
    await withChrome(
      async (page) => {
        await page.onNewDocument(WATCH_ERRORS)
        await page.theme('light')
        await page.resize(1440, 900)
        await page.go(`${base}/lookup`)

        const down = await page.run(watch(rail('Check a plot file')))
        await page.wait(`location.pathname === '/check' && !document.documentElement.dataset.motion`, { timeout: 5000 })
        assert.equal(down.motion, 'forward')
        assert.equal(pick(down, '::view-transition-old(pane)')?.length, 160, 'the old page does not fade over 160')
        assert.equal(pick(down, '::view-transition-new(pane)')?.length, 240, 'the new page does not arrive over 240')
        assert.equal(pick(down, '::view-transition-new(pane)')?.from, '24px', 'down the rail is not from the right')
        // The root's group only morphs between two identical boxes; its old and new images are the
        // rail, and those must not animate.
        assert.ok(!down.animations.some((a) => /(old|new)\(root\)/.test(a.on) && a.length > 0), `the rail moved: ${JSON.stringify(down.animations)}`)
        const up = await page.run(watch(rail('Look up a plot')))
        await page.wait(`location.pathname === '/lookup' && !document.documentElement.dataset.motion`, { timeout: 5000 })
        assert.equal(up.motion, 'backward')
        assert.equal(pick(up, '::view-transition-new(pane)')?.from, '-24px', 'up the rail is not from the left')
        console.log('ok   a page change slides in from the side the person went: old page 160, new 240, rail still')

        // Every link inside the app slides, not only the rail's (owner, 2026-11-21): deeper from the
        // right, a back link from the left, and the browser's Back from the left.
        await page.go(`${base}/countries`)
        const deeper = await page.run(watch(`document.querySelector('a[href^="/countries/"]').click()`))
        await page.wait(`location.pathname.startsWith('/countries/') && !document.documentElement.dataset.motion`, { timeout: 5000 })
        assert.equal(deeper.motion, 'forward', 'a country row does not slide')
        assert.equal(pick(deeper, '::view-transition-new(pane)')?.from, '24px', 'going deeper is not from the right')
        await page.wait(`document.querySelector('main h1')`)
        const backLink = await page.run(watch(`[...document.querySelectorAll('main a')].find((a) => a.textContent.includes('Country overview')).click()`))
        await page.wait(`location.pathname === '/countries' && !document.documentElement.dataset.motion`, { timeout: 5000 })
        assert.equal(backLink.motion, 'backward', 'the back link does not slide from the left')
        assert.equal(pick(backLink, '::view-transition-new(pane)')?.from, '-24px')
        const browserBack = await page.run(watch(`history.back()`))
        await page.wait(`location.pathname.startsWith('/countries/') && !document.documentElement.dataset.motion`, { timeout: 5000 })
        assert.equal(browserBack.motion, 'backward', "the browser's Back does not slide from the left")
        const browserForward = await page.run(watch(`history.forward()`))
        await page.wait(`location.pathname === '/countries' && !document.documentElement.dataset.motion`, { timeout: 5000 })
        assert.equal(browserForward.motion, 'forward', "the browser's Forward does not slide from the right")
        // The sign-in opens over the page, which does not move.
        await page.go(`${base}/plots`)
        const dialog = await page.run(watch(`document.querySelector('main a[href^="/sign-in"]').click()`))
        await page.wait(`location.pathname === '/sign-in' && document.querySelector('dialog[open]')`, { timeout: 5000 })
        assert.deepEqual(dialog, { motion: null, animations: [] }, 'opening the sign-in slid the page')
        // The landing page's button into the app slides too.
        await page.go(`${base}/`)
        const enter = await page.run(watch(`document.querySelector('main a[href="/lookup"]').click()`))
        await page.wait(`location.pathname === '/lookup' && !document.documentElement.dataset.motion`, { timeout: 5000 })
        assert.equal(enter.motion, 'forward', 'the landing page does not slide into the app')
        console.log('ok   links inside pages, a back link and the browser\'s Back and Forward slide; the sign-in does not')

        // A slow server, made by holding its answers back. A page whose frame is prefetched shows
        // the loading block at once; one whose frame is not keeps the old page with no slide
        // played on it, the corner ring turning and the pane marked busy, until it lands.
        let hold = () => false
        page.on(async ({ method, params }) => {
          if (method !== 'Fetch.requestPaused') return
          if (hold(params.request.url)) await new Promise((r) => setTimeout(r, 3000))
          page.cdp('Fetch.continueRequest', { requestId: params.requestId }).catch(() => {})
        })
        await page.cdp('Fetch.enable', { patterns: [{ urlPattern: '*' }] })
        await page.go(`${base}/countries`)
        // The row's page frame is preloaded as it comes into view, in two requests (the route's
        // tree, then its frame); held before both land, the frame itself is slow and the corner
        // ring shows instead, which is the next step's case.
        await page.wait(`new Set(performance.getEntriesByType('resource').filter((e) => e.name.includes('/countries/AFG')).map((e) => e.name)).size >= 2`, { timeout: 5000 })
        hold = (url) => url.includes('/countries/AFG')
        await page.run(`document.querySelector('a[href^="/countries/AFG"]').click()`)
        // It holds back for its first 0.4 s, during the slide too, so a quick answer never flashes it.
        await page.wait(`document.querySelector('[data-loading-line]')`, { timeout: 2500 })
        const early = Number(await page.run(`getComputedStyle(document.querySelector('[data-loading-line]')).opacity`))
        assert.ok(early < 0.5, `the loading line showed at once (opacity ${early})`)
        await page.wait(`[...document.querySelectorAll('[data-loading]')].some((e) => e.innerText.includes('Reading the country'))`, { timeout: 2500 })
        await page.wait(`Number(getComputedStyle(document.querySelector('[data-loading-line]')).opacity) === 1`, { timeout: 2000 })
        await page.wait(`[...document.querySelectorAll('main h1')].some((h) => h.innerText === 'Afghanistan')`, { timeout: 10000 })
        hold = (url) => url.includes('/about')
        await page.go(`${base}/lookup`)
        const slow = await page.run(watch(rail('About')))
        await new Promise((r) => setTimeout(r, 1500))
        const waiting = await page.run(`({ pending: document.documentElement.hasAttribute('data-slow'), ring: getComputedStyle(document.querySelector('[data-slow-ring]')).display, busy: document.querySelector('[data-pane]').getAttribute('aria-busy'), path: location.pathname })`)
        assert.deepEqual(waiting, { pending: true, ring: 'block', busy: 'true', path: '/lookup' }, 'a slow page shows no wait')
        assert.deepEqual(slow.animations, [], 'a slide played on the old page while the new one was slow')
        await page.wait(`location.pathname === '/about' && !document.documentElement.hasAttribute('data-slow')`, { timeout: 10000 })
        assert.equal(await page.run(`getComputedStyle(document.querySelector('[data-slow-ring]')).display`), 'none', 'the ring stayed after the page landed')
        assert.equal(await page.run(`document.querySelector('[data-pane]').getAttribute('aria-busy')`), null)
        await page.cdp('Fetch.disable')
        // On a full load React leaves a waiting fallback unhydrated, so its words must be in the
        // server's HTML, not added by a timer (review HM-2).
        const html = await (await fetch(`${base}/countries/AFG`)).text()
        assert.match(html, /data-loading-line[^>]*>.*Reading the country/s, 'the loading line is not in the first HTML')
        console.log('ok   a slow page shows the loading block, or the corner ring with no slide, until it lands')

        // The lookup's start page opening into its workspace glides: the title and the way
        // switch move to their places over the screen length, the rest crossfades (owner,
        // 2026-11-21). Choosing Coordinates again glides back.
        await page.go(`${base}/lookup`)
        const way = (name) => `[...document.querySelectorAll('main fieldset label')].find((l) => l.innerText.includes('${name}')).click()`
        const open = await page.run(watch(way('Draw')))
        await page.wait(`!document.querySelector('main[data-start]') && !document.documentElement.dataset.motion`, { timeout: 5000 })
        assert.equal(open.motion, 'morph', 'choosing Draw on map does not glide')
        assert.equal(pick(open, '::view-transition-group(lookup-title)')?.length, 480, 'the title does not glide over 480')
        assert.ok(pick(open, '::view-transition-group(lookup-ways)'), 'the way switch does not glide')
        // The rest fades slower than a page change, the old over 240 and the new over the whole
        // glide (owner, 2026-11-21: 160 and 240 read as too fast).
        assert.equal(pick(open, '::view-transition-old(pane)')?.length, 240, 'the start page does not fade out over 240')
        assert.equal(pick(open, '::view-transition-new(pane)')?.length, 480, 'the workspace does not fade in over 480')
        const back = await page.run(watch(way('Coordinates')))
        await page.wait(`document.querySelector('main[data-start]') && !document.documentElement.dataset.motion`, { timeout: 5000 })
        assert.equal(back.motion, 'morph', 'going back to the start page does not glide')
        console.log('ok   the lookup start page glides into the workspace and back: title and switch over 480, the rest fading over 240 and 480')

        // Two forward navigations can overlap before either snapshot has finished.
        await page.run(`${rail('Check a plot file')}; ${rail('Country overview')}`)
        await page.wait(`location.pathname === '/countries' && !document.documentElement.dataset.motion`)
        assert.equal(await page.run("document.querySelector('main h1').textContent"), 'Country overview')

        const theme = await page.run(watch(`document.querySelector('[data-theme-corner] button[aria-label=Dark]').click()`))
        assert.equal(theme.motion, 'theme')
        assert.ok(theme.animations.length && theme.animations.every((a) => a.length === 480), `the theme does not crossfade over 480: ${JSON.stringify(theme.animations)}`)
        await page.run(`localStorage.removeItem('eudr:theme')`)
        console.log('ok   the theme crossfades over 480')

        // A note on Sources and method, since the footer's went (plan 10, task 2).
        await page.go(`${base}/method`)
        const lengths = await page.run(`(() => {
          const len = (e) => getComputedStyle(e).transitionDuration
          const note = document.querySelector('main [popover]')
          const closed = len(note)
          note.showPopover()
          const open = len(note)
          note.hidePopover()
          const drawer = document.querySelector('[data-drawer]')
          return { closed, open, drawer: len(drawer), button: len(document.querySelector('[data-rail] li a')) }
        })()`)
        assert.deepEqual(
          { closed: lengths.closed.split(',')[0], open: lengths.open.split(',')[0], drawer: lengths.drawer.split(',')[0], button: lengths.button.split(',')[0] },
          { closed: '0.16s', open: '0.24s', drawer: '0.48s', button: '0.12s' },
        )
        console.log('ok   a note arrives over 240 and leaves over 160, the drawer travels 480, a hover takes 120')
        // Back to the lookup, so the drawer's page below lies forward of it, as before.
        await page.go(`${base}/lookup`)

        // On a phone, opening the drawer runs one movement: its slide, with no fade.
        await page.resize(390, 844)
        const slide = await page.run(`(async () => {
          const drawer = document.querySelector('[data-drawer]')
          drawer.showPopover()
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
          const running = drawer.getAnimations().map((a) => [a.transitionProperty, a.effect.getTiming().duration])
          drawer.hidePopover()
          return running
        })()`)
        assert.ok(slide.some(([property, length]) => property === 'transform' && length === 480), `the drawer does not slide: ${JSON.stringify(slide)}`)
        assert.ok(!slide.some(([property]) => property === 'opacity'), `the drawer also fades: ${JSON.stringify(slide)}`)
        // A page chosen in the drawer slides like one chosen in the rail.
        await page.run(`document.querySelector('[data-drawer]').showPopover()`)
        await page.wait(`document.querySelector('[data-drawer]').matches(':popover-open')`)
        const fromDrawer = await page.run(watch(`[...document.querySelectorAll('[data-drawer] a')].find((a) => a.textContent.includes('Check a plot file')).click()`))
        await page.wait(`location.pathname === '/check' && !document.documentElement.dataset.motion`, { timeout: 5000 })
        assert.equal(fromDrawer.motion, 'forward', 'a page chosen in the drawer does not slide')
        assert.ok(!(await page.run(`document.querySelector('[data-drawer]').matches(':popover-open')`)), 'the drawer stayed open')
        await page.resize(1440, 900)
        console.log('ok   the phone drawer slides its own width over 480 with no fade')

        await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
        await page.go(`${base}/lookup`)
        const still = await page.run(watch(rail('Check a plot file')))
        await page.wait(`location.pathname === '/check'`, { timeout: 5000 })
        assert.deepEqual(still, { motion: null, animations: [] }, 'a page transition started under reduced motion')
        const cut = await page.run(`getComputedStyle(document.querySelector('[data-rail] li a')).transitionDuration`)
        assert.equal(cut.split(',')[0], '1e-05s', `reduced motion leaves a length of ${cut}`)
        // No slide, but a slow page is still seen (review HM-4).
        hold = (url) => url.includes('/about')
        await page.cdp('Fetch.enable', { patterns: [{ urlPattern: '*' }] })
        await page.go(`${base}/lookup`)
        await page.run(rail('About'))
        await new Promise((r) => setTimeout(r, 1500))
        assert.equal(await page.run(`document.documentElement.hasAttribute('data-slow')`), true, 'a slow page shows no wait under reduced motion')
        await page.wait(`location.pathname === '/about' && !document.documentElement.hasAttribute('data-slow')`, { timeout: 10000 })
        hold = () => false
        await page.cdp('Fetch.disable')
        console.log('ok   with reduced motion no page transition starts and every length is 0.01 ms; a slow page still shows its ring')
        assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
        console.log('ok   no script error and no refused script')
      },
      { port: PORTS.chrome },
    )
  },
  { port: PORTS.server },
)
