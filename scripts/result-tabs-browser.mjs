/**
 * PURPOSE
 *
 *   Checks, in a real browser, how a plot's result is laid out and moved through (owner,
 *   2026-12-24): the form gives way to a heading that says what was looked up, and one box beside
 *   the map holds four tabs, Overview, Loss by year, Satellite pictures and Ask.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/result-tabs-browser.mjs [folder for pictures]
 *   - At 1440 by 900: the form put away and the keyboard on the heading; one tab's part at a time,
 *     none of them scrolling; the arrow keys; no picture asked for until its button is pressed;
 *     every part printed whichever tab is open; Change plot; a refused lookup bringing the form
 *     back; New lookup starting empty, after typing and after drawing.
 *   - At 800 the sidebar folds beside a result and comes back; leaving the page and returning keeps
 *     the result. At 390 the tabs are in the sheet, with Print and Save in its header.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The lookup's answer and the pictures are made up (./fixtures/plot-answer.mjs). The chat's own
 *   answers and the summary are ./chat-button-browser.mjs's and ./result-actions-browser.mjs's.
 *   Not in `npm test`: it needs a build and Chrome.
 *
 * → ../src/components/ResultTabs.tsx, ../src/components/ResultHead.tsx, ../src/components/PlotLookup.tsx
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, zoomToFarm, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'

const SHOTS = process.argv[2]
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const fill = (radius = '600') => `(() => {
  const set = (name, value) => { const box = document.querySelector('form[data-intake] [name="' + name + '"]'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
  set('coordinates', '-9.905, -63.005'); set('radius', '${radius}') })()`
const LOOK_UP = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`
const PANE = 'aside[data-result-pane]'
const press = (selector) => `document.querySelector(${JSON.stringify(selector)}).click()`
const tab = (name) => press(`[data-result-tab=${name}]`)
/** The parts of the result on screen, by what each is, and whether anything scrolls. */
const showing = `(() => {
  const on = (selector) => { const e = document.querySelector('[data-result-pane] ' + selector); return !!e && e.getClientRects().length > 0 }
  const scroll = document.querySelector('[data-result-pane] [data-pane-scroll]')
  return { figures: on('[data-line=gfc2020] strong'), words: on('[data-in-plain-words]'), years: on('[data-line=hansen] table'),
    pictures: on('[data-show-pictures], [data-result-pane] [data-pictures]'), ask: on('[data-plot-chat]'),
    chosen: document.querySelector('[role=tab][aria-selected=true]').dataset.resultTab,
    scrolls: scroll.scrollHeight > scroll.clientHeight || document.scrollingElement.scrollHeight > innerHeight }
})()`
const only = (...parts) => Object.fromEntries(['figures', 'words', 'years', 'pictures', 'ask'].map((p) => [p, parts.includes(p)]))
const formShown = `!!document.querySelector('input[name=way]').closest('fieldset').offsetParent`

async function lookUp(page, base) {
  await page.go(`${base}/lookup`)
  await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
  await page.run(fill())
  await page.wait(`${LOOK_UP}.disabled === false`)
  await page.run(`${LOOK_UP}.focus()`)
  await page.run(`${LOOK_UP}.click()`)
  await page.wait('document.querySelector("[data-result-pane] [data-plot-answer]") && document.querySelector("[data-area-tag]")', { timeout: 20_000 })
  await sleep(700)
}

await withServer((base) => withChrome(async (page) => {
  await page.onNewDocument(WATCH_ERRORS)
  await fakeAnswers(page)
  const asked = []
  page.on(({ method, params }) => { if (method === 'Fetch.requestPaused') asked.push(new URL(params.request.url).pathname) })
  const shot = async (name) => { if (SHOTS) await page.shot(path.join(SHOTS, `${name}.png`)) }

  await lookUp(page, base)
  assert.deepEqual(await page.run(`({
    form: ${formShown}, title: [...document.querySelectorAll('h1')].filter((h) => h.offsetParent).map((h) => h.textContent),
    line: document.querySelector('[data-result-line]').textContent,
    buttons: [...document.querySelectorAll('[data-result-head] button')].map((b) => b.textContent.trim()),
    keyboard: document.activeElement.tagName,
    tabs: [...document.querySelectorAll('[role=tablist] [role=tab]')].map((t) => t.textContent),
    named: document.getElementById(document.querySelector('[role=tab][aria-selected=true]').getAttribute('aria-controls'))?.getAttribute('role'),
    old: document.querySelectorAll('[data-expand], [data-minimise], .area-map ~ [data-splitter], ${PANE} [role=separator]').length,
  })`), {
    form: false, title: ['Plot evidence'], line: 'About 121.6 hectares · -9.905, -63.005, radius 600 m',
    buttons: ['Change plot', 'Print', 'Save plot', 'New lookup'], keyboard: 'H1',
    tabs: ['Overview', 'Loss by year', 'Satellite pictures', 'Ask'], named: 'tabpanel', old: 0,
  })
  console.log('ok   a result puts the form away under a heading that says what was looked up, the keyboard on it')

  for (const [name, parts] of [['overview', ['figures', 'words']], ['years', ['years']], ['pictures', ['pictures']], ['ask', ['ask']]]) {
    await page.run(tab(name))
    await page.wait(`document.querySelector('[role=tab][aria-selected=true]').dataset.resultTab === '${name}'`)
    await sleep(100)
    assert.deepEqual(await page.run(showing), { ...only(...parts), chosen: name, scrolls: false }, `the ${name} tab`)
    await shot(`tab-${name}-1440`)
  }
  assert.deepEqual(asked.filter((p) => p === '/api/pictures'), [], 'opening a tab asked for the pictures')
  await page.run(tab('pictures'))
  await page.run(press('[data-show-pictures]'))
  await page.wait(`document.querySelectorAll('${PANE} [data-pictures] img').length === 2`)
  await sleep(400)
  const pictures = await page.run(`[...document.querySelectorAll('${PANE} [data-pictures] img')].map((i) => { const r = i.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.width)] })`)
  assert.ok(pictures[0][0] === pictures[1][0] && pictures.every(([, w]) => w >= 200), `the pictures side by side: ${JSON.stringify(pictures)}`)
  assert.equal((await page.run(showing)).scrolls, false, 'the pictures scroll')
  assert.equal(await page.run(`!!document.querySelector('[data-show-pictures]')`), false, 'both pictures are in, yet the button stays')
  await shot('tab-pictures-shown-1440')
  console.log(`ok   each tab shows its own part alone and none scrolls; the pictures load on their button, ${pictures[0][1]} pixels wide side by side`)

  // The keys a tab bar answers, wrapping at its ends.
  await page.run(`document.querySelector('[role=tab][aria-selected=true]').focus()`)
  const order = []
  for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'Home', 'End']) {
    for (const type of ['keyDown', 'keyUp']) await page.cdp('Input.dispatchKeyEvent', { type, key, code: key })
    await sleep(100)
    order.push(await page.run(`document.activeElement.getAttribute('aria-selected') === 'true' && document.activeElement.dataset.resultTab`))
  }
  assert.deepEqual(order, ['ask', 'overview', 'ask', 'overview', 'ask'])
  console.log('ok   the arrow keys, Home and End move between the tabs, the keyboard with them')

  // A year with no loss draws no bar; the worst year has the longest.
  const bars = await page.run(`[...document.querySelectorAll('[data-line=hansen] tbody tr')].map((r) => [r.cells[1].textContent, r.querySelector('[data-bar]')?.style.width ?? null])`)
  assert.equal(bars[0][1], null)
  assert.equal(bars[2][1], '100%')
  // Printed from Ask, the sheet still holds every part of the evidence, and no chat.
  await page.run(`window.print = () => {}`)
  await page.run(press('[data-print-sheet]'))
  await page.cdp('Emulation.setEmulatedMedia', { media: 'print' })
  await sleep(200)
  const paper = await page.run(`(() => { const on = (s) => [...document.querySelectorAll(s)].some((e) => e.getClientRects().length > 0)
    return { gfc: on('[data-line=gfc2020] p'), years: on('[data-line=hansen] table'), pictures: on('[data-pictures] img'), bars: on('[data-bar]'), chat: on('[data-plot-chat]'), tabs: on('[role=tab]') } })()`)
  assert.deepEqual(paper, { gfc: true, years: true, pictures: true, bars: false, chat: false, tabs: false })
  await page.cdp('Emulation.setEmulatedMedia', { media: '' })
  await page.run(`window.dispatchEvent(new Event('afterprint'))`)
  console.log('ok   a year with no loss has no bar; printed from any tab, the sheet holds every part')

  // Change plot opens the form over the map with what was typed, the result kept, and shuts it again.
  await page.run(press('[data-change-plot]'))
  await page.wait(formShown)
  assert.deepEqual(await page.run(`[document.querySelector('textarea').value, document.querySelector('[name=radius]').value, !!document.querySelector('${PANE} [role=tab]')]`), ['-9.905, -63.005', '600', true])
  await shot('change-plot-1440')
  await page.run(press('[data-change-plot]'))
  await page.wait(`!(${formShown})`)
  // A refused lookup takes the result away and leaves the form, saying why.
  await page.run(press('[data-change-plot]'))
  await page.wait(formShown)
  await page.run(`(() => { const original = window.fetch; window.fetch = (url, init) => {
    if (url !== '/api/lookup') return original(url, init)
    window.fetch = original; return Promise.resolve(Response.json({ error: 'Refused for the check.' }, { status: 400 })) } })()`)
  await page.run(fill('700'))
  await page.wait(`${LOOK_UP}.disabled === false`)
  await page.run(`${LOOK_UP}.click()`)
  await page.wait(`!document.querySelector('${PANE}')`)
  assert.deepEqual(await page.run(`[${formShown}, document.querySelector('[data-refusal]')?.textContent, !!document.querySelector('[data-result-head]')]`), [true, 'Refused for the check.', false])
  await page.run(`${LOOK_UP}.click()`)
  await page.wait(`document.querySelector('${PANE} [data-plot-answer]') && !(${formShown})`)
  assert.equal((await page.run(showing)).chosen, 'overview', 'a new result opens on its Overview')
  console.log('ok   Change plot opens and shuts the form with its text; a refusal brings the form back with the reason; a new result puts it away')

  // New lookup starts from an empty form, ready to type in.
  await sleep(500)
  await page.run(press('[data-new-lookup]'))
  await page.wait('document.querySelector("main[data-start]")')
  await sleep(700)
  assert.deepEqual(await page.run(`[document.querySelector('textarea').value, document.querySelector('[name=radius]').value, document.activeElement.tagName]`), ['', '', 'TEXTAREA'])

  // Drawn: with the result up the map draws nothing, and New lookup clears the shape.
  await page.run(press('input[name=way][value=draw]'))
  await page.wait('document.querySelector("[data-draw-toolbar] button")?.offsetParent')
  await sleep(800)
  await zoomToFarm(page)
  const at = await page.run(`(() => { const r = document.querySelector('[data-plot-map] canvas').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })()`)
  for (const [dx, dy] of [[-60, -50], [60, -50], [60, 50]]) { await page.press(at[0] + dx, at[1] + dy); await sleep(350) }
  await page.run(`[...document.querySelectorAll('button')].find((b) => b.textContent.includes('Finish boundary')).click()`)
  await page.wait(`${LOOK_UP}?.disabled === false`)
  await page.run(`${LOOK_UP}.click()`)
  await page.wait(`document.querySelector('${PANE} [data-plot-answer]') && !document.querySelector('[data-draw-toolbar]')`)
  assert.equal(await page.run(formShown), false)
  await page.run(press('[data-new-lookup]'))
  await page.wait(`document.querySelector('[data-draw-toolbar]') && !document.querySelector('${PANE}')`)
  await sleep(300)
  assert.deepEqual(await page.run(`[document.querySelector('[data-draw-toolbar] [role=status]').textContent, document.querySelector('[aria-label=Outline]').getAttribute('aria-pressed'), !!document.querySelector('[data-area-tag]'), document.activeElement.value]`), ['0 corners placed', 'true', false, 'draw'])
  console.log('ok   New lookup starts empty, after typing and after drawing')

  // Leaving and coming back keeps the result; a tablet's sidebar folds beside it and comes back.
  await page.resize(800, 1000)
  await lookUp(page, base)
  const folded = `document.querySelector('[data-rail]').dataset.collapsed === 'true'`
  await page.wait(folded)
  await page.run(tab('years'))
  await page.run(press('[data-rail] a[href="/check"]'))
  await page.wait(`location.pathname === '/check' && !(${folded})`)
  await page.run(press('[data-rail] a[href="/lookup"]'))
  await page.wait(`location.pathname === '/lookup' && ${folded} && document.querySelector('${PANE}')?.offsetParent`)
  assert.equal((await page.run(showing)).chosen, 'years')
  await page.wait(`!document.documentElement.dataset.motion`)
  await page.run(press('[data-new-lookup]'))
  await page.wait(`document.querySelector('main[data-start]') && !(${folded})`)
  console.log('ok   at 800 a result folds the sidebar, New lookup or leaving gives it back, and returning keeps the open tab')

  // A phone: the same tabs in the sheet, Print and Save in its header.
  await sleep(700)
  await page.resize(390, 844)
  await lookUp(page, base)
  assert.deepEqual(await page.run(`(() => { const s = document.querySelector('dialog[data-sheet]'), header = s.querySelector('[data-pane-title]').parentElement
    return { header: [...header.querySelectorAll('button')].map((b) => b.getAttribute('aria-label')), tabs: s.querySelectorAll('[role=tab]').length, head: !!document.querySelector('[data-result-head]'), size: s.innerText.includes('About 121.6 hectares'), sideways: document.scrollingElement.scrollWidth > innerWidth } })()`),
  { header: ['Print evidence sheet', 'Save plot', 'Close the result'], tabs: 4, head: false, size: true, sideways: false })
  assert.equal(await page.run(`!!document.querySelector('[data-layer-panel]:popover-open')`), false, "the map's layer note opens over the sheet")
  for (const [name, parts] of [['years', ['years']], ['pictures', ['pictures']], ['ask', ['ask']]]) {
    await page.run(tab(name))
    await sleep(200)
    const seen = await page.run(showing)
    assert.deepEqual({ ...seen, scrolls: undefined }, { ...only(...parts), chosen: name, scrolls: undefined })
    assert.ok(await page.run(`(() => { const t = document.querySelector('[role=tab][aria-selected=true]').getBoundingClientRect(); return t.left >= 0 && t.right <= innerWidth })()`), `the ${name} tab is out of view on a phone`)
  }
  await shot('tab-ask-390')
  await page.resize(1440, 900)
  await page.wait(`document.querySelector('${PANE}') && document.querySelector('[data-result-head]')`)
  assert.equal((await page.run(showing)).chosen, 'ask', 'widening the window lost the open tab')
  assert.deepEqual(await page.run('window.__errors'), [])
  console.log('ok   on a phone the tabs are in the sheet, the chosen one in view, and widening keeps it')
}, { port: 9397, width: 1440, height: 900 }), { port: 3197 })
