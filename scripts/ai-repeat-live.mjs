/**
 * PURPOSE
 *
 *   An AI helper that says something different each time it is asked the same thing is hard to
 *   trust. This asks each of Deforest Lens's three AI jobs the same question three times on the live site and
 *   prints every answer, so the talk's evaluation can show how much they vary (plan 4, task 24).
 *   It also proves "delete my data" on the live site, since the throwaway account it makes must go.
 *
 * SUMMARY
 *
 *   - Run: node scripts/ai-repeat-live.mjs [https://eudr-plot-evidence.vercel.app]
 *   - Signs up a throwaway account through the site's own sign-up, asks explain, columns and
 *     summary three times each (nine OpenRouter calls, within the day's limit of twenty), then
 *     deletes the account through the site's own "delete my data" with its password.
 *   - After the delete, the old cookie must open no session and the password must sign nobody in.
 *   - Exits 1 when any of those fails, or an answer is not 200 and labelled. The wording is
 *     printed, not judged. The throwaway address is printed first, so a failed delete can be found.
 *   - Bot Protection challenges scripts on the live site, so run it with the bypass secret:
 *     node --env-file=.env.local scripts/ai-repeat-live.mjs (the secret is sent, never printed).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The inputs are the ones the offline checks and ai-browser.mjs use: the open outline with an
 *   area written as text, task 13's messy German spreadsheet as code describes it, and a plot the
 *   maps call forest in 2020 with loss since (KP03 in fixtures/known-plots.json).
 *   It never touches the database directly; every write goes through the live site's routes.
 *
 * → ../src/lib/ai.ts, ./ai-browser.mjs, ./delete-account-check.mjs
 */
import { randomBytes, randomUUID } from 'node:crypto'

const SITE = process.argv[2] ?? 'https://eudr-plot-evidence.vercel.app'
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET } : {}
const email = `task24-${randomUUID()}@example.invalid`
const password = randomBytes(18).toString('base64')

const JOBS = {
  explain: { codes: ['polygon-not-closed', 'area-not-number'], fields: ['Area'] },
  columns: {
    columns: [
      { heading: 'Längengrad', looksLike: ['latitude', 'longitude'], blank: 0 },
      { heading: 'Breitengrad', looksLike: ['latitude', 'longitude', 'hectares'], blank: 0 },
      { heading: 'Fläche (ha)', looksLike: ['latitude', 'longitude', 'hectares'], blank: 0 },
      { heading: 'Betrieb', looksLike: ['text'], blank: 0 },
    ],
  },
  summary: { gfc2020: 'forest', hansen: 'loss' },
}

let cookie = ''
let failed = false
const report = (ok, what) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`)
  if (!ok) failed = true
}
const post = (path, body) =>
  fetch(`${SITE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: SITE, ...bypass, ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  })

/* Each step reports its own failure, so one throwing step never hides the rest (PR11-Deforest Lens). */
const step = async (what, fn) => {
  try {
    await fn()
  } catch (error) {
    report(false, `${what}: ${error instanceof Error ? error.message : String(error)}`)
  }
}
const session = () => fetch(`${SITE}/api/auth/get-session`, { headers: { ...bypass, cookie } }).then((r) => r.json())

console.log(`throwaway account: ${email}`)
const signUp = await post('/api/auth/sign-up/email', { email, password, name: '' })
cookie = signUp.headers.getSetCookie().map((c) => c.split(';')[0]).filter((c) => !c.endsWith('=')).join('; ')
report(signUp.status === 200 && !!cookie, `throwaway account signed up (${signUp.status})`)
if (!cookie) process.exit(1)
try {
  for (const [job, input] of Object.entries(JOBS))
    for (let run = 1; run <= 3; run++) {
      const r = await post('/api/ai', { job, input })
      const body = r.status === 200 ? await r.json() : (await r.text()).slice(0, 200)
      console.log(JSON.stringify({ job, run, status: r.status, at: new Date().toISOString(), body }))
      report(r.status === 200 && String(body.label).startsWith('AI-generated'), `${job} run ${run}: 200 and labelled`)
    }
} finally {
  // The same two operations succeed before the delete, so their refusal after it means something.
  await step('the cookie opens a session before the delete', async () => report((await session())?.user?.email === email, 'the cookie opens a session before the delete'))
  await step('sign-in before the delete', async () => {
    const before = await post('/api/auth/sign-in/email', { email, password })
    report(before.status === 200, `the password signs in before the delete (${before.status})`)
  })
  await step('delete', async () => {
    const gone = await post('/api/auth/delete-user', { password })
    report(gone.status === 200, `deleted through "delete my data" (${gone.status})`)
  })
  await step('session after', async () => report((await session()) === null, 'the old cookie opens no session'))
  cookie = ''
  await step('sign-in after', async () => {
    const again = await post('/api/auth/sign-in/email', { email, password })
    report(again.status === 401, `the password signs nobody in (${again.status}, 401 expected)`)
  })
}
if (failed) process.exitCode = 1
