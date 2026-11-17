/**
 * PURPOSE
 *
 *   The only door from S3's code to a person's saved plots and results. Every query runs inside a
 *   transaction that first tells the database who is asking, so the database itself hands back that
 *   person's rows and nobody else's, even if the code above it has a bug.
 *
 * SUMMARY
 *
 *   - asUser(userId, work) opens a transaction, sets the user's id for that transaction only, runs
 *     the work, and commits; any error rolls everything back.
 *   - It connects as app_user, a role that cannot bypass the row rules, over Neon's pooler.
 *   - A query that does not go through asUser sees no user rows at all.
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
 *     app_user's pooled (-pooler) string for the branch in use. Read only here.
 *   One pool per server instance
 *     Made on first use. Vercel's attachDatabasePool is added when the app first runs on Vercel
 *     (task 6), where it closes idle connections before a function sleeps.
 *   No ORM
 *     Plain parameterised SQL through pg (owner, 2026-11-17; docs/decisions/code.md).
 *
 * → ../../scripts/row-rules-check.mjs
 * → ../../db/migrations/0001_first.sql
 * → ../../docs/plans/4-finish/finish-tasks.md
 */
import 'server-only'
import pg from 'pg'

let pool: pg.Pool | undefined

export function appPool(): pg.Pool {
  if (!pool) {
    const url = process.env.APP_DATABASE_URL
    if (!url) throw new Error('APP_DATABASE_URL is not set')
    pool = new pg.Pool({ connectionString: url })
  }
  return pool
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
