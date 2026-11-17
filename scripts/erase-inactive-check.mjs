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
 *   - Run: node --env-file=.env.local scripts/erase-inactive-check.mjs
 *   - Inside one transaction on the branch OWNER_DATABASE_URL names, rolled back at the end, so it
 *     leaves nothing behind and changes no other account: it makes three throwaway accounts, runs
 *     db/jobs/erase-inactive.sql exactly as the job does, and reads what is left.
 *   - Exits 1 on any failure.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The owner role
 *     The job runs as production's owner role, so the check does too, on the development branch in
 *     .env.local. Every statement is inside begin ... rollback.
 *   Account C
 *     Made idle for 13 months, then given a new session: migration 0006's trigger must move its
 *     "lastSeenAt" to now, or the job would erase someone who just signed in.
 *   Other accounts on the branch
 *     The statement may count other idle accounts too; the rollback keeps them. The check looks
 *     only at its own three.
 *
 * → ../db/jobs/erase-inactive.sql
 * → ../db/migrations/0006_last_seen.sql
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import pg from 'pg'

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

const sql = await readFile(new URL('../db/jobs/erase-inactive.sql', import.meta.url), 'utf8')
const [A, B, C] = ['idle-13', 'idle-11', 'back-today'].map(name => `check-${name}-${randomUUID()}`)
const client = new pg.Client({ connectionString: url })
await client.connect()
try {
  await client.query('begin')
  for (const [id, months] of [[A, 13], [B, 11], [C, 13]]) {
    await client.query(
      `insert into auth."user" (id, name, email, "emailVerified", "lastSeenAt")
       values ($1, '', $1 || '@example.invalid', false, now() - make_interval(months => $2))`, [id, months])
  }
  await client.query(`insert into app.plots (user_id, name, outline) values ($1, 'idle plot', '{}')`, [A])
  await client.query(
    `insert into auth."session" (id, "expiresAt", token, "updatedAt", "userId")
     values ($1, now() + interval '7 days', $1, now(), $2)`, [randomUUID(), C])

  const { rows } = await client.query(sql)
  report(Number(rows[0].erased) >= 1, `the job's statement ran and reports a count (${rows[0].erased})`)

  const left = new Set((await client.query('select id from auth."user" where id = any($1)', [[A, B, C]])).rows.map(r => r.id))
  report(!left.has(A), 'an account unused for 13 months is erased')
  report(left.has(B), 'an account unused for 11 months is kept (the control)')
  report(left.has(C), 'an account idle for 13 months that signed in today is kept')
  const plots = await client.query('select count(*)::int as n from app.plots where user_id = $1', [A])
  report(plots.rows[0].n === 0, 'the erased account\'s saved plot went with it')
} catch (error) {
  report(false, `the check stopped: ${error.message}`)
} finally {
  await client.query('rollback').catch(() => {})
  await client.end()
}
process.exit(failed ? 1 : 0)
