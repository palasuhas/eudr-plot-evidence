/**
 * PURPOSE
 *
 *   Proves the nightly erasure takes exactly the accounts it should: one unused for 13 months goes,
 *   with what it saved, while one unused for 11 months stays, and so does one that was idle for 13
 *   months but signed in today. Erasing the wrong account cannot be undone, so this is checked on a
 *   real branch before the job ever runs.
 *
 * SUMMARY
 *
 *   - Run: node --conditions=react-server --import ./scripts/bundler-resolve.mjs
 *     --env-file=.env.local scripts/erase-inactive-check.mjs
 *   - Inside one transaction on the branch OWNER_DATABASE_URL names, rolled back at the end, so it
 *     leaves no row behind and changes no other account: it makes three throwaway accounts, each
 *     with a plot file in the branch's storage bucket, runs db/jobs/erase-inactive.mjs's own
 *     eraseInactive, and reads what is left, rows and files.
 *   - A file that cannot be deleted erases nothing (task 26).
 *   - Exits 1 on any failure.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Two logins (plan 4, task 21, step 4a)
 *     The throwaway accounts are made with the owner role, from the development branch in
 *     .env.local. The job's own steps then run as account_eraser, the login it uses in production
 *     (migration 0008): the owner grants itself that role and switches to it inside the
 *     transaction, so the grant goes with the rollback and no password is needed. Every statement
 *     is inside begin ... rollback.
 *   What account_eraser must not do
 *     Read a plot or an email (refused with 42501, while the owner reads the plot: the control),
 *     or delete an account used 11 months ago even when the statement names it.
 *   Account C
 *     Made idle for 13 months, then given a new session: migration 0006's trigger must move its
 *     "lastSeenAt" to now, or the job would erase someone who just signed in.
 *   Account D (RV9-2, SA9-4)
 *     Already signed in long ago and still using Deforest Lens: its "lastSeenAt" is set back 13 months after
 *     its session is made, then the session is renewed the way Better Auth renews it (an update,
 *     about once a day of use). The trigger must move "lastSeenAt" on that update too, or a person
 *     who simply stays signed in would be erased.
 *   Other accounts on the branch
 *     The statement may take other idle accounts too; the rollback keeps their rows, and their
 *     files are never touched: the check hands the job a deleteFiles that acts only on its own
 *     three ids. Files cannot be rolled back, so the check deletes its own files at the end.
 *
 * → ../db/jobs/erase-inactive.mjs, ../db/jobs/erase-inactive.sql, ../src/lib/storage.ts
 * → ../db/migrations/0006_last_seen.sql, ../db/migrations/0008_account_eraser.sql
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { randomUUID } from 'node:crypto'
import pg from 'pg'
import { eraseInactive } from '../db/jobs/erase-inactive.mjs'
const { deleteFiles, putResultFile, readResultFile } = await import('@/lib/storage')

const url = process.env.OWNER_DATABASE_URL
if (!url || !URL.canParse(url)) {
  console.error('OWNER_DATABASE_URL is not set or not a valid connection string')
  process.exit(2)
}
console.log(`branch host: ${new URL(url).hostname}`)

let failed = false
const report = (ok, what) => {
  if (!ok) failed = true
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`)
}

const [A, B, C, D] = ['idle-13', 'idle-11', 'back-today', 'renewed'].map(name => `check-${name}-${randomUUID()}`)
const client = new pg.Client({ connectionString: url })
await client.connect()
try {
  await client.query('begin')
  for (const [id, months] of [[A, 13], [B, 11], [C, 13], [D, 13]]) {
    await client.query(
      `insert into auth."user" (id, name, email, "emailVerified", "lastSeenAt")
       values ($1, '', $1 || '@example.invalid', false, now() - make_interval(months => $2))`, [id, months])
  }
  await client.query(`insert into app.plots (user_id, name, outline) values ($1, 'idle plot', '{}')`, [A])
  await client.query(
    `insert into auth."session" (id, "expiresAt", token, "updatedAt", "userId")
     values ($1, now() + interval '7 days', $1, now(), $2)`, [randomUUID(), C])
  const renewed = randomUUID()
  await client.query(
    `insert into auth."session" (id, "expiresAt", token, "updatedAt", "userId")
     values ($1, now() + interval '1 day', $1, now(), $2)`, [renewed, D])
  await client.query(`update auth."user" set "lastSeenAt" = now() - interval '13 months' where id = $1`, [D])
  await client.query(`update auth."session" set "expiresAt" = now() + interval '7 days', "updatedAt" = now() where id = $1`, [renewed])

  const ours = [A, B, C]
  for (const id of ours) await putResultFile(`${id}/plot/result.json`, `{"check":"${id}"}`)
  const fileOf = id => readResultFile(`${id}/plot/result.json`)
  report((await Promise.all(ours.map(fileOf))).every(Boolean), 'each throwaway account has a plot file in the bucket')
  const ownOnly = prefix => (ours.some(id => prefix === `${id}/`) ? deleteFiles(prefix) : Promise.resolve())
  const refusal = async (sql, params) => {
    await client.query('savepoint probe')
    try { await client.query(sql, params); return 'allowed' } catch (e) { return e.code } finally { await client.query('rollback to savepoint probe') }
  }

  const ownerReads = await client.query('select 1 from app.plots where user_id = $1', [A])
  report(ownerReads.rowCount === 1, "the owner role reads the idle account's plot (the control)")
  await client.query('grant account_eraser to current_user with set true')
  await client.query('set local role account_eraser')
  report((await client.query('select current_user as u')).rows[0].u === 'account_eraser', "the job's steps below run as account_eraser")
  report(await refusal('select * from app.plots where user_id = $1', [A]) === '42501', 'account_eraser cannot read a plot')
  report(await refusal('select email from auth."user" where id = $1', [A]) === '42501', 'account_eraser cannot read an email')
  const named = await client.query('delete from auth."user" where id = $1', [B])
  report(named.rowCount === 0, 'account_eraser cannot delete an account used 11 months ago, even when named')

  await client.query('savepoint before_failure')
  const failure = await eraseInactive(client, async () => { throw new Error('storage unreachable') }).then(() => null, e => e.message)
  await client.query('rollback to savepoint before_failure')
  const stillA = await client.query('select 1 from auth."user" where id = $1', [A])
  report(failure === 'storage unreachable' && stillA.rowCount === 1 && Boolean(await fileOf(A)),
    'a file that cannot be deleted stops the job, and the rollback keeps the account and its file')

  const erased = await eraseInactive(client, ownOnly)
  report(erased.includes(A) && !erased.some(id => [B, C, D].includes(id)), `the job ran and returned the ids it erased (${erased.length})`)
  await client.query('reset role')

  const left = new Set((await client.query('select id from auth."user" where id = any($1)', [[A, B, C, D]])).rows.map(r => r.id))
  report(!left.has(A), 'an account unused for 13 months is erased')
  report(left.has(B), 'an account unused for 11 months is kept (the control)')
  report(left.has(C), 'an account idle for 13 months that signed in today is kept')
  report(left.has(D), 'an account whose session was renewed today is kept')
  const plots = await client.query('select count(*)::int as n from app.plots where user_id = $1', [A])
  report(plots.rows[0].n === 0, 'the erased account\'s saved plot went with it')
  report(!(await fileOf(A)), 'the erased account has no plot file left')
  report(Boolean(await fileOf(B)) && Boolean(await fileOf(C)), 'the kept accounts keep their files (the control)')
} catch (error) {
  report(false, `the check stopped: ${error.message}`)
} finally {
  await client.query('rollback').catch(() => {})
  await client.end()
  for (const id of [A, B, C]) await deleteFiles(`${id}/`).catch(() => {})
}
process.exit(failed ? 1 : 0)
