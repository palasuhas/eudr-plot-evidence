/**
 * PURPOSE
 *
 *   Proves, against a real database branch, that one person can never see, change or delete another
 *   person's saved plots and results, that a saved result and an AI-call count cannot be rewritten,
 *   and that forgetting to say who is asking shows nothing at all. This is the promise Deforest Lens's sign-in
 *   and saved plots rest on.
 *
 * SUMMARY
 *
 *   - Run: node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/row-rules-check.mjs
 *   - Connects as app_user over Neon's pooler (APP_DATABASE_URL), through src/lib/db.ts's asUser,
 *     and first checks that it really is app_user, over the pooler, unable to bypass the row rules.
 *   - User A saves a plot and a result and reads them back (the controls); user B cannot read,
 *     change, delete or claim either; nobody can edit a saved plot or result; an AI-call count goes up but
 *     never down and is never deleted; an error inside asUser undoes everything; an empty id is
 *     refused; a query outside asUser sees nothing; A's id never shows up in a later transaction.
 *   - A and B are two throwaway accounts it makes through the sign-in role (AUTH_DATABASE_URL),
 *     since every saved row must belong to a real account (migration 0005).
 *   - Deletes its plot (and so its result), then both accounts, whatever happens, and exits 1 on
 *     any failure.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Throwaway accounts
 *     Each run makes two accounts with fresh random ids, so two runs never see each other's rows.
 *     They are written straight into auth."user" as auth_service, not through Better Auth's sign-up,
 *     because this check is about the row rules, not sign-in (scripts/sign-in-check.mjs is).
 *     Deleting them at the end also deletes anything left under them (0005's cascade).
 *   Refusals are checked by error code
 *     42501 is Postgres's "insufficient privilege" (a row rule or a revoked right), 23503 a broken
 *     foreign key, P0001 0003's trigger. Any other error, a typo or a dropped connection, fails the
 *     check instead of passing it (review finding PR7-13).
 *   The AI-call count leaves no row
 *     app_user cannot delete a count (0003), so those steps run in one asUser that throws on
 *     purpose at the end. That the count is gone afterwards is also the proof that an error inside
 *     asUser rolls everything back (PR7-4). Each refusal runs under a savepoint so the next can go on.
 *   "Empty in the next transaction"
 *     Twenty rounds of: asUser(A) runs, then a plain pool query reads app.user_id. Through the
 *     pooler the second may land on the same server connection or another; neither may show A.
 *   Not in npm test
 *     It needs a branch and the app_user string. Seen failing on a scratch branch whose plots policy
 *     was replaced by one letting everyone in (plan 4, task 5).
 *
 * → ../src/lib/db.ts
 * → ../db/migrations/0001_first.sql
 * → ../db/migrations/0004_results_unchangeable.sql
 * → ../db/migrations/0009_plots_unchangeable.sql
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { randomUUID } from 'node:crypto'
import pg from 'pg'
import { appPool, asUser } from '@/lib/db'

const A = `check-a-${randomUUID()}`
const B = `check-b-${randomUUID()}`
let failed = false
const report = (ok, what) => {
  if (!ok) failed = true
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`)
}
// The error code a statement is refused with, or null when it succeeds.
const refusal = promise => promise.then(() => null, error => error.code ?? error.message)
// The same, inside an open transaction: a savepoint keeps the transaction usable afterwards.
const refusalWithin = async (client, sql, params) => {
  await client.query('savepoint try_it')
  const code = await refusal(client.query(sql, params))
  await client.query(code ? 'rollback to savepoint try_it' : 'release savepoint try_it')
  return code
}

const url = process.env.APP_DATABASE_URL ?? ''
// A malformed string would put itself, password included, in Node's error (PR7-2).
const host = URL.canParse(url) ? new URL(url).hostname : 'not a valid connection string'
console.log(`branch host: ${host}`)
const pool = appPool()
const auth = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })
let id
let accounts = false
try {
  await auth.query(`insert into auth."user" (id, name, email, "emailVerified") values
    ($1, 'check A', $1 || '@example.invalid', false), ($2, 'check B', $2 || '@example.invalid', false)`, [A, B])
  accounts = true

  // PR7-3: the rest proves nothing unless it runs as app_user, through the pooler.
  report(host.includes('-pooler'), 'APP_DATABASE_URL goes through Neon\'s pooler (-pooler)')
  const [role] = (await pool.query(`
    select current_user as name, r.rolbypassrls as bypass, r.rolsuper as super,
           coalesce((select bool_or(pg_has_role(current_user, s.oid, 'member'))
                     from pg_roles s where s.rolname = 'neon_superuser'), false) as neon_super
    from pg_roles r where r.rolname = current_user`)).rows
  report(role.name === 'app_user' && !role.bypass && !role.super && !role.neon_super,
    `connected as app_user, which cannot bypass the row rules (${role.name})`)

  id = await asUser(A, async c => (await c.query(
    "insert into app.plots (user_id, name, outline) values ($1, 'check plot', '{}') returning id", [A])).rows[0].id)
  const own = await asUser(A, c => c.query('select name from app.plots where id = $1', [id]))
  report(own.rowCount === 1, 'A saves a plot and reads it back (the control)')

  const seen = await asUser(B, c => c.query('select 1 from app.plots where id = $1', [id]))
  report(seen.rowCount === 0, 'B cannot read A\'s plot')
  const changed = await refusal(asUser(B, c => c.query("update app.plots set name = 'taken' where id = $1", [id])))
  report(changed === '42501', `B cannot change A's plot (refused: ${changed})`)
  const renamed = await refusal(asUser(A, c => c.query("update app.plots set name = 'renamed' where id = $1", [id])))
  report(renamed === '42501', `nobody can edit a saved plot, not even its owner (refused: ${renamed})`)
  const removed = await asUser(B, c => c.query('delete from app.plots where id = $1', [id]))
  report(removed.rowCount === 0, 'B cannot delete A\'s plot')
  const claimed = await refusal(asUser(B, c => c.query(
    "insert into app.plots (user_id, name, outline) values ($1, 'forged', '{}')", [A])))
  report(claimed === '42501', `B cannot save a plot in A's name (refused: ${claimed})`)

  const after = await asUser(A, c => c.query('select name from app.plots where id = $1', [id]))
  report(after.rowCount === 1 && after.rows[0].name === 'check plot', 'A\'s plot is still there, unchanged')

  // Results: the same rules, plus 0001's plot-and-owner pair and 0004's "never edited".
  const resultSql = `insert into app.results (plot_id, user_id, looked_up_at, lines, ran_on_commit)
    values ($1, $2, now(), '[]', 'check') returning id`
  const resultId = await asUser(A, async c => (await c.query(resultSql, [id, A])).rows[0].id)
  const ownResult = await asUser(A, c => c.query('select 1 from app.results where id = $1', [resultId]))
  report(ownResult.rowCount === 1, 'A saves a result for the plot and reads it back (the control)')
  const otherResult = await asUser(B, c => c.query('select 1 from app.results where id = $1', [resultId]))
  report(otherResult.rowCount === 0, 'B cannot read A\'s result')
  const attached = await refusal(asUser(B, c => c.query(resultSql, [id, B])))
  report(attached === '23503', `B cannot attach a result to A's plot (refused: ${attached})`)
  const edited = await refusal(asUser(A, c => c.query(
    "update app.results set ran_on_commit = 'rewritten' where id = $1", [resultId])))
  report(edited === '42501', `nobody can edit a saved result, not even its owner (refused: ${edited})`)

  // AI-call counts, in one asUser that throws at the end so nothing is left behind.
  const ROLL_BACK = new Error('rolled back on purpose')
  const counts = {}
  await asUser(A, async c => {
    await c.query('insert into app.ai_calls (user_id, day, calls) values ($1, current_date, 1)', [A])
    counts.up = await refusalWithin(c, 'update app.ai_calls set calls = calls + 1 where user_id = $1', [A])
    counts.down = await refusalWithin(c, 'update app.ai_calls set calls = 0 where user_id = $1', [A])
    counts.wiped = await refusalWithin(c, 'delete from app.ai_calls where user_id = $1', [A])
    throw ROLL_BACK
  }).catch(error => { if (error !== ROLL_BACK) throw error })
  report(counts.up === null, 'A\'s AI-call count goes up (the control)')
  report(counts.down === 'P0001', `an AI-call count cannot go down (refused: ${counts.down})`)
  report(counts.wiped === '42501', `an AI-call count cannot be deleted (refused: ${counts.wiped})`)
  const kept = await asUser(A, c => c.query('select 1 from app.ai_calls where user_id = $1', [A]))
  report(kept.rowCount === 0, 'an error inside asUser undoes everything it did (the saved count is gone)')

  const empty = await refusal(asUser('', c => c.query('select 1')))
  report(empty === 'asUser needs a user id', 'an empty user id is refused before the database is asked')

  const outside = await pool.query('select count(*)::int as n from app.plots')
  report(outside.rows[0].n === 0, 'a query outside asUser sees no plots')

  let leaked = 0
  for (let round = 0; round < 20; round++) {
    await asUser(A, c => c.query('select 1'))
    const { rows } = await pool.query("select current_setting('app.user_id', true) as v")
    if (rows[0].v === A) leaked++
  }
  report(leaked === 0, `A's id was empty in the next transaction in 20 of 20 rounds (${leaked} showed it)`)
} catch (error) {
  report(false, `the check stopped: ${error.message}`)
} finally {
  // PR7-14: the clean-up runs even when a step above threw. Deleting the plot deletes its result.
  if (id) {
    const gone = await refusal(asUser(A, async c => {
      if ((await c.query('delete from app.plots where id = $1', [id])).rowCount !== 1) throw new Error('not found')
    }))
    report(gone === null, `A deletes the plot and its result (clean-up${gone ? `: ${gone}` : ''})`)
  }
  if (accounts) {
    const erased = await auth.query('delete from auth."user" where id = any($1)', [[A, B]])
    report(erased.rowCount === 2, 'both throwaway accounts are deleted (clean-up)')
  }
  await pool.end()
  await auth.end()
}
process.exit(failed ? 1 : 0)
