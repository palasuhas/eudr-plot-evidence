/**
 * PURPOSE
 *
 *   Photographs the lookup's result pane at the widths and themes people use, with and without
 *   the satellite pictures, so its layout faults can be listed and later shown fixed at the same
 *   width and theme (plan 10, tasks 1 and 11).
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/pane-shots-browser.mjs <folder> [prefix]
 *   - A circle is looked up and answered with a made-up plot (./fixtures/plot-answer.mjs); the
 *     pictures are made up too, so nothing live is asked.
 *   - 1280, 1440 and 1920 pixels wide, light and dark: the result as it opens, then scrolled to
 *     the satellite pictures (which expand the result, plan 10 task 10), then shrunk again. Prints what it measures beside each picture.
 *   - Not a pass or fail check: the pictures are for a person to read.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Uses scripts/shoot.mjs's sealed headless Chrome and its own production server, on its own
 *   ports. The measurements: the close button's box against the heading's, the scrolling part's
 *   scroll bar width, and each picture's drawn size.
 *
 * → ./plot-pane-browser.mjs, ../docs/plans/10-lookup-layout/lookup-layout-tasks.md
 */
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'

const PORTS = { server: 3171, chrome: 9371 }
const [SHOTS = 'shots', PREFIX = 'pane'] = process.argv.slice(2)
const SIZES = [[1280, 800], [1440, 900], [1920, 1080]]

const fill = `(() => {
  const set = (name, value) => { const box = document.querySelector('form[data-intake] [name="' + name + '"]'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
  set('coordinates', '-9.905, -63.005'); set('radius', '600') })()`
const LOOK_UP = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`
const MEASURE = `JSON.stringify((() => {
  const pane = document.querySelector('[data-result-pane]')
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round) }
  const scroller = pane?.querySelector('[data-pane-scroll]')
  return {
    pane: box(pane),
    close: box(pane?.querySelector('button[aria-label]')),
    heading: box(pane?.querySelector('h2, [data-plot-answer] p')),
    scrollbar: scroller ? scroller.offsetWidth - scroller.clientWidth : null,
    pictures: [...(pane?.querySelectorAll('[data-pictures] img') ?? [])].map((img) => [Math.round(img.getBoundingClientRect().width), Math.round(img.getBoundingClientRect().height)]),
    errors: window.__errors,
  }
})())`

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    await fakeAnswers(page)
    for (const [width, height] of SIZES) {
      for (const theme of ['light', 'dark']) {
        await page.theme(theme)
        await page.resize(width, height)
        await page.go(`${base}/lookup`)
        await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
        await page.run(fill)
        await page.wait(`${LOOK_UP}.disabled === false`)
        await page.run(`${LOOK_UP}.click()`)
        await page.wait('document.querySelector("[data-plot-answer] [data-line=hansen] table")', { timeout: 30_000 })
        // The glide into the workspace covers the page with its picture until it lands.
        await page.wait('document.querySelector("[data-area-tag]")', { timeout: 20_000 })
        await new Promise((resolve) => setTimeout(resolve, 900))
        const name = `${PREFIX}-${width}-${theme}`
        await page.shot(path.join(SHOTS, `${name}.png`))
        console.log(name, await page.run(MEASURE))
        await page.run(`[...document.querySelectorAll('[data-satellite-control] > button')].find((b) => b.offsetParent).click()`)
        await page.wait('[...document.querySelectorAll("[data-pictures] img")].length === 2 && [...document.querySelectorAll("[data-pictures] img")].every((img) => img.complete)')
        await page.run(`document.querySelector('[data-pictures]').scrollIntoView({ block: 'start' })`)
        await new Promise((resolve) => setTimeout(resolve, 400))
        await page.shot(path.join(SHOTS, `${name}-pictures.png`))
        console.log(`${name}-pictures`, await page.run(MEASURE))
        // Since task 10 the pictures expand the result; shrunk again, they must still be readable.
        if (await page.run(`document.querySelector('[data-expand][aria-pressed=true]') !== null`)) {
          await page.run(`document.querySelector('[data-expand]').click()`)
          await page.wait(`document.querySelector('[data-expand]').getAttribute('aria-pressed') === 'false'`)
          await page.run(`document.querySelector('[data-pictures]').scrollIntoView({ block: 'start' })`)
          await new Promise((resolve) => setTimeout(resolve, 400))
          await page.shot(path.join(SHOTS, `${name}-pictures-shrunk.png`))
          console.log(`${name}-pictures-shrunk`, await page.run(MEASURE))
        }
      }
    }
  }, { port: PORTS.chrome, width: 1440, height: 900, scrollbars: true })
}, { port: PORTS.server })
