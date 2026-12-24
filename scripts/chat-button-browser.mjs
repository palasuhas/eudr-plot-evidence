/**
 * PURPOSE
 *
 *   Checks, in a real browser, a plot's chat in the result's Ask tab (owner, 2026-12-24): it needs
 *   no summary, no account and no AI, fills its tab with the typing box in view, keeps its
 *   conversation from tab to tab, and works the same in the phone's sheet.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/chat-button-browser.mjs [folder for pictures]
 *   - The lookup's answer is made up (./fixtures/plot-answer.mjs), so no live map or AI is asked.
 *   - Checks the empty chat, the replies and their sources, a legal question, sizes from 768 to 1920
 *     wide and short windows, another tab and back, then the phone's sheet at 390 and a source's
 *     tile under a finger.
 *   - Chat more, which opens this tab from a summary, needs an account: ./result-actions-browser.mjs.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   fits
 *     Whether the chat starts under the tabs with the evidence out of the way, and its typing box
 *     is inside the result's box and the window.
 *   Not in `npm test`: it needs a build and Chrome. It uses ./shoot.mjs.
 *
 * → ../src/components/PlotChat.tsx, ../src/components/ResultTabs.tsx, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'

const SHOTS = process.argv[2]
const fill = (coordinates, radius) => `(() => {
  const set = (name, value) => { const box = document.querySelector('form[data-intake] [name="' + name + '"]'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
  set('coordinates', '${coordinates}'); set('radius', '${radius}') })()`
const LOOK_UP = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`
const PANE = '[data-result-pane]'

/** The chat fills the Ask tab under the tabs, its typing box in view. */
const fits = `(() => {
  const pane = document.querySelector('${PANE}'), rect = el => el.getBoundingClientRect()
  const tabs = rect(pane.querySelector('[role=tablist]')), chat = rect(pane.querySelector('[data-plot-chat]')), box = rect(pane.querySelector('[data-plot-chat] input')), outer = rect(pane)
  return { under: chat.top >= tabs.bottom - 1, alone: !pane.querySelector('[data-pane-scroll]').offsetHeight,
    boxInView: box.top >= outer.top && box.bottom <= outer.bottom + 1 && box.bottom <= innerHeight + 1,
    overflow: document.documentElement.scrollWidth > innerWidth }
})()`
const FITS = { under: true, alone: true, boxInView: true, overflow: false }

/** Asks a question by typing it, as a person does. */
const ask = (question) => `(() => {
  const box = document.querySelector('${PANE} [data-plot-chat] input')
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, ${JSON.stringify(question)})
  box.dispatchEvent(new Event('input', { bubbles: true }))
  box.form.requestSubmit()
})()`

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    // The maps and pictures are made up. The chat's own answers are code's.
    await fakeAnswers(page)
    await page.go(`${base}/lookup`)
    await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
    await page.run(fill('-9.905, -63.005', '600'))
    await page.wait(`${LOOK_UP}.disabled === false`)
    await page.run(`${LOOK_UP}.click()`)
    await page.wait(`document.querySelector("aside${PANE} [data-plot-answer]")`, { timeout: 20_000 })
    // The glide into the workspace covers the page with its picture until it lands.
    await page.wait('document.querySelector("[data-area-tag]")', { timeout: 20_000 })
    await new Promise((resolve) => setTimeout(resolve, 1500))

    // The Ask tab needs no summary first, and no AI (owner, 2026-12-24, reversing plan 12, P12D-2).
    assert.equal(await page.run(`!!document.querySelector('[data-plot-chat]')`), false, 'the chat shows under another tab')
    await page.run(`document.querySelector('${PANE} [data-result-tab=ask]').click()`)
    await page.wait(`document.querySelector('${PANE} [data-plot-chat] input')`)
    const panel = await page.run(`(() => {
      const chat = document.querySelector('${PANE} [data-plot-chat]')
      return { name: chat.getAttribute('aria-label'), trying: chat.innerText.includes('Try asking'),
        buttons: [...chat.querySelectorAll('button')].map(b => b.getAttribute('aria-label') || b.textContent.trim()),
        usage: /% used|new chat|history/i.test(chat.innerText), typing: chat.contains(document.activeElement) }
    })()`)
    assert.deepEqual(panel, { name: 'Ask about this plot', trying: true,
      buttons: ['What do the maps show?', 'Where do these figures come from?', 'Send plot question'], usage: false, typing: false,
    }, 'Ask holds two "Try asking" questions and the typing box, and nothing else')
    if (SHOTS) await page.shot(path.join(SHOTS, 'chat-empty-1440.png'))
    console.log('ok   the Ask tab opens the chat with no summary first: two "Try asking" questions and the typing box')

    // A conversation long enough to scroll; the result and the chat each scroll on their own.
    await page.run(`document.querySelector('[data-chat-suggestion]').click()`)
    for (const question of ['How much loss in 2023?', 'Where do these figures come from?', 'How big is the plot?', 'What about 2022?', 'And 2024?']) {
      await page.run(ask(question))
    }
    await page.wait(`document.querySelectorAll('${PANE} [data-plot-chat] ol > li').length === 6`)
    const scrolling = await page.run(`(() => { const log = document.querySelector('${PANE} [data-plot-chat] ol')
      return { atEnd: log.scrollTop + log.clientHeight >= log.scrollHeight - 2, outer: document.scrollingElement.scrollHeight > innerHeight } })()`)
    assert.deepEqual(scrolling, { atEnd: true, outer: false }, 'the latest reply is in view and the page still')
    for (const [width, height] of [[768, 900], [1024, 600], [1280, 650], [1440, 900], [1920, 900]]) {
      await page.resize(width, height)
      await page.wait(`innerWidth === ${width} && innerHeight === ${height} && !!document.querySelector('aside${PANE} [data-plot-chat] input')`)
      assert.deepEqual(await page.run(fits), FITS, `the chat at ${width}x${height}`)
      if (SHOTS) await page.shot(path.join(SHOTS, `chat-open-${width}.png`))
    }
    await page.resize(1440, 900)
    console.log('ok   from 768 to 1920 wide, short windows too, the chat fills its tab with the typing box in view')

    // Another tab and back keeps the conversation.
    await page.run(`document.querySelector('${PANE} [data-result-tab=years]').click()`)
    await page.wait(`!document.querySelector('[data-plot-chat]')`)
    await page.run(`document.querySelector('${PANE} [data-result-tab=ask]').click()`)
    await page.wait(`document.querySelectorAll('${PANE} [data-plot-chat] ol > li').length === 6`)
    console.log('ok   another tab and back keeps the conversation')

    // A legal question: the EUDR's cut-off and Hansen's own label, drawn in the reply (owner, 2026-11-23).
    await page.run(ask('Is it EUDR compliant?'))
    await page.wait(`document.querySelectorAll('${PANE} [data-plot-chat] ol > li').length === 7`)
    const legal = await page.run(`(() => {
      const reply = [...document.querySelectorAll('${PANE} [data-plot-chat] ol > li')].at(-1)
      const marks = [...reply.querySelectorAll('[data-chat-source]')]
      return { cutoff: reply.innerText.includes('31 December 2020'), label: !!reply.querySelector('[data-label]'), verdict: /compliant|low risk/i.test(reply.innerText.replace('Is it EUDR compliant?', '')),
        // The maps as numbered marks after the last line, each a link to its map in a new tab (owner, 2026-11-23).
        marks: marks.map(a => [a.textContent, a.dataset.chatSource, a.target, a.href.startsWith('https://'), a.closest('p') === reply.querySelectorAll('p')[reply.querySelectorAll('p').length - 1]]) }
    })()`)
    assert.deepEqual(legal, { cutoff: true, label: true, verdict: false, marks: [['1', 'gfc', '_blank', true, true], ['2', 'hansen', '_blank', true, true]] },
      `a legal question gets the cut-off, the label and numbered map links, no verdict: ${JSON.stringify(legal)}`)
    if (SHOTS) await page.shot(path.join(SHOTS, 'chat-legal-1440.png'))
    console.log('ok   a legal question gets the EUDR cut-off and the Hansen label, with no verdict')

    // A phone: the same tab, inside the result's sheet, the conversation kept.
    await page.resize(390, 844)
    await page.wait(`document.querySelector('dialog[data-sheet]')?.open && document.querySelectorAll('dialog[data-sheet] [data-plot-chat] ol > li').length === 7`)
    assert.equal(await page.run(`document.querySelector('dialog[data-sheet] [data-pane-title]')?.textContent`), 'Plot evidence', 'the phone sheet names itself in its header (plan 12)')
    // The sheet rises in; measured once it has landed.
    await page.run(`Promise.allSettled(document.querySelector('dialog[data-sheet]').getAnimations().map(a => a.finished))`)
    assert.deepEqual(await page.run(fits), FITS, "the chat inside the phone's sheet")
    if (SHOTS) await page.shot(path.join(SHOTS, 'chat-open-390.png'))
    // A touch screen has no hover: a reply's map number opens a tile naming the map, with its link
    // in it (owner, 2026-11-23, review RV3); with a mouse the number is the link itself.
    const cites = (sheetOnly) => `(() => { const s = ${sheetOnly ? `document.querySelector('dialog[data-sheet]')` : 'document'}
      const link = s.querySelector('[data-chat-source=hansen]'), touch = s.querySelector('[data-chat-source-touch=hansen]')
      return { link: !!link && getComputedStyle(link).display !== 'none', touch: !!touch && getComputedStyle(touch).display !== 'none' } })()`
    assert.deepEqual(await page.run(cites(true)), { link: true, touch: false }, 'with a mouse, the number is the link')
    // Chrome's touch emulation turns hover off and the pointer coarse, as on a phone.
    await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
    await page.wait(`getComputedStyle(document.querySelector('dialog[data-sheet] [data-chat-source-touch=hansen]')).display !== 'none'`)
    assert.deepEqual(await page.run(cites(true)), { link: false, touch: true }, 'on a touch screen, the number opens a note')
    await page.run(`document.querySelector('dialog[data-sheet] [data-chat-source-touch=hansen] button').scrollIntoView({ block: 'center' })`)
    const at = await page.run(`(() => { const r = document.querySelector('dialog[data-sheet] [data-chat-source-touch=hansen] button').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })()`)
    await page.press(...at)
    await page.wait(`document.querySelector('dialog[data-sheet] [data-chat-source-note=hansen]')`)
    const note = await page.run(`(() => { const n = document.querySelector('dialog[data-sheet] [data-chat-source-note=hansen]'), a = n.querySelector('a'); n.scrollIntoView({ block: 'nearest' }); const r = n.getBoundingClientRect()
      return { names: n.textContent.includes('Hansen'), link: a?.href.startsWith('https://') && a.target === '_blank', inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight } })()`)
    assert.deepEqual(note, { names: true, link: true, inView: true }, `the tile names the map and links to it, in view: ${JSON.stringify(note)}`)
    if (SHOTS) await page.shot(path.join(SHOTS, 'chat-source-note-390.png'))
    // Tapped again, the tile shuts.
    // The opened tile can push the number under the
    // chat's header: brought back into view first, as a person scrolls to it.
    await page.run(`document.querySelector('dialog[data-sheet] [data-chat-source-touch=hansen] button').scrollIntoView({ block: 'center' })`)
    await page.press(...await page.run(`(() => { const r = document.querySelector('dialog[data-sheet] [data-chat-source-touch=hansen] button').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })()`))
    await page.wait(`!document.querySelector('dialog[data-sheet] [data-chat-source-note=hansen]')`)
    await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: false })
    console.log('ok   on a touch screen a reply\'s map number opens a tile with the map\'s name and link, and shuts again')
    assert.deepEqual(await page.run('window.__errors'), [], 'no script error')
    console.log('ok   on a phone the chat is in the result\'s sheet, the conversation kept')
  }, { port: 9387, width: 1440, height: 900 })
}, { port: 3187 })
