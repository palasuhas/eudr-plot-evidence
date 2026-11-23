/**
 * PURPOSE
 *
 *   Checks, in a real browser, the window that names a plot before saving it: it asks a signed-out
 *   person to sign in first, keeps the name through a cancel and a failure, refuses an empty name,
 *   sends one save however often Save is pressed, says that saving clears the summary and chat,
 *   and shows "Saved as" afterwards, on a phone and on a desktop alike.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`:
 *     node --env-file=.env.local scripts/save-dialog-browser.mjs [folder for pictures]
 *   - Save replies are fixtures, so nothing is written to the database but the throwaway account,
 *     which is deleted at the end. Storing a plot for real is saved-plots-browser.mjs's check.
 *   - The sign-in window stays above the phone's result sheet, and the naming window keeps the
 *     keyboard when the window narrows.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   A save returns the result with a new `at`, so the summary made before it must go (L10) while
 *   "Saved as" must outlast that change and the move between the pane and the phone's sheet.
 *   `saves` counts save requests; `fail` makes the first fail; `hold` keeps one unanswered.
 *   Not in `npm test`: it needs a build and Chrome.
 *
 * → ../src/components/SavePlot.tsx, ../src/components/Workspace.tsx Sheet, ./dev-account.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { FIXTURE } from './fixtures/plot-answer.mjs'
import { deleteAccount, requireDevelopmentDatabase, signUp, throwawayAccount } from './dev-account.mjs'

requireDevelopmentDatabase()
const SHOTS = process.argv[2]
const account = throwawayAccount('save')
const PLOT = '-9.9,-63\n-9.9,-62.991\n-9.909,-62.991'
const has = (selector) => `!!document.querySelector(${JSON.stringify(selector)})`
const savedAnswer = (name) => ({ ...FIXTURE, at: '2026-11-23T12:00:00Z', saved: { plotId: 'fixture', resultId: 'fixture', name } })

let made = false
let saves = 0
let fail = true
let hold = false
let held = null
try {
  await withServer((origin) => withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    const reply = (requestId, body, status = 200) => page.cdp('Fetch.fulfillRequest', {
      requestId,
      responseCode: status,
      responseHeaders: [{ name: 'content-type', value: 'application/json' }],
      body: Buffer.from(JSON.stringify(body)).toString('base64'),
    })
    await page.cdp('Fetch.enable', { patterns: [{ urlPattern: '*/api/lookup', requestStage: 'Request' }, { urlPattern: '*/api/ai', requestStage: 'Request' }] })
    page.on((message) => {
      if (message.method !== 'Fetch.requestPaused') return
      const { requestId, request } = message.params
      if (request.url.endsWith('/api/ai')) return void reply(requestId, request.method === 'GET' ? { used: 0, limit: 20 } : { text: 'A summary.', label: 'AI fixture' })
      const data = JSON.parse(request.postData)
      if (!data.save) return void reply(requestId, FIXTURE)
      saves++
      if (hold) return void (held = { requestId, name: data.save.name })
      if (fail) {
        fail = false
        return void reply(requestId, { error: 'Save failed. Please retry.' }, 502)
      }
      void reply(requestId, savedAnswer(data.save.name))
    })
    const lookup = async () => {
      await page.go(origin + '/lookup')
      await page.run(`(() => {
        const box = document.querySelector('textarea')
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(PLOT)})
        box.dispatchEvent(new Event('input', { bubbles: true }))
      })()`)
      await page.run(`document.querySelector('[data-look-up]').click()`)
      await page.wait(has('[data-save-plot=open]'))
    }
    const open = () => page.run(`document.querySelector('[data-save-plot=open]').click()`)
    const name = (value) => page.run(`(() => {
      const box = document.querySelector('[data-save-dialog] input')
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, ${JSON.stringify(value)})
      box.dispatchEvent(new Event('input', { bubbles: true }))
    })()`)
    const submit = () => page.run(`document.querySelector('[data-save-dialog] form').requestSubmit()`)
    const focused = (selector) => page.run(`!!document.activeElement.closest(${JSON.stringify(selector)})`)

    /* Signed out: sign-in comes first, and stays above the phone's sheet. */
    await lookup()
    await open()
    await page.wait(has('dialog:modal [data-account-form]'))
    await page.run('document.querySelector("[data-account-form] input").focus()')
    await page.resize(390, 844)
    await page.wait(has('dialog[data-sheet]:modal'))
    assert.equal(await focused('[data-account-card]'), true, 'sign-in stays above the phone sheet')
    await page.key('Escape')
    await page.wait('!document.querySelector("[data-account-card]:modal")')
    await page.resize(1440, 900)
    assert.equal(saves, 0)

    /* Signing in opens the naming window, which keeps the keyboard and the name. */
    assert.equal(await signUp(page, account), 200)
    made = true
    await page.run(`fetch('/api/auth/sign-out', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })`)
    await lookup()
    await open()
    await page.wait(has('[data-account-form]'))
    await page.run(`(() => {
      const form = document.querySelector('[data-account-form]')
      form.email.value = ${JSON.stringify(account.email)}
      form.password.value = ${JSON.stringify(account.password)}
      form.querySelector('[type=submit]').click()
    })()`)
    await page.wait(has('[data-save-dialog]:modal'), { timeout: 30000 })
    assert.equal(await page.run('document.activeElement.name'), 'plot-name')
    assert.match(await page.run(`document.querySelector('[data-save-note]').textContent`), /clear/, 'the window says saving clears the summary and chat')
    await name('My farm')
    if (SHOTS) await page.shot(path.join(SHOTS, 'naming.png'))
    await page.resize(390, 844)
    await page.wait(has('dialog[data-sheet][open]'))
    assert.equal(await page.run('document.activeElement.name'), 'plot-name')
    assert.equal(await focused('[data-save-dialog]'), true)
    await page.resize(1440, 900)
    await page.key('Escape')
    await page.wait('!document.querySelector("[data-save-dialog]:modal")')
    assert.equal(saves, 0)
    await page.wait(`document.activeElement.dataset.savePlot === 'open'`)

    /* The name survives a cancel; an empty one cannot be sent; a failure keeps it. */
    await open()
    await page.wait(has('[data-save-dialog]:modal'))
    assert.equal(await page.run('document.querySelector("[data-save-dialog] input").value'), 'My farm')
    await name('   ')
    assert.equal(await page.run('document.querySelector("[data-save-dialog] button[type=submit]").disabled'), true)
    await name('My farm')
    await submit()
    await page.wait(has('[data-save-dialog] [role=alert]'))
    assert.equal(saves, 1)
    assert.equal(await page.run('document.querySelector("[data-save-dialog] input").value'), 'My farm')

    /* With a summary on screen: one save however often pressed, and Escape waits for it. */
    await page.key('Escape')
    await page.run(`document.querySelector('[data-summary-action]').click()`)
    await page.wait(has('[data-ai-text]'))
    await page.resize(390, 844)
    await page.wait(has('dialog[data-sheet] [data-save-plot=open]'))
    await open()
    await page.wait(has('[data-save-dialog]:modal'))
    hold = true
    await submit()
    await submit()
    await page.wait('document.querySelector("[data-save-dialog] button[type=submit]").disabled')
    assert.equal(saves, 2)
    await page.key('Escape')
    assert.equal(await page.run(has('[data-save-dialog]:modal')), true, 'Escape waits for the save')

    /* Saved: the summary of the first reading goes, "Saved as" stays across the resize. */
    await reply(held.requestId, savedAnswer(held.name))
    await page.wait(has('[data-save-plot=saved]'))
    assert.equal(await page.run(has('[data-ai-text]')), false)
    await page.resize(1440, 900)
    await page.wait(has('aside [data-save-plot=saved]'))
    assert.equal(await page.run(`document.querySelector('[data-summary-action]').textContent`), 'Summarise')
    if (SHOTS) await page.shot(path.join(SHOTS, 'saved.png'))
    assert.deepEqual(await page.run('window.__errors'), [])
    console.log('PASS save auth return, cancel/focus, name retention, empty name, failure/retry, one pending request, phone modal, save note, evidence revision and responsive confirmation')
  }, { port: 9468 }), { port: 3268 })
} finally {
  if (made) await deleteAccount(account.email)
}
