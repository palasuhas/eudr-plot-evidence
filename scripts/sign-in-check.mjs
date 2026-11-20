/**
 * PURPOSE
 *
 *   Proves, on a real database branch and a production build, that a person can make an account,
 *   sign in and sign out; that a wrong password and a flood of attempts are refused; that the app's
 *   own database role cannot read anyone's sign-in records; and that the id Deforest Lens's saved plots are
 *   filed under is the one the signed-in person's cookie proves.
 *
 * SUMMARY
 *
 *   - Run: npm run build, then
 *     node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/sign-in-check.mjs
 *   - Starts the build on a throwaway port, signs up a throwaway account through /api/auth/, reads
 *     its session, signs out, and signs in again; changes its password from Settings' form body,
 *     which signs a second device out and keeps this one in.
 *   - Refusals beside their controls: a wrong password beside the right one; past Better Auth's
 *     sign-in limit an address is refused while another address is not, and the count is a row in
 *     the database; app_user is refused on the sessions table while auth_service reads it; signed
 *     out, the helper hands nothing to the database while signed in it hands the account's id.
 *   - Deletes the throwaway account and the rate-limit rows it made, whatever happens, and shows
 *     the plot it saved went with it; exits 1 on any failure.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   BETTER_AUTH_SECRET
 *     If .env.local has none, a random one is made for this run only, held in memory, handed to the
 *     server it starts and never written anywhere (plan 4, Q11). Sessions it signs die with the run.
 *   x-forwarded-for
 *     On Vercel it carries the visitor's address and Better Auth limits by it. Here two documentation
 *     addresses (RFC 5737) stand in for two visitors.
 *   asSignedInUser in this process
 *     The same src/lib/auth.ts as the server's, with the same secret and database, given the cookie
 *     the server set. It is how the check sees the id reaching src/lib/db.ts's asUser.
 *   Origin
 *     Better Auth refuses a cookie-bearing POST from an origin it does not trust; a browser sends
 *     Origin itself, Node's fetch does not, so it is set here.
 *
 * → ../src/lib/auth.ts
 * → ../db/migrations/0005_sign_in.sql
 * → ./shoot.mjs
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { randomBytes, randomUUID } from 'node:crypto'
import pg from 'pg'
import { withServer } from './shoot.mjs'

process.env.BETTER_AUTH_SECRET ||= randomBytes(32).toString('base64')
const PORT = 3172
const ORIGIN = `http://127.0.0.1:${PORT}`
const { asSignedInUser } = await import('@/lib/auth')
const { appPool, asUser } = await import('@/lib/db')

let failed = false
const report = (ok, what) => {
  if (!ok) failed = true
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`)
}
const refusal = promise => promise.then(() => null, error => error.code ?? error.message)

const email = `check-${randomUUID()}@example.invalid`
const password = randomBytes(18).toString('base64')
const VISITOR = '203.0.113.7'
const OTHER = '198.51.100.9'
const THIRD = '192.0.2.44'
const FOURTH = '198.51.100.23'
const authPool = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })

const post = (path, body, { cookie, from = VISITOR } = {}) =>
  fetch(`${ORIGIN}/api/auth/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: ORIGIN, 'x-forwarded-for': from, ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  })
const session = cookie =>
  fetch(`${ORIGIN}/api/auth/get-session`, { headers: { cookie, 'x-forwarded-for': VISITOR } }).then(r => r.json())
const cookieOf = response =>
  response.headers.getSetCookie().map(c => c.split(';')[0]).filter(c => !c.endsWith('=')).join('; ')

let userId
await withServer(async () => {
  try {
    const signUp = await post('sign-up/email', { email, password, name: '' })
    const signUpBody = await signUp.json()
    userId = signUpBody.user?.id
    let cookie = cookieOf(signUp)
    report(signUp.status === 200 && Boolean(userId) && cookie.length > 0, `signs up a throwaway account (${signUp.status})`)

    const first = await session(cookie)
    report(first?.user?.email === email, 'the session cookie reads back as that account')

    const signOut = await post('sign-out', {}, { cookie })
    const after = await session(cookie)
    report(signOut.status === 200 && after === null, 'signs out: the old cookie no longer opens a session')

    const wrong = await post('sign-in/email', { email, password: `${password}x` })
    const wrongBody = await wrong.json().catch(() => ({}))
    report(wrong.status === 401 && wrongBody.code === 'INVALID_EMAIL_OR_PASSWORD', `a wrong password is refused (${wrong.status} ${wrongBody.code})`)
    const right = await post('sign-in/email', { email, password }, { from: OTHER })
    cookie = cookieOf(right)
    report(right.status === 200 && (await session(cookie))?.user?.id === userId, 'the right password signs in (the control)')

    // Better Auth allows three sign-in attempts per address per ten seconds, counted per route: this
    // address has used one on sign-in, the wrong password above; sign-up is counted apart (RV9-6).
    const statuses = []
    for (let i = 0; i < 4; i++) statuses.push((await post('sign-in/email', { email, password: `${password}x` })).status)
    const other = await post('sign-in/email', { email, password: `${password}x` }, { from: THIRD })
    report(statuses.includes(429) && other.status === 401,
      `past the sign-in limit the address is refused (${statuses.join(', ')}) while another address is not (${other.status})`)
    const counted = await authPool.query(`select count(*)::int as n from auth."rateLimit" where split_part("key", '|', 1) = any($1)`, [[VISITOR, OTHER, THIRD, FOURTH]])
    report(counted.rows[0].n > 0, `the attempts are counted in the database (${counted.rows[0].n} rows in auth."rateLimit")`)

    const app = appPool()
    const appRefused = await refusal(app.query('select count(*) from auth."session"'))
    report(appRefused === '42501', `app_user cannot read the sessions table (refused: ${appRefused})`)
    const appUsers = await refusal(app.query('select count(*) from auth."user"'))
    report(appUsers === '42501', `app_user cannot read the accounts table (refused: ${appUsers})`)
    const own = await authPool.query('select count(*)::int as n from auth."session" where "userId" = $1', [userId])
    report(own.rows[0].n > 0, 'auth_service reads the sessions table (the control)')

    const headers = new Headers({ cookie, host: `127.0.0.1:${PORT}` })
    const seen = await asSignedInUser(headers, async c => (await c.query("select current_setting('app.user_id', true) as id")).rows[0].id)
    report(seen === userId, 'signed in, the database helper runs as the account the cookie proves')
    const anonymous = await asSignedInUser(new Headers({ host: `127.0.0.1:${PORT}` }), async () => 'ran')
    report(anonymous === null, 'signed out, the helper runs nothing')
    const forged = await asSignedInUser(new Headers({ cookie: 'better-auth.session_token=forged.value', host: `127.0.0.1:${PORT}` }), async () => 'ran')
    report(forged === null, 'a made-up session cookie runs nothing')

    const saved = await asSignedInUser(headers, async c => (await c.query(
      "insert into app.plots (user_id, name, outline) values (current_setting('app.user_id'), 'cascade check', '{}')")).rowCount)
    report(saved === 1, 'the signed-in account saves a plot (for the cascade below)')

    // Settings' password change (review PR26-1, PR26-4): the body ChangePassword.tsx sends.
    const elsewhere = cookieOf(await post('sign-in/email', { email, password }, { from: FOURTH }))
    report((await session(elsewhere))?.user?.id === userId, 'a second device signs in')
    const change = (currentPassword, newPassword) =>
      post('change-password', { currentPassword, newPassword, revokeOtherSessions: true }, { cookie, from: FOURTH })
    const newPassword = randomBytes(18).toString('base64')
    const wrongCurrent = await change(`${password}x`, newPassword)
    const wrongCurrentBody = await wrongCurrent.json().catch(() => ({}))
    report(wrongCurrentBody.code === 'INVALID_PASSWORD' && (await session(elsewhere))?.user?.id === userId,
      `a wrong current password is refused (${wrongCurrent.status} ${wrongCurrentBody.code}) and signs nobody out`)
    const short = await change(password, 'short')
    const shortBody = await short.json().catch(() => ({}))
    report(shortBody.code === 'PASSWORD_TOO_SHORT', `a too-short new password is refused with its own code (${short.status} ${shortBody.code})`)
    const changed = await change(password, newPassword)
    cookie = cookieOf(changed)
    report(changed.status === 200 && (await session(cookie))?.user?.id === userId, `the right current password changes it, and this device stays signed in (${changed.status})`)
    report(await session(elsewhere) === null, 'the other device is signed out')
    const old = await post('sign-in/email', { email, password }, { from: OTHER })
    const fresh = await post('sign-in/email', { email, password: newPassword }, { from: FOURTH })
    report(old.status === 401 && fresh.status === 200, `the old password is refused (${old.status}) and the new one signs in (${fresh.status})`)
  } catch (error) {
    report(false, `the check stopped: ${error.message}`)
  }
}, { port: PORT })

try {
  if (userId) {
    const gone = await authPool.query('delete from auth."user" where id = $1', [userId])
    report(gone.rowCount === 1, 'the throwaway account is deleted, with its sessions (clean-up)')
    const left = await asUser(userId, async c => (await c.query('select count(*)::int as n from app.plots')).rows[0].n)
    report(left === 0, `deleting the account deleted its saved plot (0005's cascade; ${left} left)`)
  }
  // Only this check's own stand-in addresses (review finding R7-7).
  await authPool.query(`delete from auth."rateLimit" where split_part("key", '|', 1) = any($1)`, [[VISITOR, OTHER, THIRD, FOURTH]])
} finally {
  await authPool.end()
  await appPool().end()
}
process.exit(failed ? 1 : 0)
