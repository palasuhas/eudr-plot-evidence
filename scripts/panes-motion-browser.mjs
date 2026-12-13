/**
 * PURPOSE
 *
 *   Checks, in a real browser, that what plan 10 added to the lookup moves with the app's own
 *   timings (plan 10, task 15): the chat's panel and its button rise in, Expand and Shrink slide
 *   the result's width and the sidebar's, and the satellite pictures rise in. Beside each, the same
 *   press under reduced motion moves nothing.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node --env-file=.env.local scripts/panes-motion-browser.mjs
 *   - The lookup's answer, the pictures and the summary are made up (./fixtures/plot-answer.mjs,
 *     ./dev-account.mjs). Since plan 12 the chat waits for a summary, which needs an account, so it
 *     signs in a throwaway account on the development database and deletes it at the end (plan 13,
 *     task 5).
 *   - The chat's way in, the summary's button, has no entrance of its own as the result opens, and
 *     a window resize does not slide the pane's width (review T15R-1, T15R-2).
 *   - Closing the chat is no longer checked for a button rising back: plan 12 removed the closed
 *     chat's own button, and the summary's button it returns to stays in its row (review PR68-6).
 *   - Each movement is read from the browser's own list of running animations and transitions,
 *     so it proves the movement starts, with the length the stylesheet's token gives; how it
 *     feels is for a person to judge.
 *   - Page changes and the start page's glide are ./motion-browser.mjs's.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   moving(selector)
 *     The animations and transitions running on one element, as name and length in
 *     milliseconds: a CSS animation by its keyframes' name, a transition by its property.
 *   Reduced motion is the DevTools Protocol's emulated `prefers-reduced-motion: reduce`; the
 *   stylesheet then cuts every length to 0.01 ms (globals.css).
 *
 * → ../src/components/PlotChat.module.css, ../src/components/LookupWorkspace.module.css,
 *   ../src/app/globals.css, ./motion-browser.mjs
 */
import assert from 'node:assert/strict'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'
import { requireDevelopmentDatabase, signInForChat } from './dev-account.mjs'

/* Before the server starts, as the sibling checks do: the guard also sets a stand-in sign-in secret
 * where .env.local has none, which the server must see when it starts (review PR68-8). */
requireDevelopmentDatabase()

const fill = `(() => {
  const set = (name, value) => { const box = document.querySelector('form[data-intake] [name="' + name + '"]'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
  set('coordinates', '-9.905, -63.005'); set('radius', '600') })()`
const LOOK_UP = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`
const PANE = 'aside[data-result-pane]'

/** Presses `press`, waits a frame, and lists what is moving on `selector`. */
const pressAndRead = (press, selector) => `(async () => {
  document.querySelector(${JSON.stringify(press)}).click()
  for (let i = 0; i < 60 && !document.querySelector(${JSON.stringify(selector)}); i++) await new Promise((r) => requestAnimationFrame(r))
  await new Promise((r) => requestAnimationFrame(r))
  const element = document.querySelector(${JSON.stringify(selector)})
  return element.getAnimations().map((a) => [a.animationName ?? a.transitionProperty, Math.round(a.effect.getTiming().duration * 100) / 100])
})()`

async function lookUp(page, base) {
  await page.go(`${base}/lookup`)
  await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
  await page.run(fill)
  await page.wait(`${LOOK_UP}.disabled === false`)
  await page.run(`${LOOK_UP}.click()`)
  await page.wait(`document.querySelector("${PANE} [data-plot-answer]")`, { timeout: 20_000 })
  await page.wait('document.querySelector("[data-area-tag]")', { timeout: 20_000 })
  await new Promise((resolve) => setTimeout(resolve, 800))
}

/** Every movement this check expects, with its length when motion is allowed. */
async function exercise(page, base) {
  await lookUp(page, base)
  const seen = {}
  const action = `${PANE} [data-summary-action]`
  // As the result opens, the chat's way in, the summary's button, comes with the pane's own
  // entrance, not one of its own.
  seen.footFirst = await page.run(`getComputedStyle(document.querySelector('${action}')).animationName`)
  // The chat waits for a summary (plan 12): Summarise, then Chat more opens it. Not dev-account's
  // openChat, which presses Chat more itself: here pressAndRead must press it to read the entrance.
  await page.run(`document.querySelector('${action}').click()`)
  await page.wait(`document.querySelector('${action}').textContent.trim() === 'Chat more'`, { timeout: 15_000 })
  seen.chatOpens = await page.run(pressAndRead(action, `${PANE} [data-plot-chat]`))
  await new Promise((resolve) => setTimeout(resolve, 400))
  await page.run(`document.querySelector('${PANE} button[aria-label="Close the chat"]').click()`)
  await page.wait(`!document.querySelector('${PANE} [data-plot-chat]')`)
  await new Promise((resolve) => setTimeout(resolve, 400))
  seen.paneWidens = await page.run(pressAndRead(`${PANE} [data-expand]`, PANE))
  seen.railFolds = await page.run(`document.querySelector('[data-rail]').getAnimations().map((a) => [a.transitionProperty, a.effect.getTiming().duration])`)
  await new Promise((resolve) => setTimeout(resolve, 400))
  seen.paneShrinks = await page.run(pressAndRead(`${PANE} [data-expand]`, PANE))
  await new Promise((resolve) => setTimeout(resolve, 400))
  // A window resize changes the pane's width too, but only Expand and Shrink slide it (T15R-1).
  await page.resize(1360, 900)
  await page.wait('innerWidth === 1360')
  seen.resize = await page.run(`document.querySelector('${PANE}').getAnimations().map((a) => [a.animationName ?? a.transitionProperty, a.effect.getTiming().duration])`)
  await page.resize(1440, 900)
  await page.wait('innerWidth === 1440')
  await new Promise((resolve) => setTimeout(resolve, 400))
  await page.run(`document.querySelector('${PANE} [data-show-pictures]').click()`)
  await page.wait(`!!document.querySelector('${PANE} [data-pictures]')`, { timeout: 20_000 })
  seen.picturesRise = await page.run(`document.querySelector('${PANE} [data-pictures]').getAnimations().map((a) => [a.animationName, a.effect.getTiming().duration])`)
  return seen
}

const has = (list, name, length) => list.some(([n, ms]) => n === name && Math.abs(ms - length) < 1)

let endAccount = null
try {
await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    await fakeAnswers(page)
    endAccount = await signInForChat(page, base, 'motion')

    const moving = await exercise(page, base)
    assert.equal(moving.footFirst, 'none', 'the summary button has no entrance of its own as the result opens')
    assert.ok(!moving.resize.some(([name]) => name === 'width'), `a window resize does not slide the pane: ${JSON.stringify(moving.resize)}`)
    assert.ok(has(moving.chatOpens, 'rise', 240), `the chat's panel rises in: ${JSON.stringify(moving.chatOpens)}`)
    assert.ok(has(moving.paneWidens, 'width', 240), `Expand slides the result's width: ${JSON.stringify(moving.paneWidens)}`)
    assert.ok(has(moving.railFolds, 'width', 240), `Expand slides the sidebar's width: ${JSON.stringify(moving.railFolds)}`)
    assert.ok(has(moving.paneShrinks, 'width', 240), `Shrink slides the result's width: ${JSON.stringify(moving.paneShrinks)}`)
    // The pictures arrive after a wait, so their entrance may already be running or done: what
    // matters is that it is the entrance, at its length.
    assert.ok(moving.picturesRise.length === 0 || has(moving.picturesRise, 'rise', 240), `the pictures rise in: ${JSON.stringify(moving.picturesRise)}`)
    assert.equal(await page.run(`getComputedStyle(document.querySelector('${PANE} [data-pictures]')).animationName`), 'rise', 'the pictures take the one entrance')
    console.log('ok   the chat\'s panel rises in; Expand and Shrink slide the result and the sidebar, a window resize does not; the pictures rise in; each over 240 ms')

    await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    const still = await exercise(page, base)
    const lengths = Object.entries(still).filter(([key]) => key !== 'footFirst').flatMap(([, list]) => list).map(([, ms]) => ms)
    assert.ok(lengths.every((ms) => ms <= 0.01), `under reduced motion every movement is cut to 0.01 ms: ${JSON.stringify(still)}`)
    console.log('ok   under reduced motion the same presses move nothing (every length 0.01 ms or none)')
    assert.deepEqual(await page.run('window.__errors'), [], 'no script error')
  }, { port: 9394, width: 1440, height: 900 })
}, { port: 3194 })
} finally {
  await endAccount?.()
}
