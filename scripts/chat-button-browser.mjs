/**
 * PURPOSE
 *
 *   Checks, in a real browser, that a plot's chat waits for a summary: the action row at the foot of
 *   the result's card has no chat button, Summarise turns into Chat more, and that opens the chat
 *   under the result in the same column, a card of its own (owner, 2026-11-23), about 55/45, with
 *   its typing box in view (plan 10, task 9). Closing and opening it again keeps the conversation,
 *   and on a phone the same button opens it inside the result's sheet. Since plan 12 (owner,
 *   2026-11-23, P12D-2) the chat no longer opens without a summary, so this check signs in.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`:
 *     node --env-file=.env.local scripts/chat-button-browser.mjs [folder for pictures]
 *   - The lookup's answer and the summary are made up (./fixtures/plot-answer.mjs and a line here),
 *     so no live map or AI is asked; sign-in is real, on the development database, with a
 *     throwaway account deleted at the end (./dev-account.mjs).
 *   - Checks closed by default with no chat button, Summarise then Chat more at the pane's foot, opening (the keyboard lands in the
 *     typing box), the header, the "Try asking" questions and nothing of Odyss's history, new
 *     chat or usage bar, the stacked 55/45 split at 768, 1024, 1440 and 1920 wide, the result's
 *     share in a short window (1280 by 650, 1024 by 600: at least 45%), each part scrolling on its own, closing (the keyboard back on the button) and the conversation kept,
 *     then the phone's sheet at 390.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   split
 *     The result's scrolling part and the chat panel, measured in the pane: their heights' share,
 *     whether the chat starts under the result, and whether the typing box is inside the pane and
 *     the window.
 *   Not in `npm test`: it needs a build and Chrome. It uses ./shoot.mjs.
 *
 * → ../src/components/PlotChat.tsx, ../src/components/Workspace.tsx, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'
import { requireDevelopmentDatabase, signInForChat } from './dev-account.mjs'

requireDevelopmentDatabase()
let endAccount

const SHOTS = process.argv[2]
const fill = (coordinates, radius) => `(() => {
  const set = (name, value) => { const box = document.querySelector('form[data-intake] [name="' + name + '"]'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
  set('coordinates', '${coordinates}'); set('radius', '${radius}') })()`
const LOOK_UP = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`
const PANE = '[data-result-pane]'

const split = `(() => {
  const pane = document.querySelector('${PANE}'), rect = el => el.getBoundingClientRect()
  const scroll = rect(pane.querySelector('[data-pane-scroll]')), chat = rect(pane.querySelector('[data-plot-chat]'))
  const box = rect(pane.querySelector('[data-plot-chat] input')), outer = rect(pane)
  return {
    share: scroll.height / (scroll.height + chat.height),
    under: chat.top >= scroll.bottom - 1,
    boxInView: box.top >= outer.top && box.bottom <= outer.bottom + 1 && box.bottom <= innerHeight + 1,
    overflow: document.documentElement.scrollWidth > innerWidth,
  }
})()`

/** Asks a question by typing it, as a person does. */
const ask = (question) => `(() => {
  const box = document.querySelector('${PANE} [data-plot-chat] input')
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, ${JSON.stringify(question)})
  box.dispatchEvent(new Event('input', { bubbles: true }))
  box.form.requestSubmit()
})()`

try {
await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    // The maps and pictures are made up; signed in, the summary is too (./dev-account.mjs). The
    // chat's own answers are code's.
    await fakeAnswers(page)
    endAccount = await signInForChat(page, base, 'chat')
    await page.go(`${base}/lookup`)
    await page.wait('document.querySelector("main[data-start] form[data-intake=coordinates]")')
    await page.run(fill('-9.905, -63.005', '600'))
    await page.wait(`${LOOK_UP}.disabled === false`)
    await page.run(`${LOOK_UP}.click()`)
    await page.wait(`document.querySelector("aside${PANE} [data-plot-answer]")`, { timeout: 20_000 })
    // The glide into the workspace covers the page with its picture until it lands.
    await page.wait('document.querySelector("[data-area-tag]")', { timeout: 20_000 })
    await new Promise((resolve) => setTimeout(resolve, 1500))

    // Closed by default, with no way in but a summary: Summarise at the pane's foot, under the
    // result's scrolling part, and no chat button (owner, 2026-11-23, plan 12, P12D-2).
    const closed = await page.run(`(() => {
      const pane = document.querySelector('aside${PANE}'), button = pane.querySelector('[data-summary-action]'), card = pane.querySelector('[data-pane-scroll]').parentElement
      const scroll = pane.querySelector('[data-pane-scroll]').getBoundingClientRect(), at = button?.getBoundingClientRect()
      return { panel: !!document.querySelector('[data-plot-chat]'), chatButton: !!pane.querySelector('[data-plot-chat-open]'), words: button?.textContent.trim(),
        foot: !!at && card.contains(button) && at.top >= scroll.bottom - 1 && at.bottom <= card.getBoundingClientRect().bottom + 1 }
    })()`)
    assert.deepEqual(closed, { panel: false, chatButton: false, words: 'Summarise', foot: true }, 'the chat starts closed, with Summarise at the foot and no chat button')
    if (SHOTS) await page.shot(path.join(SHOTS, 'chat-closed-1440.png'))
    console.log('ok   closed by default: Summarise at the foot of the result pane, no chat button before a summary')

    // Summarised, the button reads Chat more; pressed, the panel opens under the result, the
    // keyboard in its typing box.
    await page.run(`document.querySelector('${PANE} [data-summary-action]').click()`)
    await page.wait(`document.querySelector('${PANE} [data-summary-action]').textContent.trim() === 'Chat more'`)
    await page.run(`document.querySelector('${PANE} [data-summary-action]').click()`)
    await page.wait(`document.activeElement === document.querySelector('${PANE} [data-plot-chat] input')`)
    const panel = await page.run(`(() => {
      const chat = document.querySelector('${PANE} [data-plot-chat]')
      return { title: chat.querySelector('h2').textContent, close: chat.querySelector('button[aria-label="Close the chat"]') !== null,
        trying: chat.innerText.includes('Try asking'), questions: [...chat.querySelectorAll('[data-chat-suggestion]')].map(b => b.textContent),
        buttons: [...chat.querySelectorAll('button')].map(b => b.getAttribute('aria-label') || b.textContent.trim()),
        usage: /% used|new chat|history/i.test(chat.innerText) }
    })()`)
    assert.deepEqual(panel, {
      title: 'Ask about this plot', close: true, trying: true,
      questions: ['What do the maps show?', 'Where do these figures come from?'],
      buttons: ['Minimise the chat', 'Expand the chat', 'Close the chat', 'What do the maps show?', 'Where do these figures come from?', 'Send plot question'],
      usage: false,
    }, 'the panel holds its header, two "Try asking" questions and the typing box, and nothing else')
    if (SHOTS) await page.shot(path.join(SHOTS, 'chat-empty-1440.png'))
    console.log('ok   opened: header with close, two "Try asking" questions, the keyboard in the typing box')

    // Two cards in one column: the button was in the result's card; the opened chat is under that
    // card, not inside it (owner, 2026-11-23, review R42).
    const cards = await page.run(`(() => {
      const card = document.querySelector('aside${PANE} [data-pane-scroll]').parentElement, chat = document.querySelector('aside${PANE} [data-plot-chat]')
      const a = card.getBoundingClientRect(), b = chat.getBoundingClientRect()
      return { inside: card.contains(chat), under: b.top >= a.bottom + 4, sameColumn: Math.abs(a.left - b.left) <= 1 && Math.abs(a.right - b.right) <= 1 }
    })()`)
    assert.deepEqual(cards, { inside: false, under: true, sameColumn: true }, `the chat is a card of its own under the result's: ${JSON.stringify(cards)}`)
    console.log("ok   the opened chat is a card of its own under the result's card, in the same column")

    // A conversation long enough to scroll; the result and the chat each scroll on their own.
    await page.run(`document.querySelector('[data-chat-suggestion]').click()`)
    for (const question of ['How much loss in 2023?', 'Where do these figures come from?', 'How big is the plot?', 'What about 2022?', 'And 2024?']) {
      await page.run(ask(question))
    }
    await page.wait(`document.querySelectorAll('${PANE} [data-plot-chat] ol > li').length === 6`)
    const scrolling = await page.run(`(() => {
      const log = document.querySelector('${PANE} [data-plot-chat] ol'), result = document.querySelector('${PANE} [data-pane-scroll]')
      result.scrollTop = 0
      const before = log.scrollTop
      result.scrollTop = 99999
      return { logScrolls: log.scrollHeight > log.clientHeight, logAtEnd: log.scrollTop + log.clientHeight >= log.scrollHeight - 2,
        resultScrolls: result.scrollHeight > result.clientHeight, logUnmoved: log.scrollTop === before }
    })()`)
    assert.deepEqual(scrolling, { logScrolls: true, logAtEnd: true, resultScrolls: true, logUnmoved: true }, 'the result and the chat scroll on their own')
    console.log('ok   the result and the conversation each scroll on their own; the latest reply is in view')

    for (const width of [768, 1024, 1440, 1920]) {
      await page.resize(width, 900)
      await page.wait(`innerWidth === ${width} && !!document.querySelector('aside${PANE} [data-plot-chat] input')`)
      const layout = await page.run(split)
      assert.ok(layout.under && layout.boxInView && !layout.overflow && layout.share > 0.5 && layout.share < 0.7,
        `the chat stacks under the result about 55/45 at ${width}px: ${JSON.stringify(layout)}`)
      if (SHOTS) await page.shot(path.join(SHOTS, `chat-open-${width}.png`))
      console.log(`ok   at ${width}: the chat under the result, ${Math.round(layout.share * 100)}/${Math.round(100 - layout.share * 100)}, its typing box in view`)
    }

    // A short window, as a laptop's: the result keeps a readable share above the chat (review T9R-3).
    for (const [width, height] of [[1280, 650], [1024, 600]]) {
      await page.resize(width, height)
      await page.wait(`innerHeight === ${height} && !!document.querySelector('aside${PANE} [data-plot-chat] input')`)
      const layout = await page.run(split)
      /* In a window this short the chat sits at its 17rem floor and the action row stays at the
       * result's foot, so the result may fall just under half (owner, review of PR #50). */
      assert.ok(layout.under && layout.boxInView && !layout.overflow && layout.share > 0.45,
        `the result keeps its share in a ${width}x${height} window: ${JSON.stringify(layout)}`)
      console.log(`ok   in a ${width}x${height} window the result keeps ${Math.round(layout.share * 100)}%, the typing box in view`)
    }
    await page.resize(1440, 900)

    // Closed again: the button comes back with the keyboard on it; opened, the conversation is there.
    await page.run(`document.querySelector('${PANE} button[aria-label="Close the chat"]').click()`)
    await page.wait(`!document.querySelector('[data-plot-chat]') && document.activeElement === document.querySelector('[data-summary-action]')`)
    await page.run(`document.querySelector('[data-summary-action]').click()`)
    await page.wait(`document.querySelectorAll('${PANE} [data-plot-chat] ol > li').length === 6`)
    console.log('ok   closing puts the keyboard on the button, and opening again keeps the conversation')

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

    // Minimise folds a card to its row of buttons and the other takes the column; Restore opens it
    // again (owner, 2026-11-23). Each card's own.
    const heights = `(() => { const pane = document.querySelector('aside${PANE}'), scroll = pane.querySelector('[data-pane-scroll]'), chat = pane.querySelector('[data-plot-chat]')
      return { result: scroll.offsetHeight, chat: chat.offsetHeight, typing: !!chat.querySelector('input') } })()`
    const open = await page.run(heights)
    await page.run(`document.querySelector('${PANE} [data-chat-minimise]').click()`)
    await page.wait(`!document.querySelector('${PANE} [data-plot-chat] input')`)
    const chatFolded = await page.run(heights)
    assert.ok(chatFolded.chat < 60 && chatFolded.result > open.result, `a minimised chat keeps its header and gives the result the room: ${JSON.stringify({ open, chatFolded })}`)
    // Closed while minimised and opened again, the chat arrives whole (review CR-3).
    await page.run(`document.querySelector('${PANE} [data-plot-chat] button[aria-label="Close the chat"]').click()`)
    await page.wait(`!document.querySelector('[data-plot-chat]')`)
    await page.run(`document.querySelector('[data-summary-action]').click()`)
    await page.wait(`!!document.querySelector('${PANE} [data-plot-chat] input')`)
    await page.run(`document.querySelector('aside${PANE} [data-minimise]').click()`)
    await page.wait(`document.querySelector('aside${PANE} [data-pane-scroll]').offsetHeight === 0`)
    const resultFolded = await page.run(heights)
    assert.ok(resultFolded.typing && resultFolded.chat > open.chat, `a minimised result gives the chat the column: ${JSON.stringify({ open, resultFolded })}`)
    // Its row names what it holds (owner, 2026-11-23).
    assert.equal(await page.run(`document.querySelector('aside${PANE} [data-pane-title]')?.textContent`), 'Plot evidence', 'a minimised result names itself')
    // The title and buttons sit in the folded card's middle, not low in it (owner, 2026-11-23).
    const offCentre = await page.run(`(() => { const button = document.querySelector('aside${PANE} [data-minimise]'), card = button.closest('[data-minimised]').getBoundingClientRect(),
      title = document.querySelector('aside${PANE} [data-pane-title]').getBoundingClientRect(), b = button.getBoundingClientRect(), mid = r => (r.top + r.bottom) / 2
      return [mid(b) - mid(card), mid(title) - mid(card)].map(Math.abs) })()`)
    assert.ok(offCentre.every(gap => gap <= 1), `a minimised result's title and buttons sit in its middle: ${JSON.stringify(offCentre)}`)
    if (SHOTS) await page.shot(path.join(SHOTS, 'chat-result-minimised-1440.png'))
    await page.run(`document.querySelector('aside${PANE} [data-minimise]').click()`)
    await page.wait(`document.querySelector('aside${PANE} [data-pane-scroll]').offsetHeight > 0`)
    // Restored, the title stays on the buttons' line, as every window's does (plan 12, P12-12).
    const titleLine = await page.run(`(() => { const t = document.querySelector('aside${PANE} [data-pane-title]').getBoundingClientRect(), b = document.querySelector('aside${PANE} [data-minimise]').getBoundingClientRect(), mid = r => (r.top + r.bottom) / 2
      return Math.abs(mid(t) - mid(b)) })()`)
    assert.ok(titleLine <= 1, `restored, the result's title is off its buttons' line by ${titleLine}px`)
    assert.equal(await page.run(`[...document.querySelectorAll('aside${PANE} [data-pane-scroll] h2')].some((h) => h.textContent === 'Plot evidence')`), false, 'the title is said again in the body')
    console.log('ok   Minimise folds the chat or the result to its buttons, the other takes the column, Restore opens it')

    // A phone: the same chat, inside the result's sheet, the conversation kept. Minimised on the
    // desktop first: the sheet has nothing to fold beside, so there it opens whole (review RV2).
    await page.run(`document.querySelector('${PANE} [data-chat-minimise]').click()`)
    await page.wait(`!document.querySelector('${PANE} [data-plot-chat] input')`)
    await page.resize(390, 844)
    await page.wait(`document.querySelector('dialog[data-sheet]')?.open && document.querySelectorAll('dialog[data-sheet] [data-plot-chat] ol > li').length === 7`)
    assert.equal(await page.run(`document.querySelector('dialog[data-sheet] [data-pane-title]')?.textContent`), 'Plot evidence', 'the phone sheet names itself in its header (plan 12)')
    // The sheet rises in; measured once it has landed.
    await page.run(`Promise.allSettled(document.querySelector('dialog[data-sheet]').getAnimations().map(a => a.finished))`)
    const phone = await page.run(`(() => {
      const sheet = document.querySelector('dialog[data-sheet]'), rect = el => el.getBoundingClientRect()
      const scroll = rect(sheet.querySelector('[data-pane-scroll]')), chat = rect(sheet.querySelector('[data-plot-chat]')), box = rect(sheet.querySelector('[data-plot-chat] input'))
      return { under: chat.top >= scroll.bottom - 1, boxInView: box.bottom <= innerHeight + 1 && box.top >= 0 && rect(sheet).bottom <= innerHeight + 1,
        share: scroll.height / (scroll.height + chat.height), overflow: document.documentElement.scrollWidth > innerWidth,
        box: [Math.round(box.top), Math.round(box.bottom)], sheet: [Math.round(rect(sheet).top), Math.round(rect(sheet).bottom)], height: innerHeight }
    })()`)
    /* The phone's sheet is as tight as a short window: at least 45% (owner, review of PR #50). */
    assert.ok(phone.under && phone.boxInView && !phone.overflow && phone.share > 0.45 && phone.share < 0.7, `the chat sits inside the phone's sheet: ${JSON.stringify(phone)}`)
    assert.equal(await page.run(`!!document.querySelector('dialog[data-sheet] [data-chat-minimise]')`), false, 'no Minimise in the phone\'s sheet')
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
    // Signed in, a reply also carries Explain, so the opened tile can push the number under the
    // chat's header: brought back into view first, as a person scrolls to it.
    await page.run(`document.querySelector('dialog[data-sheet] [data-chat-source-touch=hansen] button').scrollIntoView({ block: 'center' })`)
    await page.press(...await page.run(`(() => { const r = document.querySelector('dialog[data-sheet] [data-chat-source-touch=hansen] button').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })()`))
    await page.wait(`!document.querySelector('dialog[data-sheet] [data-chat-source-note=hansen]')`)
    await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: false })
    console.log('ok   on a touch screen a reply\'s map number opens a tile with the map\'s name and link, and shuts again')
    await page.run(`document.querySelector('dialog[data-sheet] button[aria-label="Close the chat"]').click()`)
    await page.wait(`!!document.querySelector('dialog[data-sheet] [data-summary-action]')`)
    if (SHOTS) await page.shot(path.join(SHOTS, 'chat-closed-390.png'))
    assert.deepEqual(await page.run('window.__errors'), [], 'no script error')
    console.log('ok   on a phone the chat opens and closes inside the result\'s sheet, the conversation kept')
  }, { port: 9387, width: 1440, height: 900 })
}, { port: 3187 })
} finally {
  await endAccount?.()
}
