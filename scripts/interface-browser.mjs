/**
 * PURPOSE
 *
 *   The course grades how Deforest Lens is to use, and a page that scrolls sideways on a phone, or a button a
 *   keyboard cannot reach or cannot see it is on, shuts some people out. This opens every page,
 *   signed out and signed in, at three widths in both themes, and walks each with the Tab key alone.
 *
 * SUMMARY
 *
 *   - Run: npm run build, then
 *     node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/interface-browser.mjs
 *   - Every page at 400, 900 and 1440 wide, light and dark: no sideways scroll, no script error, no
 *     refused script.
 *   - On every page, Tab alone reaches every visible control (link, button, field, fold), and each
 *     one shows that it has focus.
 *   - Signed-in pages (My plots, a saved plot, Account) through a throwaway account on the database
 *     branch in .env.local, deleted at the end.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Sideways scroll
 *     From 768 wide the window does not scroll; the page's pane does. So the window and every
 *     scrolling box at least half the window wide are measured.
 *   Shows focus
 *     The focused element, or a parent within two levels for a visually hidden radio inside its
 *     label, has an outline or a box shadow that is not none. For a text box that draws no ring of
 *     its own, its label or frame within two levels counts, but only if that ring changes when the
 *     box is blurred (it is focused again straight after). A ring drawn some other way would be
 *     reported as missing: read the page before changing the check.
 *   Reaches every control
 *     Tab is pressed until focus comes back round to the first element it reached, or 200 presses. Controls inside
 *     a shut fold, a hidden strip or the map's own canvas are not counted, since nobody sees them.
 *   Radios
 *     A radio group is one Tab stop by the browser's own rule, so a group counts as reached when any
 *     of its radios is.
 *
 * → ./shoot.mjs, ./shell-browser.mjs, ./saved-plots-browser.mjs
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import pg from 'pg'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

process.env.BETTER_AUTH_SECRET ||= randomBytes(32).toString('base64')
const PORTS = { server: 3192, chrome: 9392 }
const WIDTHS = [400, 900, 1440]
const SIGNED_OUT = ['/', '/lookup', '/check', '/countries', '/countries/GHA', '/method', '/next-steps', '/about', '/privacy', '/sign-in', '/sign-up', '/plots', '/account', '/no-such-page']
const email = `interface-${randomUUID()}@example.invalid`
const password = randomBytes(18).toString('base64')
const failures = []
const check = (passed, line) => {
  if (!passed) failures.push(line)
  console.log(`${passed ? 'ok  ' : 'FAIL'} ${line}`)
}

/* How far the page is wider than its window. From 768 wide the page scrolls inside its own pane,
 * not the window, so each scrolling box at least half the window wide is measured too; a narrower
 * one, such as a table's own scroller, is meant to scroll. */
const PAGE_OVERFLOW = `Math.max(document.scrollingElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('*')]
  .filter((e) => e.clientWidth >= innerWidth / 2 && /auto|scroll/.test(getComputedStyle(e).overflowX))
  .map((e) => e.scrollWidth - e.clientWidth))`

/* Every control a person can see, as a short name each, and radio groups once. */
const VISIBLE_CONTROLS = `(() => {
  const seen = new Set()
  const scope = document.querySelector('dialog:modal') ?? document
  return [...scope.querySelectorAll('a[href], button, input, select, textarea, summary')].filter((el) => {
    if (el.disabled || el.closest('[hidden], [inert], details:not([open]) > :not(summary)')) return false
    if (el.closest('.maplibregl-canvas-container, .maplibregl-ctrl-attrib')) return false
    if (el.type === 'radio') {
      if (seen.has(el.name)) return false
      seen.add(el.name)
      const label = el.closest('label')
      return !!label && label.getClientRects().length > 0
    }
    if (el.type === 'hidden') return false
    return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'
  }).map((el) => el.type === 'radio' ? 'radio:' + el.name : el.tagName.toLowerCase() + ':' + (el.getAttribute('aria-label') || el.textContent.trim() || el.name || el.getAttribute('href') || '').slice(0, 40))
})()`

/* The focused element's name, as VISIBLE_CONTROLS names it, and whether a ring shows. */
const FOCUSED = `(() => {
  const el = document.activeElement
  if (!el || el === document.body) return null
  const ring = (n) => { const s = getComputedStyle(n); return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none' }
  const near = [el.parentElement, el.parentElement?.parentElement].filter((n) => n && ring(n))
  // Some text boxes draw no ring of their own: their label or frame does (the radius row's label,
  // the start box's form, the plot chat's composer). Such a ring counts only if it changes when the
  // box loses focus, so a card's resting shadow or an outline that is always there does not pass.
  const framed = () => {
    const look = (n) => { const s = getComputedStyle(n); return s.outlineStyle + s.outlineWidth + s.boxShadow }
    const before = near.map(look)
    el.blur()
    const after = near.map(look)
    el.focus({ preventScroll: true })
    return before.some((was, i) => was !== after[i])
  }
  const text = el.matches('textarea') || (el.matches('input') && /^(text|search|email|password|number|tel|url)$/.test(el.type))
  const shows = ring(el) || (el.type === 'radio' && near.length > 0) || (text && near.length > 0 && framed())
  const name = el.type === 'radio' ? 'radio:' + el.name : el.tagName.toLowerCase() + ':' + (el.getAttribute('aria-label') || el.textContent.trim() || el.name || el.getAttribute('href') || '').slice(0, 40)
  const back = el.hasAttribute('data-first-tab')
  if (!document.querySelector('[data-first-tab]')) el.setAttribute('data-first-tab', '')
  return { name, shows, back, inMap: !!el.closest('.maplibregl-canvas-container') }
})()`

async function tabThrough(page, address) {
  await page.run('document.activeElement?.blur(); window.scrollTo(0, 0); document.querySelector("[data-first-tab]")?.removeAttribute("data-first-tab")')
  const wanted = await page.run(VISIBLE_CONTROLS)
  const reached = new Set()
  const noRing = new Set()
  for (let press = 0; press < 200; press++) {
    await page.key('Tab')
    const focused = await page.run(FOCUSED)
    if (!focused || focused.inMap) continue
    // Round once: stop when focus is back on the same element, not on another with the same name.
    if (focused.back) break
    const key = focused.name
    reached.add(key)
    if (!focused.shows) noRing.add(key)
  }
  const missed = wanted.filter((name) => !reached.has(name))
  check(missed.length === 0, `${address}: Tab reaches all ${wanted.length} visible controls${missed.length ? `; missed ${JSON.stringify(missed)}` : ''}`)
  check(noRing.size === 0, `${address}: every control reached shows its focus${noRing.size ? `; no ring on ${JSON.stringify([...noRing])}` : ''}`)
}

/* W20-3: the first Tab stop is the skip link, and following it puts the next Tab inside the page. */
async function skipLink(page, address) {
  await page.key('Tab')
  const first = await page.run('document.activeElement?.getAttribute("href")')
  await page.key('Enter')
  await page.key('Tab')
  const inside = await page.run('!!document.activeElement?.closest("main") && !document.activeElement.closest("[data-rail]")')
  check(first === '#main' && inside, `${address}: the first Tab stop skips to the page, and the next Tab lands inside it`)
}

async function widths(page, address, errors) {
  for (const theme of ['light', 'dark']) {
    await page.theme(theme)
    for (const width of WIDTHS) {
      await page.resize(width, 900)
      await page.go(address.url)
      errors.push(...((await page.run('window.__errors')) ?? []))
      const wide = await page.run(PAGE_OVERFLOW)
      check(wide <= 0, `${address.name} ${theme} ${width}: no sideways scroll${wide > 0 ? ` (${wide} px too wide)` : ''}`)
    }
  }
  await page.theme('light')
  await page.resize(1440, 900)
  await page.go(address.url)
}

let signedUp = false
let finished = false
try {
  await withServer(async (origin) => {
    await withChrome(async (page) => {
      await page.onNewDocument(WATCH_ERRORS)
      const errors = []

      for (const path of SIGNED_OUT) {
        await widths(page, { name: `${path} signed out`, url: `${origin}${path}` }, errors)
        // First, on the fresh load: Tab starts from wherever focus last was.
        if (await page.run("!!document.querySelector('dialog:modal')")) {
          check(await page.run("!!document.activeElement?.closest('dialog:modal')"), `${path}: focus starts inside the account dialog`)
        } else {
          await skipLink(page, `${path} signed out`)
        }
        await tabThrough(page, `${path} signed out`)
      }

      // A wrong address: inside the frame, nothing lost, one button home, no red (plan 5, task 6).
      await page.go(`${origin}/no-such-page`)
      check(await page.run(`(() => {
        const m = document.querySelector('[data-not-found]')
        const controls = m ? m.querySelectorAll('a, button') : []
        return !!document.querySelector('[data-rail]') && controls.length === 1 && controls[0].getAttribute('href') === '/lookup'
          && ![...m.querySelectorAll('*')].some((e) => /\btext-error\b|\bbg-error\b/.test(e.className))
      })()`), 'a wrong address opens a page inside the frame, with one button home and no red')

      await page.go(`${origin}/sign-up`)
      await page.run(`(() => { const f = document.querySelector('[data-account-form]');
        f.email.value = ${JSON.stringify(email)}; f.password.value = ${JSON.stringify(password)};
        f.querySelector('button[type=submit]').click() })()`)
      await page.wait(`(document.querySelector("[data-rail] [data-account]")?.textContent ?? "").includes(${JSON.stringify(email)})`, { timeout: 20_000 })
      signedUp = true
      // One saved plot, so My plots and a saved plot have something to show.
      await page.go(`${origin}/lookup`)
      // A circle is one coordinate and a radius in the Coordinates box; "Look up" works once the page has read them.
      await page.run(`(() => {
        const set = (name, value) => { const box = document.querySelector('form[data-intake] [name=' + name + ']'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
        set('coordinates', '-9.9, -63.0'); set('radius', '300')
      })()`)
      await page.wait(`!document.querySelector('[data-look-up]').disabled`)
      await page.run(`document.querySelector('form[data-intake] button[type=submit]').click()`)
      await page.wait('!!document.querySelector("[data-save-plot=open]")', { timeout: 60_000 })
      await page.run('document.querySelector("[data-save-plot=open]").click()')
      await page.wait('!!document.querySelector("[data-save-dialog]:modal")')
      // The result pane, with its buttons, walked by Tab while it is open.
      await tabThrough(page, '/ with a plot result, signed in')
      await page.run(`(() => { const f = document.querySelector('[data-save-plot=form]');
        const input=f.querySelector('input[name=plot-name]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'Interface check plot');input.dispatchEvent(new Event('input',{bubbles:true})) })()`)
      await page.run('document.querySelector("[data-save-dialog] form").requestSubmit()')
      await page.wait('!!document.querySelector("[data-save-plot=saved]")', { timeout: 60_000 })
      check(await page.run('document.activeElement?.matches("[data-save-plot=saved] a")'), 'saving moves focus to the "Saved as" line that replaces the form (W20-2)')
      const link = await page.run('document.querySelector("[data-save-plot=saved] a").getAttribute("href")')

      for (const path of ['/lookup', '/plots', link, '/account']) {
        const name = `${path === link ? '/plots/<id>' : path} signed in`
        await widths(page, { name, url: `${origin}${path}` }, errors)
        // My plots keeps its table and pane in view: they scroll, the window does not (plan 6, task 10).
        if (path === '/plots' || path === link) check(await page.run('document.scrollingElement.scrollHeight <= innerHeight'), `${name}: the window stays still at 1440 by 900`)
        await tabThrough(page, name)
      }
      check(errors.length === 0, `no script error or refused script on any page${errors.length ? `: ${JSON.stringify(errors)}` : ''}`)
      finished = true
    }, { port: PORTS.chrome })
  }, { port: PORTS.server })
} finally {
  if (signedUp) {
    const auth = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })
    const gone = await auth.query('delete from auth."user" where email = $1', [email])
    console.log(`${gone.rowCount === 1 ? 'ok  ' : 'FAIL'} the throwaway account is deleted (clean-up)`)
    await auth.end()
  }
}
assert.ok(finished, 'the run did not reach the end of the signed-in pages')
assert.deepEqual(failures, [], `${failures.length} checks failed`)
