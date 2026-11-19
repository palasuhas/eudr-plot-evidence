/**
 * PURPOSE
 *
 *   Uses the sign-up and sign-in pages the way a person does, in a real browser: makes an account,
 *   sees it named in the rail, signs out, and is told plainly when a password is wrong. The HTTP
 *   check (sign-in-check.mjs) proves the server; this proves the pages work under the app's script
 *   policy.
 *
 * SUMMARY
 *
 *   - Run: npm run build, then
 *     node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/sign-in-browser.mjs
 *   - In a sealed headless Chrome on a production build: the sign-up page says there is no
 *     password reset; a throwaway account is made and the rail shows its address; Sign out brings
 *     back "Sign in"; a wrong password shows its sentence and does not sign in.
 *   - No script error or refused script on any page. Deletes the throwaway account afterwards.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   BETTER_AUTH_SECRET
 *     As in sign-in-check.mjs: made for this run in memory when .env.local has none (plan 4, Q11).
 *   Filling the form
 *     The inputs are uncontrolled and read through FormData, so setting .value is what typing
 *     leaves behind.
 *
 * → ../src/components/AccountForm.tsx, ../src/components/Rail.tsx
 * → ./sign-in-check.mjs, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import pg from 'pg'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

process.env.BETTER_AUTH_SECRET ||= randomBytes(32).toString('base64')
const PORTS = { server: 3173, chrome: 9373 }
const email = `browser-${randomUUID()}@example.invalid`
const password = randomBytes(18).toString('base64')
const fill = (mail, word) =>
  `(() => { const f = document.querySelector('[data-account-form]');
    f.email.value = ${JSON.stringify(mail)}; f.password.value = ${JSON.stringify(word)};
    f.querySelector('button[type=submit]').click(); return true })()`
const railText = '(document.querySelector("[data-rail] [data-account]")?.textContent ?? "")'

try {
  await withServer(async (origin) => {
    await withChrome(async (page) => {
      await page.onNewDocument(WATCH_ERRORS)

      await page.go(`${origin}/sign-up`)
      assert.ok(await page.run('!!document.querySelector("[data-no-reset]")?.textContent.includes("no password reset")'), 'the sign-up page says there is no password reset')
      await page.run(fill(email, password))
      await page.wait(`${railText}.includes(${JSON.stringify(email)})`)
      assert.deepEqual(await page.run('window.__errors'), [], 'script errors while signing up')
      console.log('ok   signs up on the page; the rail shows the account and offers Sign out')

      const account = '[data-rail] a[href="/account"]'
      const point = await page.run(`(() => {
        const r = document.querySelector(${JSON.stringify(account)}).getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      })()`)
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point })
      await page.wait(`[...document.querySelectorAll('[role=tooltip]')].some(t => t.textContent === ${JSON.stringify('Signed in as ' + email)})`)
      await page.resize(900, 844)
      await page.run(`document.querySelector('[data-rail] .rail-toggle').click()`)
      await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: true })
      await page.wait(`matchMedia('(pointer: coarse)').matches && document.querySelector('[data-rail][data-collapsed=true]')`)
      assert.ok(await page.run(`[...document.querySelectorAll('[data-rail] a, [data-rail] button')].every(control => {
        const rect = control.getBoundingClientRect()
        return rect.width >= 44 && rect.height >= 44
      })`), 'collapsed rail touch targets are at least 44px on both axes')
      await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: false })
      const signOut = '[data-rail] button[aria-label="Sign out"]'
      await page.run(`document.querySelector(${JSON.stringify(signOut)}).click()`)
      await page.wait(`${railText}.includes("Sign in")`)
      console.log('ok   Sign out brings back "Sign in"')

      await page.go(`${origin}/countries?q=Gha`)
      await page.run("document.querySelector('input[name=q]').value = 'unfinished search'")
      await page.run("document.querySelector('[data-rail] a[href^=\"/sign-in\"]').click()")
      await page.wait('document.querySelector("dialog:modal [data-account-form]")')
      await page.run(fill(email, `${password}x`))
      await page.wait('!!document.querySelector("[data-account-form] [role=alert]")')
      const said = await page.run('document.querySelector("[data-account-form] [role=alert]").textContent')
      assert.equal(said, 'That email address and password do not match an account.')
      assert.ok((await page.run(railText)).includes('Sign in'), 'still signed out')
      console.log('ok   a wrong password is told plainly and does not sign in')

      await page.run(fill(email, password))
      await page.wait(`${railText}.includes(${JSON.stringify(email)})`)
      assert.deepEqual(await page.run('window.__errors'), [], 'script errors while signing in')
      assert.equal(await page.run('location.pathname + location.search'), '/countries?q=Gha')
      assert.equal(await page.run("document.querySelector('input[name=q]').value"), 'unfinished search')
      console.log('ok   the right password signs in (the control); no script error or refused script')
    }, { port: PORTS.chrome })
  }, { port: PORTS.server })
} finally {
  const auth = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })
  const gone = await auth.query('delete from auth."user" where email = $1', [email])
  console.log(`${gone.rowCount === 1 ? 'ok  ' : 'FAIL'} the throwaway account is deleted (clean-up)`)
  await auth.end()
}
