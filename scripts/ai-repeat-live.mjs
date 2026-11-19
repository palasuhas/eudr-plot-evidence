/**
 * PURPOSE
 *
 *   An AI helper that says something different each time it is asked the same thing is hard to
 *   trust. This asks each of S3's three AI jobs the same question three times on the live site and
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
 *   - Exits 1 when any of those fails. The answers' wording is printed, not judged.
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
    headers: { 'content-type': 'application/json', origin: SITE, ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  })

const signUp = await post('/api/auth/sign-up/email', { email, password, name: '' })
cookie = signUp.headers.getSetCookie().map((c) => c.split(';')[0]).filter((c) => !c.endsWith('=')).join('; ')
report(signUp.status === 200 && !!cookie, `throwaway account signed up (${signUp.status})`)
try {
  for (const [job, input] of Object.entries(JOBS))
    for (let run = 1; run <= 3; run++) {
      const r = await post('/api/ai', { job, input })
      const body = await r.json()
      console.log(JSON.stringify({ job, run, status: r.status, at: new Date().toISOString(), body }))
    }
} finally {
  const gone = await post('/api/auth/delete-user', { password })
  report(gone.status === 200, `deleted through "delete my data" (${gone.status})`)
  const session = await fetch(`${SITE}/api/auth/get-session`, { headers: { cookie } }).then((r) => r.json())
  report(session === null, 'the old cookie opens no session')
  cookie = ''
  const again = await post('/api/auth/sign-in/email', { email, password })
  report(again.status !== 200, `the password signs nobody in (${again.status})`)
}
if (failed) process.exitCode = 1
