/**
 * PURPOSE
 *
 *   Checks, in a real browser, that the Settings page reads in order: for a guest and for a
 *   signed-in person, as the window over the lookup and as a page of its own, wide and narrow.
 *   Every action is sized to its own words, a row that opens a page is a plain link, the palette
 *   chooser stays hidden, and the change-password form keeps what was typed when the current
 *   password is wrong.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`:
 *     node --env-file=.env.local scripts/settings-layout-browser.mjs [folder for pictures]
 *   - Signs up a throwaway account on the development database and deletes it at the end. The
 *     password change's answers are fixtures, so no password is really changed.
 *   - Checks: no palette chooser; five actions, none stretched past its words, and the three that
 *     open a page drawn as links, not buttons (owner, 2026-12-13); a wrong current password shows
 *     the error and keeps the new one; a right one closes the form; no sideways scroll at 390 wide.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The password route is paused through the DevTools Fetch domain: the first call answers
 *   INVALID_PASSWORD, the second succeeds. Not in `npm test`: it needs a build and Chrome.
 *
 * → ../src/components/Settings.tsx, ../src/components/settings-looks.ts,
 *   ../src/components/ChangePassword.tsx, ./dev-account.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { deleteAccount, requireDevelopmentDatabase, signUp, throwawayAccount } from './dev-account.mjs'

requireDevelopmentDatabase()
const SHOTS = process.argv[2]
const account = throwawayAccount('settings')
const has = (selector) => `!!document.querySelector(${JSON.stringify(selector)})`
const ACTIONS = ['My plots', 'Privacy', 'Change password', 'Sign out', 'Delete account']
/* The actions that only open a page: plain links, with no button's edge. */
const LINKS = ['My plots', 'Privacy', 'Delete account']

let made = false
try {
  await withServer((origin) => withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    const shot = async (name) => { if (SHOTS) await page.shot(path.join(SHOTS, name)) }

    /* A guest: Settings as a page, with no palette chooser. */
    await page.go(origin + '/settings')
    await page.wait(has('[data-settings]'))
    assert.equal(await page.run(has('.palette-choices')), false, 'the palette chooser stays hidden')
    await shot('guest.png')

    /* Signed in, as the window over the lookup: every action sized to its words, links as links. */
    assert.equal(await signUp(page, account), 200)
    made = true
    await page.go(origin + '/lookup')
    await page.run(`document.querySelector('[data-rail] a[href="/settings"]').click()`)
    await page.wait(has('dialog:modal [data-settings]'))
    const actions = await page.run(`(() => {
      const labels = ${JSON.stringify(ACTIONS)}
      return [...document.querySelectorAll('[data-settings] a, [data-settings] button')]
        .filter((e) => labels.includes(e.getAttribute('aria-label') || e.textContent.trim()))
        .map((e) => {
          const width = e.getBoundingClientRect().width
          e.style.setProperty('width', 'max-content')
          const words = e.getBoundingClientRect().width
          e.style.removeProperty('width')
          const look = getComputedStyle(e)
          // Named as found: by its accessible name, since a busy button also holds its hidden busy words.
          return { name: e.getAttribute('aria-label') || e.textContent.trim(), stretched: width - words > 1, edged: parseFloat(look.borderTopWidth) > 0 }
        })
    })()`)
    assert.deepEqual(actions.map((a) => a.name).sort(), [...ACTIONS].sort())
    assert.deepEqual(actions.filter((a) => a.stretched).map((a) => a.name), [], 'an action stretched past its words')
    assert.deepEqual(actions.filter((a) => a.edged).map((a) => a.name).sort(), ACTIONS.filter((a) => !LINKS.includes(a)).sort(), 'only the buttons have an edge')
    await shot('account-modal.png')

    /* A wrong current password keeps what was typed; a right one closes the form. */
    await page.run(`document.querySelector('[aria-controls=change-password]').click()`)
    await page.wait(has('input[name=current]'))
    await page.run(`document.querySelector('input[name=current]').value = 'wrong password'; document.querySelector('input[name=next]').value = 'new password for test'`)
    await page.cdp('Fetch.enable', { patterns: [{ urlPattern: '*/api/auth/change-password', requestStage: 'Request' }] })
    let calls = 0
    page.on((message) => {
      if (message.method !== 'Fetch.requestPaused') return
      calls++
      void page.cdp('Fetch.fulfillRequest', {
        requestId: message.params.requestId,
        responseCode: calls === 1 ? 400 : 200,
        responseHeaders: [{ name: 'content-type', value: 'application/json' }],
        body: Buffer.from(JSON.stringify(calls === 1 ? { code: 'INVALID_PASSWORD' } : { status: true })).toString('base64'),
      })
    })
    await page.run(`document.querySelector('#change-password button[type=submit]').click()`)
    await page.wait(has('#change-password [role=alert]'))
    assert.equal(await page.run(`document.querySelector('input[name=next]').value`), 'new password for test')
    await page.run(`document.querySelector('#change-password button[type=submit]').click()`)
    await page.wait(`document.querySelector('#change-password').hidden`)

    /* Narrow: no sideways scroll. Then Settings as a page of its own. */
    await page.resize(390, 844)
    await shot('account-mobile.png')
    assert.equal(await page.run('document.documentElement.scrollWidth <= innerWidth'), true)
    await page.key('Escape')
    await page.wait('!document.querySelector("dialog:modal")')
    await page.go(origin + '/settings')
    assert.equal(await page.run(has('[data-settings]')), true)
    assert.deepEqual(await page.run('window.__errors'), [])
    console.log('PASS settings alignment, guest/account, modal/full page, password error/retry, narrow layout')
  }, { port: 9471 }), { port: 3271 })
} finally {
  if (made) await deleteAccount(account.email)
}
