/**
 * PURPOSE
 *
 *   Checks, in a real browser, that a plot result works in the lookup's one layout from 768 pixels
 *   wide, the map in the middle and the result on its right (plan 10, P10D-3): at 768 (the tablet's
 *   grid) and at 1024, 1440 and 1920 (the desktop's), and that the plot and its conversation survive switching to Draw on map and
 *   shrinking to a phone.
 *
 * SUMMARY
 *
 *   - Runs against a production build, with one fixed plot answer, so it needs no outside map.
 *   - Since plan 12 the chat waits for a summary, which needs an account, so every run signs in a
 *     throwaway account on the local development branch and deletes it at the end (plan 13, task
 *     5). The summary is made up unless --live; a chat question sends nothing to the AI either way.
 *     The signed-out line under a result that this check once read is gone: since plan 11, Save
 *     and Summarise ask a guest to sign in when pressed.
 *     With --live, the summary is real and Explain is pressed once for a real AI answer.
 *   - Not part of npm test: run it by hand after npm run build.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   withAccount
 *     Refuses to make an account unless /setup-check reports the local database labels, so no run
 *     can touch production.
 *   window.plotRequests
 *     Every /api/ai body the page sent, so the check can prove only the fixed note keys left.
 *
 * → ../src/components/PlotChat.tsx, ../src/components/Workspace.tsx, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { withChrome, withServer } from './shoot.mjs'

const ring = [[-63.06, -7.62], [-63.058, -7.62], [-63.058, -7.618], [-63.06, -7.618], [-63.06, -7.62]]
const file = JSON.stringify({ type: 'Polygon', coordinates: [ring] })
const source = { name: 'Fixture source', link: 'https://example.org/source', version: '1', date: '2025' }
const answer = {
  at: '2026-11-20T10:00:00Z',
  plot: { name: 'KP04', hectares: 3.98, polygons: [[ring]] },
  gfc2020: { label: 'Evidence for this plot', value: { forest: .93, notForest: .07, notCovered: 0 }, source },
  hansen: { label: 'Evidence for this plot', value: { years: [{ year: 2023, hectares: 3.98 }], notCovered: 0 }, source },
}

// Every run uses a disposable account on the local development branch; --live adds real provider calls.
// The /setup-check label below proves the local branch, so this script reads no database address (review R33-S7).
const live = process.argv.includes('--live')
async function withAccount(page, base, check) {
  const email = `plot-chat-${randomUUID()}@example.invalid`
  const password = randomBytes(20).toString('hex')
  await page.go(base + '/setup-check')
  await page.wait("document.querySelector('[data-labels]')", { timeout: 30_000 })
  assert.equal(await page.run("document.querySelector('[data-labels]').dataset.labels"), 'local', 'live check requires the local database branch')
  const accountRequest = (action, data) => page.run(`fetch('/api/auth/${action}', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(${JSON.stringify(data)})
  }).then(response => response.status)`)
  assert.equal(await accountRequest('sign-up/email', { email, password, name: 'Plot chat verification' }), 200)
  try { await check() } finally { assert.equal(await accountRequest('delete-user', { password }), 200) }
}

await withServer(async (base) => {
  await withChrome(async (page) => withAccount(page, base, async () => {
    // The page opens as a start page with no map; the lookup below opens the map.
    await page.go(`${base}/lookup`)
    await page.wait("document.querySelector('main[data-start] form[data-intake]')")
    const chooseWay = (way) => page.run(`document.querySelector('input[name=way][value=${way}]').click()`)
    const dimensions = () => page.run(`(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect()
      const map = rect('.area-map:not([hidden])'), pane = rect('[data-result-pane]')
      return { beside: pane.left >= map.right - 1,
        mapWidth: map.width, overflow: document.documentElement.scrollWidth > innerWidth,
        toolbarClear: (() => {
          // Since plan 11 the drawing tools float inside the map under Draw on map, clear of the way
          // switch; this is read under Draw, so tools that are missing fail (plan 13, P13-D7).
          const strip = document.querySelector('[data-draw-toolbar]')
          if (!strip?.offsetWidth) return false
          const tools = strip.getBoundingClientRect()
          return tools.left >= map.left && tools.right <= map.right && tools.height <= 40
        })() }
    })()`)
    // One layout: no switch, no attribute naming a layout, no top navigation (P10D-3).
    assert.deepEqual(await page.run(`[document.querySelector('input[name=lookup-layout]'), document.querySelector('main').dataset.lookupView ?? null, document.querySelector('.lookup-top-nav')]`), [null, null, null])
    await page.run(`(() => {
      window.lookupRequests = 0
      window.plotRequests = []
      const originalFetch = window.fetch.bind(window)
      window.fetch = (url, init) => {
        if (typeof url === 'string' && url === '/api/lookup') {
          window.lookupRequests++
          if (JSON.parse(init.body).save) return Promise.resolve(Response.json({
            ...${JSON.stringify(answer)}, at: '2026-11-20T11:00:00Z',
            saved: { name: 'Saved fixture', plotId: 'fixture' },
          }))
          return Promise.resolve(Response.json(${JSON.stringify(answer)}))
        }
        // The chat's usage ring reads /api/ai with a plain GET; only a request with a body asks the AI.
        if (url === '/api/ai' && init?.body) {
          const body = JSON.parse(init.body)
          window.plotRequests.push(body)
          // Without --live the summary is made up, so the run spends nothing (plan 13, task 5).
          if (!${live} && body.job === 'summary') return Promise.resolve(Response.json({ text: 'The maps show forest and tree loss.', label: 'AI-generated by fixture' }))
        }
        return originalFetch(url, init)
      }
    })()`)
    // The box takes the File way's name only once File is chosen, so it is filled a step later.
    await chooseWay('file')
    await page.run(`(() => {
      const box = document.querySelector('textarea[name=geojson]')
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(file)})
      box.dispatchEvent(new Event('input', { bubbles: true }))
    })()`)
    await page.run("document.querySelector('textarea[name=geojson]').form.requestSubmit()")
    await page.wait("document.querySelector('[data-plot-answer]')")
    await page.wait("document.querySelector('main:not([data-start]) [data-plot-map] canvas')", { timeout: 30_000 })
    assert.equal((await dimensions()).beside, true)
    // The chat starts closed and waits for a summary, whose button then reads Chat more and opens
    // it in the pane (plan 10, task 9; plan 12, P12D-2).
    assert.equal(await page.run("document.querySelector('[data-plot-chat]')"), null, 'the chat starts closed')
    const action = "document.querySelector('aside[data-result-pane] [data-summary-action]')"
    await page.run(`${action}.click()`)
    await page.wait(`${action}.textContent.trim() === 'Chat more'`, { timeout: 35_000 })
    await page.run(`${action}.click()`)
    await page.wait("document.querySelector('aside[data-result-pane] [data-plot-chat]')")
    await page.run("document.querySelector('[data-plot-chat] [data-chat-suggestion]').click()")
    await page.wait("document.querySelector('[aria-label=\"Plot conversation\"]')?.innerText.includes('3.98 ha')")
    assert.equal(await page.run("document.querySelectorAll('[data-plot-chat] ol a').length"), 2)
    // Asking sends nothing: the AI is asked only for the summary and when Explain is pressed (review R33-W2).
    assert.deepEqual(await page.run('window.plotRequests.map(request => request.job)'), ['summary'], 'a question alone never asks the AI')
    if (live) {
      await page.run("document.querySelector('[data-plot-chat-explain]').click()")
      await page.wait("document.querySelector('[data-plot-chat] ol')?.textContent.includes('AI-generated by')", { timeout: 35_000 })
      assert.deepEqual(await page.run("window.plotRequests.filter(request => request.job === 'plot-chat').map(request => request.input)"), [['baseline', 'loss']])
      console.log('Real signed-in provider response rendered and cited. The provider input contained only evidence categories.')
    } else {
      assert.ok(await page.run("document.querySelector('[data-plot-chat-explain]') !== null"), 'signed in, the chat offers Explain')
    }
    if (process.env.LOOKUP_REVIEW_SCREENSHOT) await page.shot(process.env.LOOKUP_REVIEW_SCREENSHOT)
    // Draw on map keeps the result and its conversation. Coordinates and File upload put the
    // result away and go back to the start page (owner, 2026-11-21): ./lookup-start-browser.mjs.
    await chooseWay('draw')
    await page.wait("document.querySelector('[data-plot-chat] ol')?.innerText.includes('3.98 ha')")
    assert.equal((await dimensions()).beside, true)
    assert.equal(await page.run("document.querySelector('[data-plot-answer]').innerText.includes('93%')"), true)
    assert.equal(await page.run("document.querySelector('[data-plot-answer]').innerText.includes('Tree-cover loss since 2021')"), true)
    // Each map's box holds its figure, its label and its source's button (review R35-W6), and the
    // "evidence" line is kept for a screen reader without being drawn (review R35-W2).
    assert.deepEqual(await page.run(`[...document.querySelectorAll('[data-plot-answer] [data-line]')].map(line => {
      const box = line.querySelector(':scope > div:has(> strong)')
      const head = line.firstElementChild.getBoundingClientRect()
      return [line.dataset.line, box.querySelector('strong').innerText, !!box.querySelector('[data-label]'),
        !!box.querySelector('[data-source] button'), head.width <= 1 && head.height <= 1, line.firstElementChild.textContent]
    })`), [['gfc2020', '93%', true, true, true, 'Evidence for this plot'], ['hansen', '3.98 ha', true, true, true, 'Evidence for this plot']])
    // The page fits at every desktop width: the result beside the map, the map keeping room, the
    // drawing tools clear of the way switch, and nothing wider than the window.
    for (const width of [768, 1024, 1440, 1920]) {
      await page.resize(width, 900)
      await page.wait(`innerWidth === ${width} && !!document.querySelector('aside[data-result-pane]')`)
      const bounds = await dimensions()
      assert.ok(bounds.beside && bounds.mapWidth >= 200 && bounds.toolbarClear && !bounds.overflow,
        `the page fits at ${width}px: ${JSON.stringify(bounds)}`)
    }
    await page.resize(390, 844)
    await page.wait("document.querySelector('dialog[data-sheet]')?.open")
    await page.wait("document.querySelector('dialog[data-sheet] [data-plot-chat] ol')?.innerText.includes('3.98 ha')")
    assert.equal(await page.run('window.lookupRequests'), 1)
    if (live) {
      await page.run("document.querySelector('[data-save-plot=form]').requestSubmit()")
      await page.wait("document.querySelector('[data-save-plot=saved]')")
      assert.equal(await page.run("document.querySelector('[data-plot-chat] ol')"), null, 'saving a new reading clears the previous conversation')
    }
    // The pasted file is still in the File way's box, which Draw does not show. Choosing File
    // puts the result away, so it is read back last.
    await chooseWay('file')
    await page.wait("document.querySelector('form[data-intake=file] textarea[name=geojson]')")
    assert.equal(await page.run("document.querySelector('textarea[name=geojson]').value"), file)
    console.log('One desktop layout at 768, 1024, 1440 and 1920, plot state and phone sheet verified.')
  }), { port: live ? 9735 : 9728, width: 1440, height: 900 })
}, { port: live ? 3735 : 3728 })
