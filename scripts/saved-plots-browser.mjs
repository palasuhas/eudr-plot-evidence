/**
 * PURPOSE
 *
 *   Proves a person can use saved plots through the pages themselves, in a real browser: save a
 *   looked-up plot under a name, find it in My plots, open the saved result with its date and
 *   version, look it up again, and delete it. Signed out, Save asks to sign in first.
 *
 * SUMMARY
 *
 *   - Run: npm run build, then
 *     node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/saved-plots-browser.mjs
 *   - A sealed headless Chrome (scripts/shoot.mjs's withChrome) on a build it starts, against the
 *     database branch in .env.local. Signs up a throwaway account, which is deleted at the end.
 *   - Fails on any script error or refused script on the pages it opens.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The confirmation
 *     Both deletes ask in the app's own dialog (Confirm.tsx); the check presses Cancel first and
 *     sees nothing deleted, then the named action, so the refusal sits beside the success.
 *     It also deletes the account through /account the same way, which signs it out.
 *   The maps are the live ones
 *     The circle is plot-browser.mjs's: a 300 m circle in Rondônia.
 *
 * → ./saved-plots-check.mjs, ./sign-in-browser.mjs, ./shoot.mjs
 * → ../src/components/SavePlot.tsx, ../src/components/SavedPlot.tsx, ../src/app/plots/page.tsx
 */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import pg from 'pg'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { requireDevelopmentDatabase } from './dev-account.mjs'

requireDevelopmentDatabase(['AUTH_DATABASE_URL', 'APP_DATABASE_URL'])
const PORTS = { server: 3175, chrome: 9375 }
const email = `saved-${randomUUID()}@example.invalid`
let pageDeleted = false // set once the page's Delete my account has signed the visitor out
const password = randomBytes(18).toString('base64')
/** Types into the My plots search field the way a person does, so React sees it. */
const search = (text) => `(() => { const i = document.querySelector('[data-plot-search]');
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(text)});
  i.dispatchEvent(new Event('input', { bubbles: true })) })()`
/** In the open confirmation: Cancel is its first button and has the focus. */
const CANCEL_FIRST = '(() => { const d = document.querySelector("[data-confirm][open]"); return d.querySelector("button") === d.querySelector("[data-confirm-cancel]") && document.activeElement === d.querySelector("[data-confirm-cancel]") })()'
/** In the open confirmation: whether it shows a question, and its action button's words. */
const ASKED = '(() => { const d = document.querySelector("[data-confirm][open]"); return { question: d.querySelector("p").textContent.trim().length > 0, action: d.querySelector("[data-confirm-yes]").textContent.trim() } })()'
const railLinks = '[...document.querySelectorAll("[data-rail] a")].map(a => a.textContent.trim())'
/** A circle is one coordinate and a radius in the Coordinates box. React takes the typing in
 *  before "Look up" works, so the press waits for the reading under the box (review PR36 L10). */
const lookUpCircle = `(async () => {
  const set = (name, value) => { const box = document.querySelector('form[data-intake] [name=' + name + ']'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
  set('coordinates', '-9.9, -63.0'); set('radius', '300')
  while (document.querySelector('form[data-intake] [data-look-up]').disabled) await new Promise((resolve) => requestAnimationFrame(resolve))
  document.querySelector('form[data-intake] button[type=submit]').click()
})()`

try {
  await withServer(async (origin) => {
    await withChrome(async (page) => {
      await page.onNewDocument(WATCH_ERRORS)

      await page.go(`${origin}/sign-up`)
      await page.run(`(() => { const f = document.querySelector('[data-account-form]');
        f.email.value = ${JSON.stringify(email)}; f.password.value = ${JSON.stringify(password)};
        f.querySelector('button[type=submit]').click() })()`)
      await page.wait(`(document.querySelector("[data-rail] [data-account]")?.textContent ?? "").includes(${JSON.stringify(email)})`)
      assert.ok((await page.run(railLinks)).includes('My plots'), 'signed in, the rail offers My plots')
      console.log('ok   signed up; the rail offers My plots')

      await page.run(lookUpCircle)
      await page.wait('!!document.querySelector("[data-save-plot=open]")', { timeout: 60_000 })
      await page.run('document.querySelector("[data-save-plot=open]").click()')
      await page.wait('!!document.querySelector("[data-save-dialog]:modal")')
      await page.run(`(() => { const f = document.querySelector('[data-save-plot=form]');
        const input=f.querySelector('input[name=plot-name]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'Browser check plot');input.dispatchEvent(new Event('input',{bubbles:true})) })()`)
      await page.run('document.querySelector("[data-save-dialog] form").requestSubmit()')
      await page.wait('!!document.querySelector("[data-save-plot=saved]")', { timeout: 60_000 })
      const link = await page.run('document.querySelector("[data-save-plot=saved] a").getAttribute("href")')
      assert.match(link, /^\/plots\/[0-9a-f-]{36}$/, 'the saved line links to the plot')
      console.log('ok   Save plot saves it under a name and links to it')

      // DR3-3: the same place looked up again gets a fresh card, so the "Saved as" line is gone.
      await page.run(lookUpCircle)
      await page.wait('!!document.querySelector("[data-save-plot=open]") && !document.querySelector("[data-save-plot=saved]")', { timeout: 60_000 })
      console.log('ok   the same place looked up again shows a fresh result, without the last one\'s "Saved as" line')

      await page.go(`${origin}/plots`)
      await page.wait('!!document.querySelector("[data-plots]")')
      assert.equal(await page.run('document.querySelector("[data-plots]").dataset.plots'), '1', 'My plots lists one plot')
      assert.ok((await page.run('document.querySelector("[data-plots]").textContent')).includes('Browser check plot'), 'by its name')
      assert.ok(await page.run('!!document.querySelector("[data-saved-pane=empty]")'), 'beside it, an empty pane says what to do')
      console.log('ok   My plots lists it by name in a table, with an empty pane beside it')

      // The search field: a name that matches nothing hides the row, beside its own name finding it.
      await page.run(search('no such plot'))
      await page.wait('!document.querySelector("[data-plot-row]") && !!document.querySelector("[data-no-match]")')
      await page.run(search('browser CHECK'))
      await page.wait('document.querySelectorAll("[data-plot-row]").length === 1 && !document.querySelector("[data-no-match]")')
      console.log('ok   the search field hides a plot whose name does not match, and finds it by part of its name')

      // Choosing it opens its results in the pane, at its own address, with the table still there.
      await page.run('document.querySelector("[data-plot-row] a").click()')
      await page.wait('!!document.querySelector("[data-saved-pane] [data-saved-result]") && !!document.querySelector("[data-plot-answer]")')
      assert.equal(await page.run('location.pathname'), link, 'the plot keeps its own address')
      assert.equal(await page.run('document.querySelector("[data-plot-row] a").getAttribute("aria-current")'), 'page', 'its row is marked')
      console.log('ok   choosing it opens its saved result in the pane, at its own address, its row marked')
      const head = await page.run('document.querySelector("[data-saved-result]").textContent')
      assert.ok(head.includes('Saved result, looked up') && head.includes('Not available'), `the saved result says its date and version: ${head}`)
      assert.ok(await page.run('!!document.querySelector("[data-plot-answer] [data-print-sheet]")'), 'the saved result can be printed')
      console.log('ok   the saved result opens with its date, its version (Not available off Vercel) and Print evidence sheet')

      // A fresh login must retrieve the same result from storage after the old session has ended.
      const savedResult = await page.run('document.querySelector("[data-saved-result]").dataset.savedResult')
      await page.run('document.querySelector("[data-rail] [data-account] button").click()')
      await page.wait(`location.pathname === '/lookup' && document.querySelector('[data-rail] a[href^="/sign-in"]')`)
      await page.go(`${origin}/plots`)
      await page.wait('document.querySelector("[data-plots=signed-out] a")')
      await page.run('document.querySelector("[data-plots=signed-out] a").click()')
      await page.wait('document.querySelector("dialog:modal [data-account-form]")')
      await page.run(`(() => { const f = document.querySelector('dialog:modal form')
        f.email.value = ${JSON.stringify(email)}; f.password.value = ${JSON.stringify(password)}; f.requestSubmit() })()`)
      await page.wait('document.querySelector("[data-plot-search]") && !document.querySelector("dialog:modal")')
      await page.run(search('Browser check plot'))
      await page.wait('document.querySelectorAll("[data-plot-row]").length === 1')
      await page.run('document.querySelector("[data-plot-row] a").click()')
      await page.wait('document.querySelector("[data-saved-result]")')
      assert.equal(await page.run('location.pathname'), link)
      assert.equal(await page.run('document.querySelector("[data-saved-result]").dataset.savedResult'), savedResult)
      console.log('ok   signing back in and searching opens the same plot and dated result')

      await page.run('document.querySelector("[data-look-up-again]").click()')
      await page.wait('document.querySelectorAll("[data-result-link]").length === 2', { timeout: 60_000 })
      console.log('ok   Look up again adds a second dated result')

      // On a phone the plot is a sheet: Cancel in the delete dialog keeps the plot and its sheet
      // open (review T10R-2: the dialog's closing must not close the sheet around it).
      await page.resize(390, 844)
      await page.go(`${origin}${link}`)
      await page.wait('!!document.querySelector("[data-sheet][open] [data-saved-plot]")')
      await page.run('document.querySelector("[data-sheet] [data-delete-plot]").click()')
      await page.wait('!!document.querySelector("[data-confirm][open]")')
      await page.run('document.querySelector("[data-confirm-cancel]").click()')
      await page.wait('!document.querySelector("[data-confirm][open]")')
      await new Promise((r) => setTimeout(r, 1000))
      assert.ok(await page.run(`location.pathname === ${JSON.stringify(link)} && !!document.querySelector("[data-sheet][open] [data-saved-plot]")`), 'on a phone, Cancel keeps the plot open')
      console.log('ok   on a phone, Cancel in the delete dialog keeps the plot and its sheet open')
      await page.resize(1440, 900)
      await page.go(`${origin}${link}`)
      await page.wait('!!document.querySelector("[data-saved-pane] [data-saved-plot]")')

      // Delete asks in the app's dialog, Cancel first and focused: Cancel keeps the plot, beside
      // the named action deleting it.
      await page.run('document.querySelector("[data-delete-plot]").click()')
      await page.wait('!!document.querySelector("[data-confirm][open]")')
      assert.ok(await page.run(CANCEL_FIRST), 'Cancel is the first button and holds the focus')
      assert.deepEqual(await page.run(ASKED), { question: true, action: 'Delete this plot' }, 'the dialog asks its question and names its action')
      await page.run('document.querySelector("[data-confirm-cancel]").click()')
      await page.wait('!document.querySelector("[data-confirm][open]")')
      assert.ok(await page.run(`location.pathname === ${JSON.stringify(link)} && !!document.querySelector("[data-saved-plot]")`), 'Cancel deleted nothing')
      await page.run('document.querySelector("[data-delete-plot]").click()')
      await page.wait('!!document.querySelector("[data-confirm][open]")')
      await page.run('document.querySelector("[data-confirm-yes]").click()')
      await page.wait('location.pathname === "/plots" && document.querySelector("[data-plots]")?.dataset.plots === "none"', { timeout: 20_000 })
      console.log('ok   Delete this plot asks first, Cancel first and focused; Cancel keeps it, the second answer deletes it')

      assert.deepEqual(await page.run('window.__errors'), [], 'script errors while signed in')

      // Delete my account, through the page: the same dialog, Cancel first; then the account goes.
      // Through the rail, as a person goes: a page loaded fresh may not have its scripts running yet.
      await page.run('document.querySelector("[data-rail] a[href=\\"/account\\"]").click()')
      await page.wait('!!document.querySelector("[data-delete-account]")')
      await page.run(`(() => { const f = document.querySelector('[data-delete-account]');
        f.password.value = ${JSON.stringify(password)}; f.querySelector('button[type=submit]').click() })()`)
      await page.wait('!!document.querySelector("[data-confirm][open]")')
      assert.ok(await page.run(CANCEL_FIRST), 'Cancel is the first button and holds the focus')
      assert.deepEqual(await page.run(ASKED), { question: true, action: 'Delete my account and data' }, 'the first ask on the page shows its question and names its action (T10R-1)')
      await page.run('document.querySelector("[data-confirm-cancel]").click()')
      await page.wait('!document.querySelector("[data-confirm][open]")')
      assert.equal(await page.run('location.pathname'), '/account', 'Cancel deleted nothing')
      // Cancel leaves the password field empty (React clears a form after its action), so it is typed again.
      await page.run(`(() => { const f = document.querySelector('[data-delete-account]');
        f.password.value = ${JSON.stringify(password)}; f.querySelector('button[type=submit]').click() })()`)
      await page.wait('!!document.querySelector("[data-confirm][open]")')
      await page.run('document.querySelector("[data-confirm-yes]").click()')
      await page.wait(`location.pathname === "/lookup" && !!document.querySelector('[data-rail] a[href^="/sign-in"]')`, { timeout: 60_000 }).catch(async error=>{console.log('Deletion return state',await page.run(`(()=>({path:location.pathname,busy:document.querySelector('[data-delete-account] button[type=submit]')?.disabled,signIn:!!document.querySelector('[data-rail] a[href^="/sign-in"]'),modal:[...document.querySelectorAll('dialog:modal')].map(e=>e.getAttribute('aria-label')),alerts:[...document.querySelectorAll('[role=alert]')].map(e=>e.textContent)}))()`));throw error;})
      pageDeleted = true
      console.log('ok   Delete my account asks first, Cancel first and focused; the second answer deletes it and signs out')
      assert.ok(!(await page.run(railLinks)).includes('My plots'), 'signed out, the rail has no My plots')
      await page.run(lookUpCircle)
      await page.wait('!!document.querySelector("[data-save-plot=open]")', { timeout: 60_000 })
      /* Signed out, Save asks to sign in first and opens no naming window (review of PR #50, S6). */
      await page.run('document.querySelector("[data-save-plot=open]").click()')
      await page.wait('!!document.querySelector("dialog:modal [data-account-form]")')
      assert.ok(await page.run('!document.querySelector("[data-save-dialog]:modal")'), 'signed out, no naming window')
      await page.key('Escape')
      await page.wait('!document.querySelector("dialog:modal")')
      assert.deepEqual(await page.run('window.__errors'), [], 'script errors while signed out')
      console.log('ok   signed out, Save asks to sign in instead of saving; no script error or refused script')
    }, { port: PORTS.chrome })
  }, { port: PORTS.server })
} finally {
  const auth = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })
  // The page deleted it already when the check got that far; this catches a run that stopped early.
  const left = await auth.query('delete from auth."user" where email = $1', [email])
  // A row left after the page said it deleted the account is a failure, not tidying (PR12-D1).
  const failed = pageDeleted && left.rowCount > 0
  if (failed) process.exitCode = 1
  console.log(`${failed ? 'FAIL' : 'ok  '} the throwaway account is gone (${left.rowCount === 0 ? 'deleted by the page' : failed ? 'the page said deleted, but the row was still there' : 'deleted by the clean-up'})`)
  await auth.end()
}
