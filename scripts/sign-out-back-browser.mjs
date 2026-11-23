/**
 * PURPOSE
 *
 *   Proves three things about signing in and out, in a real browser on a production build. After
 *   signing out, pressing Back does not show the saved plots again (review PR12-S2). Signing in
 *   from My plots returns the person to My plots, while a sign-in link built to send them to
 *   another site lands on the lookup page (PR12-N2). And someone already signed in who opens the
 *   sign-in page is told so, instead of seeing an empty form (PR12-N3).
 *
 * SUMMARY
 *
 *   - Run: npm run build, then
 *     node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/sign-out-back-browser.mjs
 *   - A sealed headless Chrome (scripts/shoot.mjs's withChrome) on a build it starts, against the
 *     database branch in .env.local. Signs up a throwaway account and saves one plot (a live
 *     lookup), both deleted at the end.
 *   - Back, twice over: within the app after "Sign out", and across a full page load (the browser's
 *     own back-forward cache). Each time, the plot's name is looked for on the page Back shows,
 *     beside the same page showing it while signed in: the control.
 *   - Fails on any script error or refused script on the pages it opens, and refuses to start
 *     unless .env.local points at the development branch (./dev-account.mjs).
 *   - Saving goes through plan 11's naming window, opened by the save icon.
 *
 * → ./saved-plots-browser.mjs, ./shoot.mjs, ./dev-account.mjs, ./sign-in-path.test.mjs
 * → ../src/components/Rail.tsx, ../src/app/sign-in/page.tsx, ../src/lib/sign-in-path.ts
 */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import pg from 'pg'
import { withServer, withChrome, WATCH_ERRORS, CODE_READ } from './shoot.mjs'
import { requireDevelopmentDatabase } from './dev-account.mjs'

/* Signs up and saves on the database in .env.local, so only ever the development branch. */
requireDevelopmentDatabase()
const PORTS = { server: 3181, chrome: 9381 }
const email = `back-${randomUUID()}@example.invalid`
const password = randomBytes(18).toString('base64')
const NAME = `Back check plot ${randomUUID().slice(0, 8)}`
const signedInAs = (who) => `(document.querySelector("[data-rail] [data-account]")?.textContent ?? "").includes(${JSON.stringify(who)})`
const SIGNED_OUT = '(document.querySelector("[data-rail] [data-account]")?.textContent ?? "").includes("Sign in")'
const SHOWS_PLOT = `document.body.innerText.includes(${JSON.stringify(NAME)})`
const fill = (selector) => `(() => { const f = document.querySelector(${JSON.stringify(selector)});
  f.email.value = ${JSON.stringify(email)}; f.password.value = ${JSON.stringify(password)};
  f.querySelector('button[type=submit]').click() })()`
/* By its name: its words also hold the hidden "Signing out…" line, and a folded rail shows only its glyph. */
const signOut = `document.querySelector('[data-rail] [data-account] button[aria-label="Sign out"]').click()`
const settle = () => new Promise((r) => setTimeout(r, 1500))

try {
  await withServer(async (origin) => {
    await withChrome(async (page) => {
      await page.onNewDocument(WATCH_ERRORS)

      await page.go(`${origin}/sign-up`)
      await page.run(fill('[data-account-form]'))
      await page.wait(signedInAs(email))
      // A circle is one coordinate and a radius in the Coordinates box; "Look up" works once code has
      // read them (plan 11 took away the reading line under the box).
      await page.run(`(() => {
        const set = (name, value) => { const box = document.querySelector('form[data-intake] [name=' + name + ']'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
        set('coordinates', '-9.9, -63.0'); set('radius', '300')
      })()`)
      await page.wait(CODE_READ)
      await page.run(`document.querySelector('form[data-intake] button[type=submit]').click()`)
      // Since plan 11 the save icon opens a window that asks for the plot's name.
      await page.wait('!!document.querySelector("[data-save-plot=open]")', { timeout: 60_000 })
      await page.run('document.querySelector("[data-save-plot=open]").click()')
      await page.wait('!!document.querySelector("[data-save-dialog]:modal")')
      await page.run(`(() => { const box = document.querySelector('[data-save-dialog] input[name=plot-name]');
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, ${JSON.stringify(NAME)});
        box.dispatchEvent(new Event('input', { bubbles: true })) })()`)
      await page.wait('!document.querySelector("[data-save-dialog] button[type=submit]").disabled')
      await page.run('document.querySelector("[data-save-dialog] button[type=submit]").click()')
      await page.wait('!!document.querySelector("[data-save-plot=saved]")', { timeout: 60_000 })
      console.log('ok   signed up and saved a plot')

      // N3: the sign-in page, signed in, says so and shows no form.
      await page.go(`${origin}/sign-in`)
      await page.wait('!!document.querySelector("[data-sign-in=signed-in]")')
      assert.ok(await page.run(`!document.querySelector("[data-account-form]") && document.querySelector("[data-sign-in=signed-in]").textContent.includes(${JSON.stringify(email)})`), 'signed in: no form, and the address')
      console.log('ok   signed in, the sign-in page says so with the address, and shows no form (PR12-N3)')

      // S2, within the app: My plots shows the plot (the control), Sign out, then Back.
      await page.go(`${origin}/plots`)
      await page.wait(SHOWS_PLOT)
      await page.run(signOut)
      await page.wait(`location.pathname === "/lookup" && ${SIGNED_OUT}`)
      await page.run('history.back()')
      await page.wait('location.pathname === "/plots"')
      await settle()
      const inApp = await page.run(`({ plot: ${SHOWS_PLOT}, state: document.querySelector("[data-plots]")?.dataset.plots ?? null })`)
      console.log(`${inApp.plot ? 'FAIL' : 'ok  '} Back after Sign out, within the app: ${inApp.plot ? 'the plot list shows again' : `no plot shown (My plots says ${inApp.state})`} (PR12-S2)`)
      assert.ok(!inApp.plot, 'Back after Sign out showed the saved plot')

      // N2: Sign in from My plots, back on My plots.
      await page.wait('!!document.querySelector("[data-plots=signed-out] a")')
      assert.equal(await page.run('document.querySelector("[data-plots=signed-out] a").getAttribute("href")'), '/sign-in?next=%2Fplots')
      await page.run('document.querySelector("[data-plots=signed-out] a").click()')
      await page.wait('location.pathname === "/sign-in" && !!document.querySelector("[data-account-form]")')
      await page.run(fill('[data-account-form]'))
      await page.wait(`location.pathname === "/plots" && ${signedInAs(email)} && ${SHOWS_PLOT}`)
      console.log('ok   signing in from My plots returns to My plots, plot shown (PR12-N2)')

      // S2, across a full page load: My plots loaded as a document, another document, Sign out, Back.
      await page.go(`${origin}/plots`)
      await page.wait(SHOWS_PLOT)
      await page.go(`${origin}/privacy`)
      await page.wait(signedInAs(email))
      await page.run(signOut)
      await page.wait(SIGNED_OUT)
      await page.go(`${origin}/about`)
      await page.run('history.go(-3)')
      await page.wait('location.pathname === "/plots"')
      await settle()
      const loaded = await page.run(`({ plot: ${SHOWS_PLOT}, state: document.querySelector("[data-plots]")?.dataset.plots ?? null })`)
      console.log(`${loaded.plot ? 'FAIL' : 'ok  '} Back after Sign out, across page loads: ${loaded.plot ? 'the plot list shows again' : `no plot shown (My plots says ${loaded.state})`} (PR12-S2)`)
      assert.ok(!loaded.plot, 'Back across page loads after Sign out showed the saved plot')

      // N2's refusal beside its success: a sign-in link to another site lands on the lookup page.
      await page.go(`${origin}/sign-in?next=${encodeURIComponent('//example.com/plots')}`)
      await page.wait('!!document.querySelector("[data-account-form]")')
      await page.run(fill('[data-account-form]'))
      await page.wait(`${signedInAs(email)} && location.pathname === "/lookup"`)
      assert.equal(await page.run('location.origin'), origin, 'still on this site')
      console.log('ok   a sign-in link naming another site lands on the lookup page, on this site (PR12-N2)')

      assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
      console.log('ok   no script error or refused script')
    }, { port: PORTS.chrome })
  }, { port: PORTS.server })
} finally {
  const auth = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })
  const left = await auth.query('delete from auth."user" where email = $1', [email])
  console.log(`ok   the throwaway account is deleted (${left.rowCount} row)`)
  await auth.end()
}
