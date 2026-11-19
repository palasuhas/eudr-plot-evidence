/**
 * PURPOSE
 *
 *   The only door from Deforest Lens's code to a person's saved plots and results. Every query runs inside a
 *   transaction that first tells the database who is asking, so the database itself hands back that
 *   person's rows and nobody else's, even if the code above it has a bug.
 *
 * SUMMARY
 *
 *   - asUser(userId, work) opens a transaction, sets the user's id for that transaction only, runs
 *     the work, and commits; any error rolls everything back.
 *   - It connects as app_user, a role that cannot bypass the row rules, over Neon's pooler.
 *   - A query that does not go through asUser sees no user rows at all.
 *   - branchLabels() reads which Neon branch the app reached, for the /setup-check page. It holds no
 *     person's data, so it needs no user.
 *   - A connection that cannot be made within ten seconds fails, so a request waiting on a waking
 *     Neon gets an error instead of hanging until the function is killed.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   set_config('app.user_id', $1, true)
 *     The `true` makes it local to the transaction. Neon's pooler is PgBouncer in transaction mode,
 *     so a session-wide SET could reach the next person's request on the same server connection
 *     (https://neon.com/docs/connect/connection-pooling). After commit the setting reads '' on that
 *     connection; migration 0002 makes '' match no row.
 *   An empty id is refused here
 *     Before the database is asked, so a caller cannot reach the '' case by mistake.
 *   APP_DATABASE_URL
 *     app_user's pooled (-pooler) string for the branch in use. The app reads it only here;
 *     scripts/row-rules-check.mjs also reads it, to print and check the host.
 *   appPool() is for scripts, not app code
 *     It is exported so scripts/row-rules-check.mjs can show that a query outside asUser sees no
 *     plots (review finding PR7-8). App code goes through asUser.
 *   makePool(): one way to make a pool
 *     The app's pool here and the sign-in pool in auth.ts are made by the same function, so both
 *     refuse a missing connection string, time out and log a dropped connection alike (RV9-1).
 *   One pool per server instance, handed to attachDatabasePool
 *     Made on first use. On Vercel, a function instance can be suspended while the pool still holds
 *     idle connections, which then linger on Neon's side. Vercel's attachDatabasePool keeps the
 *     instance alive until pg's idle timeout (ten seconds by default) has closed them (owner
 *     approved @vercel/functions, 2026-11-17, Q9). It recognises a pg pool by idleTimeoutMillis in
 *     its options, which pg always sets, and does nothing off Vercel.
 *     scripts/db-timeout.test.mjs checks the pool is attached.
 *   CONNECT_TIMEOUT_MS
 *     pg waits forever for a connection by default (https://node-postgres.com/apis/pool). A Neon
 *     compute scaled to zero wakes in a few hundred milliseconds to a few seconds; ten seconds
 *     leaves room for that and still ends well inside Vercel's function limit (review PR7-17).
 *     scripts/db-timeout.test.mjs checks it against a server that never answers.
 *   branchLabels()
 *     app.setup_check has one row per branch, written by the owner; app_user may read it
 *     (migration 0001's setup_check_read). It returns every row, so a branch holding two labels
 *     shows both and fails the check.
 *   The pool's error listener
 *     Neon drops idle connections (a paused compute, a restarted pooler). Without a listener the
 *     pool's 'error' event crashes the process (https://node-postgres.com/apis/pool, "error"). The
 *     dropped connection is already removed; this only logs it (review finding PR7-1).
 *   No ORM
 *     Plain parameterised SQL through pg (owner, 2026-11-17; docs/decisions/code.md).
 *
 * → ../../scripts/row-rules-check.mjs
 * → ../app/setup-check/page.tsx
 * → ../../db/migrations/0001_first.sql
 * → ../../docs/plans/4-finish/finish-tasks.md
 */
import 'server-only'
import { attachDatabasePool } from '@vercel/functions'
import pg from 'pg'

export const CONNECT_TIMEOUT_MS = 10_000

/** A pool for one of the app's roles, read from the named variable. The app's and sign-in's pools
 * are both made here, so neither can lose a guard the other has (RV9-1). */
export function makePool(variable: 'APP_DATABASE_URL' | 'AUTH_DATABASE_URL', what: string): pg.Pool {
  const url = process.env[variable]
  // Without this, pg would quietly fall back to its PG* variables or this machine (SEC9-2).
  if (!url) throw new Error(`${variable} is not set`)
  const made = new pg.Pool({ connectionString: url, connectionTimeoutMillis: CONNECT_TIMEOUT_MS })
  made.on('error', error => console.error(`${what}: an idle connection dropped: ${error.message}`))
  attachDatabasePool(made)
  return made
}

let pool: pg.Pool | undefined

export function appPool(): pg.Pool {
  return (pool ??= makePool('APP_DATABASE_URL', 'database'))
}

export async function asUser<T>(userId: string, work: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  if (!userId) throw new Error('asUser needs a user id')
  const client = await appPool().connect()
  let broken = false
  try {
    await client.query('begin')
    await client.query("select set_config('app.user_id', $1, true)", [userId])
    const result = await work(client)
    await client.query('commit')
    return result
  } catch (error) {
    // A connection that cannot even roll back is discarded, not handed to the next request.
    await client.query('rollback').catch(() => { broken = true })
    throw error
  } finally {
    client.release(broken)
  }
}

export async function branchLabels(): Promise<string[]> {
  const { rows } = await appPool().query<{ label: string }>('select label from app.setup_check order by label')
  return rows.map(row => row.label)
}
