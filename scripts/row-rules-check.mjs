/**
 * PURPOSE
 *
 *   Proves, against a real database branch, that one person can never see, change or delete another
 *   person's saved plot, and that forgetting to say who is asking shows nothing at all. This is the
 *   promise S3's sign-in and saved plots rest on.
 *
 * SUMMARY
 *
 *   - Run: node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/row-rules-check.mjs
 *   - Connects as app_user over Neon's pooler (APP_DATABASE_URL), through src/lib/db.ts's asUser.
 *   - User A saves a plot and reads it back (the control); user B cannot read, change, delete or
 *     claim it; a query outside asUser sees nothing; A's id never shows up in a later transaction.
 *   - Deletes its plot at the end, and exits 1 on any failure.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Throwaway ids
 *     Each run uses fresh random user ids, so two runs never see each other's rows.
 *   "Empty in the next transaction"
 *     Twenty rounds of: asUser(A) runs, then a plain pool query reads app.user_id. Through the
 *     pooler the second may land on the same server connection or another; neither may show A.
 *   Not in npm test
 *     It needs a branch and the app_user string. Seen failing on a scratch branch whose plots policy
 *     was replaced by one letting everyone in (plan 4, task 5).
 *
 * → ../src/lib/db.ts
 * → ../db/migrations/0001_first.sql
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { randomUUID } from 'node:crypto'
import { appPool, asUser } from '@/lib/db'

const A = `check-a-${randomUUID()}`
const B = `check-b-${randomUUID()}`
let failed = false
const report = (ok, what) => {
  if (!ok) failed = true
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`)
}

console.log(`branch host: ${new URL(process.env.APP_DATABASE_URL ?? 'postgres://unset').hostname}`)
const pool = appPool()
try {
  const id = await asUser(A, async c => (await c.query(
    "insert into app.plots (user_id, name, outline) values ($1, 'check plot', '{}') returning id", [A])).rows[0].id)
  const own = await asUser(A, c => c.query('select name from app.plots where id = $1', [id]))
  report(own.rowCount === 1, 'A saves a plot and reads it back (the control)')

  const seen = await asUser(B, c => c.query('select 1 from app.plots where id = $1', [id]))
  report(seen.rowCount === 0, 'B cannot read A\'s plot')
  const changed = await asUser(B, c => c.query("update app.plots set name = 'taken' where id = $1", [id]))
  report(changed.rowCount === 0, 'B cannot change A\'s plot')
  const removed = await asUser(B, c => c.query('delete from app.plots where id = $1', [id]))
  report(removed.rowCount === 0, 'B cannot delete A\'s plot')
  const claimed = await asUser(B, c => c.query(
    "insert into app.plots (user_id, name, outline) values ($1, 'forged', '{}')", [A])).then(() => true, () => false)
  report(!claimed, 'B cannot save a plot in A\'s name')

  const after = await asUser(A, c => c.query('select name from app.plots where id = $1', [id]))
  report(after.rowCount === 1 && after.rows[0].name === 'check plot', 'A\'s plot is still there, unchanged')

  const outside = await pool.query('select count(*)::int as n from app.plots')
  report(outside.rows[0].n === 0, 'a query outside asUser sees no plots')

  let leaked = 0
  for (let round = 0; round < 20; round++) {
    await asUser(A, c => c.query('select 1'))
    const { rows } = await pool.query("select current_setting('app.user_id', true) as v")
    if (rows[0].v === A) leaked++
  }
  report(leaked === 0, `A's id was empty in the next transaction in 20 of 20 rounds (${leaked} showed it)`)

  const gone = await asUser(A, c => c.query('delete from app.plots where id = $1', [id]))
  report(gone.rowCount === 1, 'A deletes the plot (clean-up)')
} catch (error) {
  report(false, `the check stopped: ${error.message}`)
} finally {
  await pool.end()
}
process.exit(failed ? 1 : 0)
