/**
 * PURPOSE
 *
 *   Checks, in a real browser, that a plot's chat waits behind its "Ask about this plot" button at
 *   the foot of the result's card, and that pressed it opens under the result in the same column,
 *   a card of its own (owner, 2026-11-23), about 60/40, with its typing box in view (plan 10,
 *   task 9). Closing and opening it again keeps the
 *   conversation, and on a phone the same button opens it inside the result's sheet.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/chat-button-browser.mjs [folder for pictures]
 *   - The lookup's answer is made up (./fixtures/plot-answer.mjs), so no live map is asked.
 *   - Checks closed by default, the button at the pane's foot, opening (the keyboard lands in the
 *     typing box), the header, the "Try asking" questions and nothing of Odyss's history, new
 *     chat or usage bar, the stacked 60/40 split at 768, 1024, 1440 and 1920 wide, the result's
 *     share in a short window (1280 by 650, 1024 by 600), each part scrolling on its own, closing (the keyboard back on the button) and the conversation kept,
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

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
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

    // Closed by default: one button at the pane's foot, under the result's scrolling part.
    const closed = await page.run(`(() => {
      const pane = document.querySelector('aside${PANE}'), button = pane.querySelector('[data-plot-chat-open]'), card = pane.querySelector('[data-pane-scroll]').parentElement
      const scroll = pane.querySelector('[data-pane-scroll]').getBoundingClientRect(), at = button?.getBoundingClientRect()
      return { panel: !!document.querySelector('[data-plot-chat]'), words: button?.textContent.trim(),
        foot: !!at && card.contains(button) && at.top >= scroll.bottom - 1 && at.bottom <= card.getBoundingClientRect().bottom + 1,
        expanded: button?.getAttribute('aria-expanded') }
    })()`)
    assert.deepEqual(closed, { panel: false, words: 'Ask about this plot', foot: true, expanded: 'false' }, 'the chat starts closed, as its button at the foot')
    if (SHOTS) await page.shot(path.join(SHOTS, 'chat-closed-1440.png'))
    console.log('ok   closed by default: "Ask about this plot" at the foot of the result pane')

    // Opened: the panel under the result, the keyboard in its typing box.
    await page.run(`document.querySelector('[data-plot-chat-open]').click()`)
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
      buttons: ['Close the chat', 'What do the maps show?', 'Where do these figures come from?', 'Send plot question'],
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
        `the chat stacks under the result about 60/40 at ${width}px: ${JSON.stringify(layout)}`)
      if (SHOTS) await page.shot(path.join(SHOTS, `chat-open-${width}.png`))
      console.log(`ok   at ${width}: the chat under the result, ${Math.round(layout.share * 100)}/${Math.round(100 - layout.share * 100)}, its typing box in view`)
    }

    // A short window, as a laptop's: the result keeps a readable share above the chat (review T9R-3).
    for (const [width, height] of [[1280, 650], [1024, 600]]) {
      await page.resize(width, height)
      await page.wait(`innerHeight === ${height} && !!document.querySelector('aside${PANE} [data-plot-chat] input')`)
      const layout = await page.run(split)
      assert.ok(layout.under && layout.boxInView && !layout.overflow && layout.share > 0.5,
        `the result keeps its share in a ${width}x${height} window: ${JSON.stringify(layout)}`)
      console.log(`ok   in a ${width}x${height} window the result keeps ${Math.round(layout.share * 100)}%, the typing box in view`)
    }
    await page.resize(1440, 900)

    // Closed again: the button comes back with the keyboard on it; opened, the conversation is there.
    await page.run(`document.querySelector('${PANE} button[aria-label="Close the chat"]').click()`)
    await page.wait(`!document.querySelector('[data-plot-chat]') && document.activeElement === document.querySelector('[data-plot-chat-open]')`)
    await page.run(`document.querySelector('[data-plot-chat-open]').click()`)
    await page.wait(`document.querySelectorAll('${PANE} [data-plot-chat] ol > li').length === 6`)
    console.log('ok   closing puts the keyboard on the button, and opening again keeps the conversation')

    // A phone: the same chat, inside the result's sheet, the conversation kept.
    await page.resize(390, 844)
    await page.wait(`document.querySelector('dialog[data-sheet]')?.open && document.querySelectorAll('dialog[data-sheet] [data-plot-chat] ol > li').length === 6`)
    // The sheet rises in; measured once it has landed.
    await page.run(`Promise.allSettled(document.querySelector('dialog[data-sheet]').getAnimations().map(a => a.finished))`)
    const phone = await page.run(`(() => {
      const sheet = document.querySelector('dialog[data-sheet]'), rect = el => el.getBoundingClientRect()
      const scroll = rect(sheet.querySelector('[data-pane-scroll]')), chat = rect(sheet.querySelector('[data-plot-chat]')), box = rect(sheet.querySelector('[data-plot-chat] input'))
      return { under: chat.top >= scroll.bottom - 1, boxInView: box.bottom <= innerHeight + 1 && box.top >= 0 && rect(sheet).bottom <= innerHeight + 1,
        share: scroll.height / (scroll.height + chat.height), overflow: document.documentElement.scrollWidth > innerWidth,
        box: [Math.round(box.top), Math.round(box.bottom)], sheet: [Math.round(rect(sheet).top), Math.round(rect(sheet).bottom)], height: innerHeight }
    })()`)
    assert.ok(phone.under && phone.boxInView && !phone.overflow && phone.share > 0.5 && phone.share < 0.7, `the chat sits inside the phone's sheet: ${JSON.stringify(phone)}`)
    if (SHOTS) await page.shot(path.join(SHOTS, 'chat-open-390.png'))
    await page.run(`document.querySelector('dialog[data-sheet] button[aria-label="Close the chat"]').click()`)
    await page.wait(`!!document.querySelector('dialog[data-sheet] [data-plot-chat-open]')`)
    if (SHOTS) await page.shot(path.join(SHOTS, 'chat-closed-390.png'))
    assert.deepEqual(await page.run('window.__errors'), [], 'no script error')
    console.log('ok   on a phone the chat opens and closes inside the result\'s sheet, the conversation kept')
  }, { port: 9387, width: 1440, height: 900 })
}, { port: 3187 })
