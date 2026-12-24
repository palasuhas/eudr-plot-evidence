/**
 * PURPOSE
 *
 *   Ways a person could lose something on the results page. The review of PR #88 found four:
 *   Print and Save gone after the window narrows, New lookup pushed off the screen by a long saved
 *   name, an old result opening after New lookup, and no form left after a refused lookup. The
 *   fifth is New lookup covered by the light/dark switch or its name label (PR #89).
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/result-edges-browser.mjs [folder for pictures]
 *   - PR88-R1: a result keeps Print and Save as the window goes from 1440 to 390 wide and back.
 *   - PR88-R2: a plot saved under 80 letters leaves the title and New lookup whole at 1440, 1024,
 *     800 and 390 wide, with the full name still on the shortened line.
 *   - PR88-R3: New lookup drops a drawn plot's waiting answer; left alone, that answer opens.
 *   - PR88-R4: a refused single location brings the form back though it was shut meanwhile, and
 *     shutting the form while the AI reads the text stops the reading.
 *   - The theme switch, slid open, stays a row above the result's buttons, 16 pixels clear and with one right edge, at
 *     1440, 1024 and 800 wide, for a plot and for a single location. Its name label covers no button.
 *   - PR89-R1: in a short window, where the page scrolls under the switch, the open switch covers no button.
 *   - Every part runs, and the check fails at the end naming each that did not hold.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Answers are made up (./fixtures/plot-answer.mjs). `__hold` keeps the next request open until
 *   `__release`, and lets go of it when the page gives up, as the browser would. The page's data is
 *   told an account is signed in, as in ./refusal-place-browser.mjs, so saving and the AI's reading
 *   are reached with no database, no account and no AI.
 *
 * → ../src/components/PlotLookup.tsx, ../src/components/ResultHead.tsx, ../src/components/SavePlot.tsx
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, zoomToFarm, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers, FIXTURE } from './fixtures/plot-answer.mjs'

const SHOTS = process.argv[2]
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const NAME = 'Fazenda Boa Esperanca do Rio Madeira, northern block beside the old airstrip 12b'
const LOOK_UP = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`
const RESULT = `document.querySelector('[data-result-pane] :is([data-plot-answer], [data-spot-answer], [data-pane-scroll] > *)')`
const FORM = `!!document.querySelector('form[data-intake]')?.offsetParent`
/* The switch's name label is on screen and lies over none of the heading's buttons. */
const LABEL_CLEAR = `(() => {
  const tip = [...document.querySelectorAll('[role=tooltip]')].find((t) => t.offsetWidth)?.getBoundingClientRect()
  return !!tip && [...document.querySelectorAll('[data-result-head] button')].map((b) => b.getBoundingClientRect())
    .every((b) => tip.right <= b.left || tip.left >= b.right || tip.bottom <= b.top || tip.top >= b.bottom) })()`
const press = (selector) => `document.querySelector(${JSON.stringify(selector)}).click()`
const type = (coordinates, radius) => `(() => {
  const set = (name, value) => { const box = document.querySelector('form[data-intake] [name="' + name + '"]'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
  set('coordinates', ${JSON.stringify(coordinates)}); set('radius', ${JSON.stringify(radius)}) })()`

const PAGE = `{
  const signedIn = (part) => { if (typeof part?.[1] === 'string') part[1] = part[1].replaceAll('"account":null', '"account":{"name":"Test Person","email":"test@example.test"}'); return part }
  const parts = self.__next_f = self.__next_f || [], push = parts.push.bind(parts)
  let next = push
  Object.defineProperty(parts, 'push', { get: () => (...some) => next(...some.map(signedIn)), set: (made) => { next = made } })
  const real = window.fetch
  window.fetch = (url, init) => {
    const at = String(url?.url ?? url)
    if (at.includes('/api/lookup') && String(init?.body).includes('"save"')) {
      const answer = ${JSON.stringify(FIXTURE)}
      answer.plot.name = JSON.parse(init.body).save.name
      return Promise.resolve(Response.json({ ...answer, saved: { name: answer.plot.name, plotId: '00000000-0000-4000-8000-000000000000' } }))
    }
    if (window.__hold && (at.includes('/api/lookup') || at.includes('/api/ai'))) {
      window.__hold = false
      window.__held = true
      return new Promise((resolve, reject) => {
        window.__release = (body, status = 200) => { window.__held = false; resolve(Response.json(body, { status })) }
        init?.signal?.addEventListener('abort', () => { window.__held = false; reject(new DOMException('Aborted', 'AbortError')) })
      })
    }
    return real(url, init)
  }
}`

const failures = []
async function part(name, check) {
  try {
    await check()
    console.log(`ok   ${name}`)
  } catch (error) {
    failures.push(name)
    console.log(`FAIL ${name}\n     ${String(error.message).split('\n').slice(0, 12).join('\n     ')}`)
  }
}

await withServer((base) => withChrome(async (page) => {
  await page.onNewDocument(WATCH_ERRORS)
  await page.onNewDocument(PAGE)
  await fakeAnswers(page)
  const shot = async (name) => { if (SHOTS) await page.shot(path.join(SHOTS, `${name}.png`)) }
  const lookUp = async (width, radius = '600') => {
    await page.resize(width, 900)
    await page.go(`${base}/lookup`)
    await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
    await page.run(type('-9.905, -63.005', radius))
    await page.wait(`${LOOK_UP}.disabled === false`)
    await page.run(`${LOOK_UP}.click()`)
    await page.wait(RESULT)
    await sleep(700)
  }
  await part('the theme switch, slid open, stays a row above the buttons', async () => {
    for (const [width, radius] of [[1440, '600'], [1024, '600'], [800, '600'], [1440, '0'], [800, '0']]) {
      await lookUp(width, radius)
      const at = await page.run(`(() => { const r = document.querySelector('[data-theme-corner] [role=group]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, width: r.width } })()`)
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y })
      await sleep(600)
      const seen = await page.run(`(() => {
        const box = (e) => e.getBoundingClientRect()
        const theme = box(document.querySelector('[data-theme-corner] [role=group]'))
        const all = [...document.querySelectorAll('[data-result-head] button:not([data-change-plot])')].map(box)
        const title = box(document.querySelector('[data-result-head] h1'))
        return { open: theme.width, gap: Math.min(...all.map((b) => b.top)) - theme.bottom,
          edge: Math.abs(Math.max(...all.map((b) => b.right)) - theme.right), oneRow: new Set(all.map((b) => Math.round(b.top))).size === 1, inside: all.every((b) => b.right <= innerWidth),
          titleClear: title.right <= theme.left || title.top >= theme.bottom, label: ${LABEL_CLEAR} }
      })()`)
      await shot(`theme-open-${width}-${radius}`)
      assert.ok(seen.open > at.width * 2, `the switch did not open at ${width}: ${JSON.stringify(seen)}`)
      assert.ok(seen.gap >= 16 && seen.edge < 1 && seen.oneRow && seen.inside && seen.titleClear && seen.label, `at ${width}, radius ${radius}: ${JSON.stringify(seen)}`)
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 400 })
    }
  })
  await part('PR89-R1: in a short window the open switch covers no button, however far the page is scrolled', async () => {
    for (const width of [1100, 800]) {
      await lookUp(width)
      await page.resize(width, 500)
      await sleep(400)
      const at = await page.run(`(() => { const r = document.querySelector('[data-theme-corner] [role=group]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, width: r.width } })()`)
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y })
      await sleep(600)
      const seen = await page.run(`(() => {
        const pane = document.querySelector('[data-pane]')
        pane.scrollTop = 48
        const theme = document.querySelector('[data-theme-corner] [role=group]').getBoundingClientRect()
        const all = [...document.querySelectorAll('[data-result-head] button:not([data-change-plot])')].map((b) => b.getBoundingClientRect())
        return { scrolled: pane.scrollTop, open: theme.width, sameHeight: all.some((b) => b.top < theme.bottom && b.bottom > theme.top), clear: theme.left - Math.max(...all.map((b) => b.right)) }
      })()`)
      await shot(`short-window-${width}`)
      assert.ok(seen.scrolled === 48 && seen.open > at.width * 2 && seen.sameHeight, `the short window was not set up at ${width}: ${JSON.stringify(seen)}`)
      assert.ok(seen.clear >= 8, `at ${width}: ${JSON.stringify(seen)}`)
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 300 })
    }
  })

  const buttons = (inside) => `['[data-print-sheet]', '[data-save-plot]'].map((b) => !!document.querySelector('${inside} ' + b)?.offsetParent)`

  await part('PR88-R3: New lookup drops a drawn plot\'s waiting answer, which opens when left alone', async () => {
    await page.resize(1440, 900)
    await page.go(`${base}/lookup`)
    await page.wait('document.querySelector("main[data-start]")')
    await page.run(press('input[name=way][value=draw]'))
    await page.wait('document.querySelector("[data-draw-toolbar] button")?.offsetParent')
    await sleep(800)
    await zoomToFarm(page)
    const at = await page.run(`(() => { const r = document.querySelector('[data-plot-map] canvas').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })()`)
    // A map just made may not be listening yet, so a corner that did not land is pressed again.
    for (const [i, [dx, dy]] of [[-60, -50], [60, -50], [60, 50]].entries()) {
      const landed = () => page.run(`document.querySelector('[data-draw-toolbar] [role=status]').textContent.startsWith('${i + 1} ')`)
      for (let tries = 0; tries < 8 && !(await landed()); tries++) { await page.press(at[0] + dx, at[1] + dy); await sleep(500) }
    }
    await page.run(`[...document.querySelectorAll('button')].find((b) => b.textContent.includes('Finish boundary')).click()`)
    await page.wait(`${LOOK_UP}?.disabled === false`)
    // Left alone, a held answer opens its result.
    await page.run(`window.__hold = true; ${LOOK_UP}.click()`)
    await page.wait('window.__held === true')
    await page.run(`window.__release(${JSON.stringify(FIXTURE)})`)
    await page.wait(RESULT)
    await sleep(500)
    await page.run(press('[data-change-plot]'))
    await page.wait(`${LOOK_UP}?.disabled === false`)
    await page.run(`window.__hold = true; ${LOOK_UP}.click()`)
    await page.wait('window.__held === true')
    await page.run(press('[data-new-lookup]'))
    await page.wait('!document.querySelector("[data-result-pane]")')
    await page.run(`window.__release(${JSON.stringify(FIXTURE)})`)
    await sleep(1200)
    assert.equal(await page.run('!!document.querySelector("[data-result-pane]")'), false, 'the old result opened after New lookup')
    assert.equal(await page.run(`document.querySelector('[data-draw-toolbar] [role=status]').textContent`), '0 corners placed')
  })

  await part('PR88-R1: Print and Save stay as the window narrows to a phone and widens again', async () => {
    await lookUp(1440)
    assert.deepEqual(await page.run(buttons('[data-result-head]')), [true, true])
    await page.resize(390, 844)
    await page.wait('document.querySelector("dialog[data-sheet][open]")')
    await sleep(500)
    assert.deepEqual(await page.run(buttons('dialog[data-sheet]')), [true, true], 'Print and Save in the sheet')
    await page.resize(1440, 900)
    await page.wait('document.querySelector("aside[data-result-pane]")')
    await sleep(500)
    assert.deepEqual(await page.run(buttons('[data-result-head]')), [true, true], 'Print and Save back in the heading')
  })

  for (const width of [1440, 1024, 800, 390]) {
    await part(`PR88-R2: at ${width} an 80-letter saved name leaves the title and the buttons whole`, async () => {
      await lookUp(width)
      await page.run(press('[data-save-plot=open]'))
      await page.wait('document.querySelector("[data-save-dialog][open]")')
      await page.run(`(() => { const box = document.querySelector('[name=plot-name]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, ${JSON.stringify(NAME)}); box.dispatchEvent(new Event('input', { bubbles: true })) })()`)
      await sleep(100)
      await page.run(press('[data-save-dialog] button[type=submit]'))
      await page.wait('document.querySelector("[data-save-plot=saved]")')
      await sleep(400)
      await shot(`saved-${width}`)
      const seen = await page.run(`(() => {
        const phone = document.querySelector('dialog[data-sheet][open]'), head = phone ?? document.querySelector('[data-result-head]')
        const title = head.querySelector(phone ? '[data-pane-title]' : 'h1'), words = document.createRange(); words.selectNodeContents(title)
        const saved = head.querySelector('[data-save-plot=saved]'), last = phone ? [...title.parentElement.querySelectorAll('button')].at(-1) : head.querySelector('[data-new-lookup]')
        const inside = (e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.width > 0 }
        return { lines: words.getClientRects().length, cut: title.scrollWidth > title.clientWidth, last: inside(last), link: inside(saved.querySelector('a')),
          full: saved.textContent.includes(${JSON.stringify(NAME)}) && !!saved.querySelector('[title]')?.title.includes(${JSON.stringify(NAME)}), sideways: document.documentElement.scrollWidth > innerWidth } })()`)
      assert.deepEqual(seen, { lines: 1, cut: false, last: true, link: true, full: true, sideways: false })
    })
  }

  await part('PR88-R4: a refused location brings the form back with its reason, though it was shut', async () => {
    await lookUp(1440, '')
    await page.run(press('[data-change-plot]'))
    await page.wait(FORM)
    await page.run(`window.__hold = true; ${LOOK_UP}.click()`)
    await page.wait('window.__held === true')
    await page.run(press('[data-change-plot]'))
    await page.wait(`!(${FORM})`)
    await page.run(`window.__release({ error: 'Refused for the check.' }, 400)`)
    await page.wait(`document.querySelector('[data-refusal]')?.textContent === 'Refused for the check.'`)
    await sleep(300)
    assert.deepEqual(await page.run(`[${FORM}, !!document.querySelector('input[name=way]').closest('fieldset').offsetParent]`), [true, true], 'the form and its ways are back')
    await shot('refused-location')
  })

  await part('PR88-R4: shutting the form while the AI reads stops the reading, and nothing waits unseen', async () => {
    await lookUp(1440)
    await page.run(press('[data-change-plot]'))
    await page.wait(FORM)
    await page.run(type('The farm is at -9.9, -63.0', '600'))
    await page.wait(`document.querySelector('[data-ai-notice]')`)
    await page.run(`window.__hold = true; ${LOOK_UP}.click()`)
    await page.wait(`window.__held === true && document.querySelector('[data-ai-reading]')`)
    await page.run(press('[data-change-plot]'))
    await page.wait(`!(${FORM})`)
    await sleep(200)
    const held = await page.run('window.__held')
    await page.run(`window.__release({ pairs: [[-9.9, -63]], label: 'AI-generated' })`)
    await sleep(400)
    await page.run(press('[data-change-plot]'))
    await page.wait(FORM)
    assert.deepEqual([held, await page.run(`!!document.querySelector('[data-extraction-confirmation]')`), await page.run(`!!document.querySelector('[data-ai-notice]')`)], [false, false, true], 'still asking, an unseen confirmation, the notice back')
  })

  // React's 418 is the pretend sign-in's own: the page's data says signed in, its HTML does not.
  assert.deepEqual((await page.run('window.__errors')).filter((error) => !error.includes('#418')), [], 'script errors or refused scripts')
}, { port: 9489, width: 1440, height: 900, limit: 150_000 }), { port: 3289 })
assert.deepEqual(failures, [], 'parts that did not hold')
