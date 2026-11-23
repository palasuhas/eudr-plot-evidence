/**
 * PURPOSE
 *
 *   Proves, in a real browser, that a person can find their account page, delete their account
 *   with their password, and read the privacy page, and that a wrong password deletes nothing.
 *
 * SUMMARY
 *
 *   - Run: npm run build, then
 *     node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/account-browser.mjs
 *   - A sealed headless Chrome (scripts/shoot.mjs's withChrome) on a build it starts. Signs up a
 *     throwaway account; the check deletes it through the page, or at clean-up if that failed.
 *   - The sign-up page and the footer link to the privacy page; the rail's account line opens the
 *     account page.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The app's confirmation dialog (Confirm.tsx) is answered with its second button, the named
 *   action, with Escape, and with Cancel pressed and asked again at once (L11);
 *   ./saved-plots-browser.mjs checks its Cancel for a plot.
 *
 * → ../src/app/account/page.tsx, ../src/components/DeleteAccount.tsx, ../src/app/privacy/page.tsx
 * → ./delete-account-check.mjs, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import pg from 'pg'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

process.env.BETTER_AUTH_SECRET ||= randomBytes(32).toString('base64')
const PORTS = { server: 3177, chrome: 9377 }
const email = `account-${randomUUID()}@example.invalid`
const password = randomBytes(18).toString('base64')
const railAccount = '(document.querySelector("[data-rail] [data-account]")?.textContent ?? "")'
const deleteWith = word => `(() => { const f = document.querySelector('[data-delete-account]');
  f.password.value = ${JSON.stringify(word)}; f.querySelector('button[type=submit]').click() })()`

/** Answers the open confirmation with its named action. */
async function yes(page) {
  await page.wait('!!document.querySelector("[data-confirm][open]")')
  await page.run('document.querySelector("[data-confirm-yes]").click()')
}

try {
  await withServer(async (origin) => {
    await withChrome(async (page) => {
      await page.onNewDocument(WATCH_ERRORS)

      await page.go(`${origin}/sign-up`)
      assert.equal(await page.run('document.querySelector("[data-privacy-link] a").getAttribute("href")'), '/privacy', 'sign-up links to privacy')
      await page.run(`(() => { const f = document.querySelector('[data-account-form]');
        f.email.value = ${JSON.stringify(email)}; f.password.value = ${JSON.stringify(password)};
        f.querySelector('button[type=submit]').click() })()`)
      await page.wait(`${railAccount}.includes(${JSON.stringify(email)})`)
      assert.ok(await page.run('!![...document.querySelectorAll("[data-app-footer] a")].find(a => a.getAttribute("href") === "/privacy")'), 'the footer links to privacy')
      console.log('ok   signed up; the sign-up page and the footer link to Privacy')

      await page.run('document.querySelector("[data-rail] [data-account] a[href=\\"/account\\"]").click()')
      await page.wait('document.querySelector("[data-account-page]")?.dataset.accountPage === "signed-in"')
      assert.ok((await page.run('document.querySelector("main").textContent')).includes('12 months'), 'the account page says unused accounts are erased')
      console.log('ok   the rail\'s account line opens the account page, which says an unused account is erased after 12 months')

      // Escape answers no: the dialog shuts, nothing is sent, and the visitor is still signed in (PR12-A2).
      await page.run(deleteWith(password))
      await page.wait('!!document.querySelector("[data-confirm][open]")')
      await page.key('Escape')
      await page.wait('!document.querySelector("[data-confirm][open]")')
      await new Promise((done) => setTimeout(done, 1500))
      assert.equal(await page.run('location.pathname'), '/account', 'Escape deleted nothing')
      assert.ok((await page.run(railAccount)).includes(email), 'still signed in after Escape')
      console.log('ok   Escape in the delete dialog answers no and deletes nothing')

      // Cancel, then ask again before the browser's late close event for the first question: the
      // first question must still be answered, or its form action never ends and React holds every
      // later page change behind it (the deletion that stayed busy at /account, L11). Both clicks
      // run in one turn, so the second question always opens before that close event.
      await page.run(deleteWith(password))
      await page.wait('!!document.querySelector("[data-confirm][open]")')
      await page.run(`(() => { document.querySelector('[data-confirm-cancel]').click();
        document.querySelector('[data-delete-account] button[type=submit]').click() })()`)
      await page.wait('!!document.querySelector("[data-confirm][open]")')
      await page.run('document.querySelector("[data-confirm-cancel]").click()')
      await page.wait('!document.querySelector("[data-confirm][open]")')
      // React clears the form only once every pending form action has ended, so the box empties
      // only if both questions were answered (review R53-1).
      await page.wait('document.querySelector("[data-delete-account]").password.value === ""')
      assert.equal(await page.run('location.pathname'), '/account', 'two Cancels deleted nothing')
      console.log('ok   Cancel and an immediate second ask leave nothing waiting; nothing deleted')

      await page.run(deleteWith(`${password}x`))
      await yes(page)
      await page.wait('!!document.querySelector("[data-delete-account] [role=alert]")')
      assert.equal(await page.run('document.querySelector("[data-delete-account] [role=alert]").textContent'),
        'That password does not match this account. Nothing was deleted.')
      assert.ok((await page.run(railAccount)).includes(email), 'still signed in')
      console.log('ok   a wrong password is told plainly and deletes nothing')

      await page.run(deleteWith(password))
      await yes(page)
      await page.wait(`location.pathname === "/lookup" && ${railAccount}.includes("Sign in")`)
      console.log('ok   the right password deletes the account and leaves the visitor signed out on the first page')

      await page.go(`${origin}/privacy`)
      const text = await page.run('document.querySelector("[data-privacy]").textContent')
      for (const words of ['Frankfurt', '12 months', '30 days', 'Neon', 'Vercel', 'Delete my account and data'])
        assert.ok(text.includes(words), `the privacy page says ${words}`)
      assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
      console.log('ok   the privacy page names where, how long, the hosts and how to delete; no script error or refused script')
    }, { port: PORTS.chrome })
  }, { port: PORTS.server })
} finally {
  const auth = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })
  const left = await auth.query('delete from auth."user" where email = $1', [email])
  if (left.rowCount) process.exitCode = 1
  console.log(`${left.rowCount === 0 ? 'ok  ' : 'FAIL'} no throwaway account left behind (${left.rowCount} deleted at clean-up)`)
  await auth.end()
}
