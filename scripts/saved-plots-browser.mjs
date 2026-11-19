/**
 * PURPOSE
 *
 *   Proves a person can use saved plots through the pages themselves, in a real browser: save a
 *   looked-up plot under a name, find it in My plots, open the saved result with its date and
 *   version, look it up again, and delete it. Signed out, the result offers "Sign in" instead.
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
 *   window.confirm
 *     Delete asks first; the check answers yes by replacing confirm on the page, since a headless
 *     browser shows no dialog.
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

process.env.BETTER_AUTH_SECRET ||= randomBytes(32).toString('base64')
const PORTS = { server: 3175, chrome: 9375 }
const email = `saved-${randomUUID()}@example.invalid`
const password = randomBytes(18).toString('base64')
const railLinks = '[...document.querySelectorAll("[data-rail] a")].map(a => a.textContent.trim())'
const lookUpCircle = `(() => {
  const set = (name, value) => (document.querySelector('input[name=' + name + ']').value = value)
  set('circle-latitude', '-9.9'); set('circle-longitude', '-63.0'); set('circle-radius', '300')
  document.querySelector('input[name=way][value=circle]').click()
  document.querySelector('input[name=circle-latitude]').form.querySelector('button[type=submit]').click()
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
      await page.wait('!!document.querySelector("[data-save-plot=form]")', { timeout: 60_000 })
      await page.run(`(() => { const f = document.querySelector('[data-save-plot=form]');
        f.querySelector('input[name=plot-name]').value = 'Browser check plot';
        f.querySelector('button[type=submit]').click() })()`)
      await page.wait('!!document.querySelector("[data-save-plot=saved]")', { timeout: 60_000 })
      const link = await page.run('document.querySelector("[data-save-plot=saved] a").getAttribute("href")')
      assert.match(link, /^\/plots\/[0-9a-f-]{36}$/, 'the saved line links to the plot')
      console.log('ok   "Save this plot" saves it under a name and links to it')

      // DR3-3: the same place looked up again gets a fresh card, so the "Saved as" line is gone.
      await page.run(lookUpCircle)
      await page.wait('!!document.querySelector("[data-save-plot=form]") && !document.querySelector("[data-save-plot=saved]")', { timeout: 60_000 })
      console.log('ok   the same place looked up again shows a fresh result, without the last one\'s "Saved as" line')

      await page.go(`${origin}/plots`)
      await page.wait('!!document.querySelector("[data-plots]")')
      assert.equal(await page.run('document.querySelector("[data-plots]").dataset.plots'), '1', 'My plots lists one plot')
      assert.ok((await page.run('document.querySelector("[data-plots]").textContent')).includes('Browser check plot'), 'by its name')
      console.log('ok   My plots lists it by name, with its result date')

      await page.go(`${origin}${link}`)
      await page.wait('!!document.querySelector("[data-saved-result]") && !!document.querySelector("[data-plot-answer]")')
      const head = await page.run('document.querySelector("[data-saved-result]").textContent')
      assert.ok(head.includes('Saved result, looked up') && head.includes('Not available'), `the saved result says its date and version: ${head}`)
      assert.ok(await page.run('!!document.querySelector("[data-plot-answer] [data-print-sheet]")'), 'the saved result can be printed')
      console.log('ok   the saved result opens with its date, its version (Not available off Vercel) and Print evidence sheet')

      await page.run('document.querySelector("[data-look-up-again]").click()')
      await page.wait('document.querySelectorAll("[data-result-link]").length === 2', { timeout: 60_000 })
      console.log('ok   Look up again adds a second dated result')

      await page.run('window.confirm = () => true; document.querySelector("[data-delete-plot]").click()')
      await page.wait('location.pathname === "/plots" && document.querySelector("[data-plots]")?.dataset.plots === "none"')
      console.log('ok   Delete this plot, confirmed, leaves My plots empty')

      assert.deepEqual(await page.run('window.__errors'), [], 'script errors while signed in')

      await page.run('[...document.querySelectorAll("[data-rail] [data-account] button")].find(b => b.textContent.includes("Sign out")).click()')
      await page.wait('(document.querySelector("[data-rail] [data-account]")?.textContent ?? "").includes("Sign in")')
      assert.ok(!(await page.run(railLinks)).includes('My plots'), 'signed out, the rail has no My plots')
      await page.run(lookUpCircle)
      await page.wait('!!document.querySelector("[data-save-plot=signed-out]")', { timeout: 60_000 })
      assert.ok(await page.run('!document.querySelector("[data-save-plot=form]")'), 'signed out, no save form')
      assert.deepEqual(await page.run('window.__errors'), [], 'script errors while signed out')
      console.log('ok   signed out, a result offers "Sign in" instead of saving; no script error or refused script')
    }, { port: PORTS.chrome })
  }, { port: PORTS.server })
} finally {
  const auth = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })
  const gone = await auth.query('delete from auth."user" where email = $1', [email])
  console.log(`${gone.rowCount === 1 ? 'ok  ' : 'FAIL'} the throwaway account is deleted (clean-up)`)
  await auth.end()
}
