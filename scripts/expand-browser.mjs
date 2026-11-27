/**
 * PURPOSE
 *
 *   Checks, in a real browser, the result's Expand (plan 10, task 10): the glyph beside the close
 *   button widens a plot's result to half the page and folds the sidebar; pressed again it shrinks
 *   the result and opens the sidebar, unless the person had folded it before. Satellite pictures
 *   expand it too, an open chat widens with it, and a phone has no Expand.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node --env-file=.env.local scripts/expand-browser.mjs [folder for pictures]
 *   - The lookup's answer and the pictures are made up (./fixtures/plot-answer.mjs).
 *   - At 1440 by 900: Expand, then Shrink with the sidebar coming back; the sidebar folded by hand
 *     staying folded through Expand and Shrink; the chat open while expanded; Satellite pictures
 *     expanding; closing the result giving the sidebar back; the drawing tools on one row beside an
 *     expanded result; choosing File upload, a lone coordinate's result and a refused lookup each
 *     giving the sidebar back; Expand pressed while a lookup is on its way, then refused, giving it
 *     back too. At 800, any result folding the sidebar and closing it giving it back. At 1024 the
 *     same half. At 390 no glyph.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   state
 *     The glyph's spoken name and pressed state, the pane's width against half the window, and
 *     whether the desktop sidebar is folded (`data-collapsed` on `[data-rail]`).
 *   main[data-sliding]
 *     Set while Expand or Shrink slides the pane's width (task 15); each step waits for it to go
 *     before measuring.
 *   Not in `npm test`: it needs a build and Chrome. It uses ./shoot.mjs.
 *
 * → ../src/components/Workspace.tsx, ../src/lib/sidebar-fold.ts, ../src/components/Rail.tsx
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'
import { openChat, requireDevelopmentDatabase, signInForChat } from './dev-account.mjs'

/* Checked before the server starts, so it never starts against production (review PR12-S1). */
requireDevelopmentDatabase()
let endAccount

const SHOTS = process.argv[2]
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const fill = (radius = '600') => `(() => {
  const set = (name, value) => { const box = document.querySelector('form[data-intake] [name="' + name + '"]'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
  set('coordinates', '-9.905, -63.005'); set('radius', '${radius}') })()`
const LOOK_UP = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`
const state = `(() => {
  const glyph = document.querySelector('aside[data-result-pane] [data-expand]'), pane = document.querySelector('aside[data-result-pane]')
  return { name: glyph?.getAttribute('aria-label') ?? null, pressed: glyph?.getAttribute('aria-pressed') ?? null,
    half: pane ? Math.abs(pane.getBoundingClientRect().width - innerWidth / 2) <= 40 : null,
    width: pane ? Math.round(pane.getBoundingClientRect().width) : null,
    folded: document.querySelector('[data-rail]').dataset.collapsed === 'true',
    overflow: document.documentElement.scrollWidth > innerWidth }
})()`
const press = (selector) => `document.querySelector('${selector}').click()`
const EXPAND = 'aside[data-result-pane] [data-expand]'
const expand = async (page) => {
  await page.run(press(EXPAND))
  await page.wait(`document.querySelector('${EXPAND}')?.getAttribute('aria-pressed') === 'true' && document.querySelector('[data-rail]').dataset.collapsed === 'true' && !document.querySelector('main[data-sliding]')`)
}
/** Not expanded any more, and the sidebar open again. */
const givenBack = `!document.querySelector('main[data-expanded]') && document.querySelector('[data-rail]').dataset.collapsed === 'false'`

async function lookUp(page, base) {
  await page.go(`${base}/lookup`)
  await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
  await page.run(fill())
  await page.wait(`${LOOK_UP}.disabled === false`)
  await page.run(`${LOOK_UP}.click()`)
  await page.wait('document.querySelector("aside[data-result-pane] [data-plot-answer]")', { timeout: 20_000 })
  await page.wait('document.querySelector("[data-area-tag]")', { timeout: 20_000 })
}

try {
await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    await fakeAnswers(page)
    // The chat waits for a summary, which needs an account (plan 12).
    endAccount = await signInForChat(page, base, 'expand')
    await lookUp(page, base)
    const before = await page.run(state)
    assert.deepEqual({ ...before, width: undefined }, { name: 'Expand the result', pressed: 'false', half: false, width: undefined, folded: false, overflow: false }, 'the result opens at its usual width beside an open sidebar')

    await page.run(press(EXPAND))
    await page.wait(`document.querySelector('${EXPAND}').getAttribute('aria-pressed') === 'true' && !document.querySelector('main[data-sliding]')`)
    const wide = await page.run(state)
    assert.deepEqual({ ...wide, width: undefined }, { name: 'Shrink the result', pressed: 'true', half: true, width: undefined, folded: true, overflow: false }, `Expand widens the result to half the page and folds the sidebar: ${JSON.stringify(wide)}`)
    if (SHOTS) await page.shot(path.join(SHOTS, 'expanded-1440.png'))
    console.log(`ok   Expand: the result ${before.width} → ${wide.width} pixels of 1440, the sidebar folded, the glyph says Shrink and is pressed`)

    // The chat, opened while expanded, takes the wider pane with it.
    await openChat(page, 'aside[data-result-pane]')
    await page.wait(`!!document.querySelector('aside[data-result-pane] [data-plot-chat]')`)
    assert.ok(await page.run(`document.querySelector('[data-plot-chat]').getBoundingClientRect().width > innerWidth / 2 - 80`), 'the open chat widens with the result')
    if (SHOTS) await page.shot(path.join(SHOTS, 'expanded-chat-1440.png'))
    console.log('ok   the open chat widens with the result')

    await page.run(press(EXPAND))
    await page.wait(`document.querySelector('${EXPAND}').getAttribute('aria-pressed') === 'false' && !document.querySelector('main[data-sliding]')`)
    const back = await page.run(state)
    assert.deepEqual(back, { ...before }, 'Shrink gives the result its width back and opens the sidebar')
    console.log('ok   Shrink: the result back to its width, the sidebar open again')

    // A sidebar the person folded stays folded through Expand and Shrink (P10D-5).
    await page.run(press('[data-rail] .rail-toggle'))
    await page.wait(`document.querySelector('[data-rail]').dataset.collapsed === 'true'`)
    await page.run(press(EXPAND))
    await page.wait(`document.querySelector('${EXPAND}').getAttribute('aria-pressed') === 'true' && !document.querySelector('main[data-sliding]')`)
    await page.run(press(EXPAND))
    await page.wait(`document.querySelector('${EXPAND}').getAttribute('aria-pressed') === 'false' && !document.querySelector('main[data-sliding]')`)
    assert.equal((await page.run(state)).folded, true, 'a sidebar folded by hand stays folded after Shrink')
    await page.run(press('[data-rail] .rail-toggle'))
    await page.wait(`document.querySelector('[data-rail]').dataset.collapsed === 'false'`)
    console.log('ok   a sidebar folded by hand stays folded after Expand and Shrink')

    // Satellite pictures expand the result; closing the result gives the sidebar back.
    await page.run(`[...document.querySelectorAll('aside[data-result-pane] [data-show-pictures]')][0].click()`)
    await page.wait(`document.querySelector('${EXPAND}').getAttribute('aria-pressed') === 'true' && !document.querySelector('main[data-sliding]')`)
    await page.wait(`document.querySelectorAll('aside[data-result-pane] [data-pictures] img').length === 2`, { timeout: 20_000 })
    // Wider than Expand's half: about two thirds, leaving 26rem of the window (owner, 2026-11-22).
    const pictures = await page.run(state)
    const room = await page.run(`innerWidth`)
    assert.ok(pictures.width > room * 0.6 && pictures.width < room * 0.7 && pictures.folded, `Satellite pictures widen the result to about two thirds: ${JSON.stringify(pictures)}`)
    if (SHOTS) await page.shot(path.join(SHOTS, 'expanded-pictures-1440.png'))
    console.log('ok   Satellite pictures widen the result to about two thirds of the page')
    await page.run(press('aside[data-result-pane] button[aria-label="Close the result"]'))
    await page.wait(`!document.querySelector('aside[data-result-pane]') && document.querySelector('[data-rail]').dataset.collapsed === 'false'`)
    console.log('ok   closing an expanded result gives the sidebar back')
    // Closing it leaves no slide mark behind, so a later resize does not trail (review PR-2).
    assert.equal(await page.run(`!!document.querySelector('main[data-sliding]')`), false, 'closing an expanded result left main[data-sliding]')
    console.log('ok   closing an expanded result leaves no slide mark behind')

    // Leaving the page with the result expanded and coming back: Next keeps the page and its result,
    // which comes back at its usual width beside the open sidebar (review PR-1).
    await lookUp(page, base)
    await page.run(press(EXPAND))
    await page.wait(`document.querySelector('${EXPAND}').getAttribute('aria-pressed') === 'true' && !document.querySelector('main[data-sliding]')`)
    await page.run(`[...document.querySelectorAll('[data-rail] a')].find((a) => a.getAttribute('href') === '/check').click()`)
    await page.wait(`location.pathname === '/check' && !document.documentElement.dataset.motion`)
    await page.run(`[...document.querySelectorAll('[data-rail] a')].find((a) => a.getAttribute('href') === '/lookup').click()`)
    await page.wait(`location.pathname === '/lookup' && !document.documentElement.dataset.motion && document.querySelector('aside[data-result-pane]')`, { timeout: 15_000 })
    await sleep(400)
    const returned = JSON.parse(await page.run(`JSON.stringify({ expanded: !!document.querySelector('main[data-expanded]'), folded: document.querySelector('[data-rail]').dataset.collapsed === 'true', pressed: document.querySelector('${EXPAND}')?.getAttribute('aria-pressed'), focus: document.activeElement?.closest('[data-plot-chat], [data-plot-chat-closed]') ? 'chat' : document.activeElement?.tagName })`))
    assert.deepEqual({ expanded: returned.expanded, folded: returned.folded, pressed: returned.pressed }, { expanded: false, folded: false, pressed: "false" }, `back on the page: ${JSON.stringify(returned)}`)
    assert.notEqual(returned.focus, "chat", 'coming back moved the keyboard into the chat (review PR-4)')
    console.log('ok   leaving the page with the result expanded and coming back: the result at its width, the sidebar open, the keyboard where it was')
    await page.run(press('aside[data-result-pane] button[aria-label="Close the result"]'))
    await page.wait(`!document.querySelector('aside[data-result-pane]')`)

    // Drawing beside an expanded result: the tools keep one row (review T10R-3).
    await lookUp(page, base)
    await expand(page)
    await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
    for (const width of [1440, 1024, 800]) {
      await page.resize(width, 900)
      // Since plan 11 the tools float inside the map (plan 13, task 5: this looked in the row above it).
      await page.wait(`innerWidth === ${width} && !!document.querySelector('.area-map [data-draw-toolbar] [role="toolbar"] button')?.offsetWidth && !!document.querySelector('main[data-expanded]')`)
      const tools = await page.run(`(() => {
        const buttons = [...document.querySelectorAll('.area-map [data-draw-toolbar] [role="toolbar"] button')].map(b => b.getBoundingClientRect()).filter(r => r.width)
        const strip = document.querySelector('.area-map [data-draw-toolbar]').getBoundingClientRect()
        const middles = buttons.map(r => r.top + r.height / 2)
        return { rows: Math.max(...middles) - Math.min(...middles) <= 6 ? 1 : 2, overflow: document.documentElement.scrollWidth > innerWidth,
          strip: [Math.round(strip.left), Math.round(strip.right), Math.round(strip.height)] }
      })()`)
      assert.deepEqual({ rows: tools.rows, overflow: tools.overflow }, { rows: 1, overflow: false }, `the drawing tools keep one row beside an expanded result at ${width}px: ${JSON.stringify(tools)}`)
    }
    await page.resize(1440, 900)
    console.log('ok   the drawing tools keep one row beside an expanded result at 1440, 1024 and 800')

    // Choosing File upload puts the result away and gives the sidebar back (review T10R-8).
    await page.run(`document.querySelector('input[name=way][value=file]').click()`)
    await page.wait(givenBack)
    console.log('ok   choosing File upload while expanded gives the sidebar back')

    // A lone coordinate's result, which has no Expand, opens at its usual width (review T10R-1).
    await lookUp(page, base)
    await expand(page)
    await page.run(fill(''))
    await page.wait(`${LOOK_UP}.disabled === false`)
    await page.run(`${LOOK_UP}.click()`)
    await page.wait(`!!document.querySelector('aside[data-result-pane] [data-answer]') && ${givenBack}`, { timeout: 20_000 })
    console.log('ok   a lone coordinate looked up while expanded opens at its usual width, the sidebar back')

    // A refused lookup takes the result away and gives the sidebar back (review T10R-2).
    await page.run(`document.querySelector('input[name=way][value=coordinates]').click()`)
    await lookUp(page, base)
    await expand(page)
    await page.run(`(() => {
      const original = window.fetch
      window.fetch = (url, init) => {
        if (url === '/api/lookup') { window.fetch = original; return Promise.resolve(Response.json({ error: 'Refused for the check.' }, { status: 400 })) }
        return original(url, init)
      }
    })()`)
    await page.run(fill('700'))
    await page.wait(`${LOOK_UP}.disabled === false`)
    await page.run(`${LOOK_UP}.click()`)
    await page.wait(`!document.querySelector('aside[data-result-pane]') && ${givenBack}`, { timeout: 20_000 })
    console.log('ok   a refused lookup while expanded gives the sidebar back')

    // Expand pressed while a lookup is on its way, then refused: the sidebar comes back once the
    // answer lands (review R42-1: it stayed folded, as the answer read the state from before Expand).
    await lookUp(page, base)
    await page.run(`(() => {
      const original = window.fetch
      window.fetch = (url, init) => {
        if (url === '/api/lookup') { window.fetch = original; return new Promise((done) => setTimeout(() => done(Response.json({ error: 'Refused for the check.' }, { status: 400 })), 1500)) }
        return original(url, init)
      }
    })()`)
    await page.run(fill('700'))
    await page.wait(`${LOOK_UP}.disabled === false`)
    await page.run(`${LOOK_UP}.click()`)
    await expand(page)
    await page.wait(`!document.querySelector('aside[data-result-pane]')`, { timeout: 20_000 })
    await page.wait(givenBack, { timeout: 2000 })
    console.log('ok   Expand pressed while a lookup was on its way, then refused, still gives the sidebar back')

    // A tablet: any result folds the sidebar, closing it gives it back (owner, 2026-11-23).
    await page.resize(800, 900)
    await lookUp(page, base)
    await page.wait(`document.querySelector('[data-rail]').dataset.collapsed === 'true'`)
    // Satellite pictures pressed while expanded, where two thirds is still half: the width does not
    // move, and the slide mark must not stay behind (review PR43-1); beside it, Expand's own slide ends.
    await page.run(press(EXPAND))
    await page.wait(`document.querySelector('${EXPAND}').getAttribute('aria-pressed') === 'true' && !document.querySelector('main[data-sliding]')`)
    await page.run(`[...document.querySelectorAll('aside[data-result-pane] [data-show-pictures]')][0].click()`)
    await page.wait(`document.querySelector('main[data-expanded]')?.dataset.expanded === 'wide'`)
    await page.wait(`!document.querySelector('main[data-sliding]')`, { timeout: 3000 })
    console.log('ok   at 800 Satellite pictures pressed while expanded leaves no slide mark behind')
    await page.run(`[...document.querySelectorAll('aside[data-result-pane] button')].find((b) => b.getAttribute('aria-label') === 'Close the result').click()`)
    await page.wait(`!document.querySelector('aside[data-result-pane]') && document.querySelector('[data-rail]').dataset.collapsed === 'false'`, { timeout: 5000 })
    console.log('ok   at 800 a result folds the sidebar and closing it gives the sidebar back')
    await page.resize(1440, 900)

    // A narrower desktop: the same half.
    await page.resize(1024, 800)
    await lookUp(page, base)
    await page.run(press(EXPAND))
    await page.wait(`document.querySelector('${EXPAND}').getAttribute('aria-pressed') === 'true' && !document.querySelector('main[data-sliding]')`)
    const narrower = await page.run(state)
    assert.ok(narrower.half && narrower.folded && !narrower.overflow, `Expand at 1024: ${JSON.stringify(narrower)}`)
    console.log(`ok   at 1024 the result expands to ${narrower.width} pixels, nothing wider than the window`)

    // A phone has no Expand (P10D-12).
    await page.resize(390, 844)
    await page.wait(`document.querySelector('dialog[data-sheet]')?.open`)
    assert.equal(await page.run(`document.querySelector('dialog[data-sheet] [data-expand]')`), null, 'no Expand on a phone')
    assert.deepEqual(await page.run('window.__errors'), [], 'no script error')
    console.log('ok   a phone\'s sheet has no Expand')
  }, { port: 9396, width: 1440, height: 900 })
}, { port: 3196 })
} finally {
  await endAccount?.()
}
