/**
 * PURPOSE
 *
 *   Proves, in a real browser, that "Explain in plain words" says it needs an account when signed
 *   out, and signed in brings back text labelled AI-generated, or a plain sentence if the AI's
 *   answer was refused, while the file check's own list stays as it was.
 *
 * SUMMARY
 *
 *   - Run: npm run build, then
 *     node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/ai-browser.mjs
 *   - A sealed headless Chrome (scripts/shoot.mjs's withChrome) on a build it starts. Signed in, it
 *     makes one live AI request on the OpenRouter key in .env.local, a few hundredths of a cent.
 *   - Signs up a throwaway account and deletes it at the end.
 *
 * → ../src/components/AiText.tsx, ../src/lib/ai.ts, ./ai.test.mjs, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import pg from 'pg'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

process.env.BETTER_AUTH_SECRET ||= randomBytes(32).toString('base64')
const PORTS = { server: 3179, chrome: 9379 }
const email = `ai-${randomUUID()}@example.invalid`
const password = randomBytes(18).toString('base64')

/* An outline left open, and an area written as text: two faults the AI can explain. */
const BROKEN = JSON.stringify({
  type: 'Feature',
  properties: { ProducerCountry: 'BR', Area: '3.5' },
  geometry: { type: 'Polygon', coordinates: [[[-63.0, -9.9], [-62.995, -9.9], [-62.995, -9.895], [-63.0, -9.895]]] },
})
const checkBroken = `(() => {
  const box = document.querySelector('textarea[name=file-check]')
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(BROKEN)})
  box.dispatchEvent(new Event('input', { bubbles: true }))
  setTimeout(() => box.form.querySelector('button[type=submit]').click(), 50)
})()`
const faults = '[...document.querySelectorAll("[data-file-check] [data-fault]")].map(f => f.dataset.fault).join(",")'

try {
  await withServer(async (origin) => {
    await withChrome(async (page) => {
      await page.onNewDocument(WATCH_ERRORS)

      await page.go(`${origin}/check`)
      await page.run(checkBroken)
      await page.wait('!!document.querySelector("[data-ai=explain]")', { timeout: 20_000 })
      assert.equal(await page.run('document.querySelector("[data-ai=explain]").dataset.aiState'), 'signed-out')
      assert.ok((await page.run('document.querySelector("[data-ai=explain]").textContent')).includes('needs an account'))
      console.log('ok   signed out, "Explain in plain words" says it needs an account')

      await page.go(`${origin}/sign-up`)
      await page.run(`(() => { const f = document.querySelector('[data-account-form]');
        f.email.value = ${JSON.stringify(email)}; f.password.value = ${JSON.stringify(password)};
        f.querySelector('button[type=submit]').click() })()`)
      await page.wait(`(document.querySelector("[data-rail] [data-account]")?.textContent ?? "").includes(${JSON.stringify(email)})`)

      await page.go(`${origin}/check`)
      await page.run(checkBroken)
      await page.wait('!!document.querySelector("[data-ai=explain] button")', { timeout: 20_000 })
      const before = await page.run(faults)
      await page.run('document.querySelector("[data-ai=explain] button").click()')
      await page.wait('!!document.querySelector("[data-ai=explain] [data-ai-text], [data-ai=explain] [role=alert]")', { timeout: 40_000 })
      const shown = await page.run('document.querySelector("[data-ai=explain] [data-ai-text]")?.innerText ?? null')
      const refused = await page.run('document.querySelector("[data-ai=explain] [role=alert]")?.textContent ?? null')
      if (shown) {
        assert.ok(shown.startsWith('AI-generated'), 'the AI text carries its label')
        assert.ok(!/\d/.test(shown.replace('AI-generated', '')), 'no digit in what is shown')
        console.log(`ok   signed in, the explanation shows, labelled: ${shown.replace(/\s+/g, ' ')}`)
      } else {
        console.log(`ok   signed in, the AI's answer was not shown and the page said so: ${refused}`)
      }
      assert.equal(await page.run(faults), before, 'the file check\'s own list is unchanged')
      assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
      console.log(`ok   the file check's own faults are unchanged (${before}); no script error or refused script`)
    }, { port: PORTS.chrome })
  }, { port: PORTS.server })
} finally {
  const auth = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })
  const gone = await auth.query('delete from auth."user" where email = $1', [email])
  console.log(`${gone.rowCount === 1 ? 'ok  ' : 'FAIL'} the throwaway account is deleted (clean-up)`)
  if (gone.rowCount !== 1) process.exitCode = 1
  await auth.end()
}
