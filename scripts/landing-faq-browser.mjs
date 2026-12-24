/**
 * PURPOSE
 *
 *   The landing page's questions sit beside their answers on a desktop and above them on a phone.
 *   This check presses them as a person does and fails if an answer does not show, spills out of the
 *   card, or a pressed question jumps away.
 *
 * SUMMARY
 *
 *   - Opens the production build in a sealed headless Chrome (./shoot.mjs) at desktop, laptop,
 *     tablet and phone sizes.
 *   - Presses every question by mouse, and one by keyboard. Each time, only its own answer shows.
 *   - Fails if an answer is taller than the card, overlaps the questions, or the page scrolls
 *     sideways, or if the pressed question moves under the pointer.
 *   - Takes a screenshot at each size, in light and dark.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   end
 *     At the very end of the page a shorter answer leaves less to scroll, so the browser itself moves
 *     the page down. Nothing can hold the question still there, so that one case is let through.
 *
 *   Usage: `npm run build`, then `node scripts/landing-faq-browser.mjs [shots-dir]`.
 *
 * → ./shoot.mjs, ../src/components/Faq.tsx
 */
import { withServer, withChrome } from './shoot.mjs'

const [SHOTS = 'shots'] = process.argv.slice(2)
const SIZES = [[1440, 900], [1025, 700], [820, 1180], [390, 844], [320, 640]]
const STATE = (i) => `(() => {
  const card = document.querySelector('[data-faq]').getBoundingClientRect()
  const button = document.querySelector('#faq-q${i}'), b = button.getBoundingClientRect()
  const shown = [...document.querySelectorAll('[data-faq] [role=region]')].filter((a) => a.getClientRects().length)
  const a = shown[0], r = a.getBoundingClientRect(), pane = document.querySelector('[data-pane]')
  return { shown: shown.map((s) => s.id), expanded: [...document.querySelectorAll('[data-faq] [aria-expanded=true]')].map((e) => e.id),
    x: b.left + 20, y: b.top + b.height / 2, top: b.top,
    spills: a.scrollHeight > a.clientHeight + 1 || r.bottom > card.bottom + 1 || r.right > card.right + 1,
    overlaps: r.left < b.right && r.right > b.left && r.top < b.bottom - 1 && r.bottom > b.top + 1,
    beside: r.left >= b.right, end: pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 1, sideways: pane.scrollWidth > pane.clientWidth }
})()`

let failures = 0
const check = (ok, words) => { if (!ok) { failures++; console.log(`FAILED ${words}`) } }

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.go(`${base}/`)
    for (const [width, height] of SIZES) {
      await page.resize(width, height)
      await page.go(`${base}/`)
      const count = await page.run(`document.querySelectorAll('[data-faq] h3 button').length`)
      check(count > 1, `${width}: no questions found`)
      check((await page.run(STATE(0))).shown.join() === 'faq-a0', `${width}: the first answer is not the one open at the start`)
      for (let i = count - 1; i >= 0; i--) {
        await page.run(`document.querySelector('#faq-q${i}').scrollIntoView({ block: 'center', behavior: 'instant' })`)
        const before = await page.run(STATE(i))
        await page.press(before.x, before.y)
        await new Promise((done) => setTimeout(done, 80))
        const s = await page.run(STATE(i))
        const at = `${width}, question ${i + 1}`
        check(s.shown.join() === `faq-a${i}` && s.expanded.join() === `faq-q${i}`, `${at}: shows ${s.shown}, says ${s.expanded}`)
        check(!s.spills, `${at}: the answer spills out of the card`)
        check(!s.overlaps, `${at}: the answer covers its question`)
        check(s.beside === width >= 1024, `${at}: the answer is on the wrong side`)
        check(s.end || Math.abs(s.top - before.top) <= 2, `${at}: the question moved ${Math.round(s.top - before.top)}px when pressed`)
        check(!s.sideways, `${at}: the page scrolls sideways`)
      }
      await page.run(`document.querySelector('#faq-q1').focus()`)
      await page.key('Enter')
      check((await page.run(STATE(1))).shown.join() === 'faq-a1', `${width}: Enter did not open the second answer`)
      for (const theme of ['light', 'dark']) {
        await page.theme(theme)
        await page.run(`document.activeElement.blur(); document.querySelector('#faq').scrollIntoView({ behavior: 'instant' })`)
        await new Promise((done) => setTimeout(done, 250))
        await page.shot(`${SHOTS}/landing-faq-${width}-${theme}.png`)
      }
      console.log(`${width}x${height} pressed ${count} questions`)
    }
  }, { port: 9385, limit: 90_000 })
}, { port: 3185 })
console.log(failures ? `${failures} failed` : 'all passed')
if (failures) process.exitCode = 1
