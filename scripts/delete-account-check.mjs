/**
 * PURPOSE
 *
 *   Proves "Delete my account and data" erases everything Deforest Lens holds about a person, in every table,
 *   and nothing of anyone else's, on a real database branch and a production build.
 *
 * SUMMARY
 *
 *   - Run: npm run build, then
 *     node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/delete-account-check.mjs
 *   - Makes two throwaway accounts through /api/auth/: A with two saved plots, a result on each and
 *     an AI-call count; B with one plot and a count (the control).
 *   - No password deletes nothing, even from a session minutes old; rapid wrong passwords meet a 429.
 *   - A wrong password deletes nothing; the right one, through Better Auth's /api/auth/delete-user,
 *     leaves no row of A's in auth."user", "session" or "account", nor in app.plots, app.results or
 *     app.ai_calls, while every row of B's remains. A's old cookie opens no session.
 *   - Deletes B, and A if it survived, whatever happens; exits 1 on any failure.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The rows are written as the app writes them: through src/lib/db.ts's asUser, as app_user. They
 *   are counted the same way, so row-level security shows each person's own rows: after the
 *   delete, asUser(A) still runs with A's id and would see any row left under it.
 *   Sign-in tables are counted through auth_service, the only role that can read them.
 *
 * → ../src/lib/auth.ts, ../src/components/DeleteAccount.tsx, ../db/migrations/0005_sign_in.sql
 * → ./sign-in-check.mjs, ./saved-plots-check.mjs
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { randomBytes, randomUUID } from 'node:crypto'
import pg from 'pg'
import { withServer } from './shoot.mjs'

process.env.BETTER_AUTH_SECRET ||= randomBytes(32).toString('base64')
const PORT = 3176
const ORIGIN = `http://127.0.0.1:${PORT}`
const { appPool, asUser } = await import('@/lib/db')

let failed = false
const report = (ok, what) => {
  if (!ok) failed = true
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`)
}

// Each person writes from their own documentation-range address, so Better Auth's rate limit counts
// them apart, as it would two real visitors (the same way as ./sign-in-check.mjs).
const people = {
  A: { email: `delete-a-${randomUUID()}@example.invalid`, from: '203.0.113.21' },
  B: { email: `delete-b-${randomUUID()}@example.invalid`, from: '203.0.113.22' },
}
const password = randomBytes(18).toString('base64')
const authPool = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })

const cookieOf = response =>
  response.headers.getSetCookie().map(c => c.split(';')[0]).filter(c => !c.endsWith('=')).join('; ')
const post = (path, body, { cookie, from }) =>
  fetch(`${ORIGIN}/api/auth/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: ORIGIN, 'x-forwarded-for': from, ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  })

async function saveFor(id, plots) {
  await asUser(id, async c => {
    for (let i = 0; i < plots; i++) {
      const plot = (await c.query(
        "insert into app.plots (user_id, name, outline) values ($1, $2, '{}') returning id", [id, `plot ${i + 1}`])).rows[0].id
      await c.query(
        "insert into app.results (plot_id, user_id, looked_up_at, lines, ran_on_commit) values ($1, $2, now(), '{}', 'Not available')", [plot, id])
    }
    await c.query('insert into app.ai_calls (user_id, day, calls) values ($1, current_date, 3)', [id])
  })
}

async function rowsOf(id) {
  const app = await asUser(id, async c => (await c.query(`select
    (select count(*) from app.plots)::int as plots,
    (select count(*) from app.results)::int as results,
    (select count(*) from app.ai_calls)::int as ai_calls`)).rows[0])
  const auth = (await authPool.query(`select
    (select count(*) from "user" where id = $1)::int as users,
    (select count(*) from "session" where "userId" = $1)::int as sessions,
    (select count(*) from "account" where "userId" = $1)::int as accounts`, [id])).rows[0]
  return { ...auth, ...app }
}
const show = rows => Object.entries(rows).map(([k, v]) => `${k} ${v}`).join(', ')
const none = rows => Object.values(rows).every(n => n === 0)

await withServer(async () => {
  try {
    for (const who of ['A', 'B']) {
      const signUp = await post('sign-up/email', { email: people[who].email, password, name: '' }, people[who])
      people[who].id = (await signUp.json()).user?.id
      people[who].cookie = cookieOf(signUp)
      report(signUp.status === 200 && Boolean(people[who].id), `signs up throwaway account ${who}`)
    }
    const { A, B } = people
    await saveFor(A.id, 2)
    await saveFor(B.id, 1)
    const aBefore = await rowsOf(A.id)
    const bBefore = await rowsOf(B.id)
    report(aBefore.plots === 2 && aBefore.results === 2 && aBefore.ai_calls === 1 && aBefore.sessions >= 1 && aBefore.accounts === 1,
      `A holds rows in every table (${show(aBefore)})`)

    // A fresh session without a password: Better Auth alone would accept it; the hook must not (SA10-1).
    const bare = await post('delete-user', {}, A)
    const bareBody = await bare.json().catch(() => ({}))
    const aAfterBare = await rowsOf(A.id)
    report(bare.status === 400 && bareBody.code === 'PASSWORD_REQUIRED' && JSON.stringify(aAfterBare) === JSON.stringify(aBefore),
      `no password deletes nothing, even from a fresh session (${bare.status} ${bareBody.code})`)

    const wrong = await post('delete-user', { password: `${password}x` }, A)
    const wrongBody = await wrong.json().catch(() => ({}))
    const aAfterWrong = await rowsOf(A.id)
    report(wrong.status !== 200 && wrongBody.code === 'INVALID_PASSWORD' && JSON.stringify(aAfterWrong) === JSON.stringify(aBefore),
      `a wrong password deletes nothing (${wrong.status} ${wrongBody.code})`)

    const right = await post('delete-user', { password }, A)
    const aAfter = await rowsOf(A.id)
    report(right.status === 200 && none(aAfter), `the right password erases every row of A's (${right.status}; ${show(aAfter)})`)

    const session = await fetch(`${ORIGIN}/api/auth/get-session`, { headers: { cookie: A.cookie } }).then(r => r.json())
    report(session === null, 'A\'s old cookie opens no session')

    // Password guessing is held to sign-in's pace: four wrong tries in a row meet a 429 (SA10-2).
    const guesses = []
    for (let i = 0; i < 4; i++) guesses.push((await post('delete-user', { password: `${password}${i}` }, B)).status)
    report(guesses.includes(429) && !guesses.includes(200), `rapid wrong passwords are slowed (${guesses.join(', ')})`)

    const bAfter = await rowsOf(B.id)
    report(JSON.stringify(bAfter) === JSON.stringify(bBefore), `every row of B's remains (the control; ${show(bAfter)})`)
  } catch (error) {
    report(false, `the check stopped: ${error.message}`)
  }
}, { port: PORT })

try {
  for (const who of ['A', 'B']) {
    const id = people[who].id
    if (!id) continue
    const gone = await authPool.query('delete from auth."user" where id = $1', [id])
    if (who === 'B') report(gone.rowCount === 1, 'throwaway account B is deleted (clean-up)')
    else if (gone.rowCount) report(false, 'account A was still there at clean-up')
  }
} finally {
  await authPool.query(`delete from auth."rateLimit" where split_part("key", '|', 1) = any($1)`, [[people.A.from, people.B.from]])
  await authPool.end()
  await appPool().end()
}
process.exit(failed ? 1 : 0)
