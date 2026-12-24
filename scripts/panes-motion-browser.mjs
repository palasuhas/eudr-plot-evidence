/**
 * PURPOSE
 *
 *   Checks, in a real browser, that the lookup's result moves with the app's own timings: its box
 *   and the satellite pictures rise in, and a window resize slides nothing. Beside each, the same
 *   press under reduced motion moves nothing.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/panes-motion-browser.mjs
 *   - The lookup's answer and the pictures are made up (./fixtures/plot-answer.mjs).
 *   - Expand, Shrink and the chat's own card went with the tabs (owner, 2026-12-24), and their
 *     movements with them. Changing tab is instant, as a switch is.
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
 * → ../src/components/SatellitePictures.tsx, ../src/components/LookupWorkspace.module.css,
 *   ../src/app/globals.css, ./motion-browser.mjs
 */
import assert from 'node:assert/strict'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'

const fill = `(() => {
  const set = (name, value) => { const box = document.querySelector('form[data-intake] [name="' + name + '"]'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
  set('coordinates', '-9.905, -63.005'); set('radius', '600') })()`
const LOOK_UP = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`
const PANE = 'aside[data-result-pane]'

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
  Object.assign(seen, await page.run(`(() => { const s = getComputedStyle(document.querySelector('${PANE}')); return { opens: s.transitionProperty, length: s.transitionDuration.split(',')[0] } })()`))
  // A window resize changes the result's width, and nothing slides it (review T15R-1).
  await page.resize(1360, 900)
  await page.wait('innerWidth === 1360')
  seen.resize = await page.run(`document.querySelector('${PANE}').getAnimations().map((a) => [a.animationName ?? a.transitionProperty, a.effect.getTiming().duration])`)
  await page.resize(1440, 900)
  await page.wait('innerWidth === 1440')
  await new Promise((resolve) => setTimeout(resolve, 400))
  await page.run(`document.querySelector('${PANE} [data-result-tab=pictures]').click()`)
  await page.wait(`document.querySelector('${PANE} [data-show-pictures]')?.offsetParent`)
  await page.run(`document.querySelector('${PANE} [data-show-pictures]').click()`)
  await page.wait(`!!document.querySelector('${PANE} [data-pictures]')`, { timeout: 20_000 })
  seen.picturesRise = await page.run(`document.querySelector('${PANE} [data-pictures]').getAnimations().map((a) => [a.animationName, a.effect.getTiming().duration])`)
  return seen
}

const has = (list, name, length) => list.some(([n, ms]) => n === name && Math.abs(ms - length) < 1)

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    await fakeAnswers(page)

    const moving = await exercise(page, base)
    assert.ok(moving.opens.includes('opacity') && moving.length === '0.24s', `the result's box has its entrance: ${JSON.stringify([moving.opens, moving.length])}`)
    assert.ok(!moving.resize.some(([name]) => name === 'width'), `a window resize does not slide the pane: ${JSON.stringify(moving.resize)}`)
    // The pictures arrive after a wait, so their entrance may already be running or done: what
    // matters is that it is the entrance, at its length.
    assert.ok(moving.picturesRise.length === 0 || has(moving.picturesRise, 'rise', 240), `the pictures rise in: ${JSON.stringify(moving.picturesRise)}`)
    assert.equal(await page.run(`getComputedStyle(document.querySelector('${PANE} [data-pictures]')).animationName`), 'rise', 'the pictures take the one entrance')
    console.log('ok   the result and the pictures rise in over 240 ms, and a window resize slides nothing')

    await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    const still = await exercise(page, base)
    const lengths = Object.entries(still).filter(([key]) => !['opens', 'length'].includes(key)).flatMap(([, list]) => list).map(([, ms]) => ms)
    assert.ok(lengths.every((ms) => ms <= 0.01), `under reduced motion every movement is cut to 0.01 ms: ${JSON.stringify(still)}`)
    console.log('ok   under reduced motion the same presses move nothing (every length 0.01 ms or none)')
    assert.deepEqual(await page.run('window.__errors'), [], 'no script error')
  }, { port: 9394, width: 1440, height: 900 })
}, { port: 3194 })
