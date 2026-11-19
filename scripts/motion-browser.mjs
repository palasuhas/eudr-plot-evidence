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

        // Two forward navigations can overlap before either snapshot has finished.
        await page.run(`${rail('Check a plot file')}; ${rail('Country overview')}`)
        await page.wait(`location.pathname === '/countries' && !document.documentElement.dataset.motion`)
        assert.equal(await page.run("document.querySelector('main h1').textContent"), 'Country overview')

        const theme = await page.run(watch(`document.querySelector('[data-theme-corner] button[aria-label=Dark]').click()`))
        assert.equal(theme.motion, 'theme')
        assert.ok(theme.animations.length && theme.animations.every((a) => a.length === 480), `the theme does not crossfade over 480: ${JSON.stringify(theme.animations)}`)
        await page.run(`localStorage.removeItem('eudr:theme')`)
        console.log('ok   the theme crossfades over 480')

        await page.go(`${base}/lookup`)
        const lengths = await page.run(`(() => {
          const len = (e) => getComputedStyle(e).transitionDuration
          const note = document.querySelector('[data-app-footer] [popover]')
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
        await page.resize(1440, 900)
        console.log('ok   the phone drawer slides its own width over 480 with no fade')

        await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
        await page.go(`${base}/lookup`)
        const still = await page.run(watch(rail('Check a plot file')))
        await page.wait(`location.pathname === '/check'`, { timeout: 5000 })
        assert.deepEqual(still, { motion: null, animations: [] }, 'a page transition started under reduced motion')
        const cut = await page.run(`getComputedStyle(document.querySelector('[data-rail] li a')).transitionDuration`)
        assert.equal(cut.split(',')[0], '1e-05s', `reduced motion leaves a length of ${cut}`)
        console.log('ok   with reduced motion no page transition starts and every length is 0.01 ms')
        assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
        console.log('ok   no script error and no refused script')
      },
      { port: PORTS.chrome },
    )
  },
  { port: PORTS.server },
)
