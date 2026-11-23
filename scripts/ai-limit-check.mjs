/**
 * PURPOSE
 *
 *   Proves the AI's daily limit is kept by the database itself: a person gets 20 requests a day,
 *   the next is refused, and one person's count never touches another's.
 *
 * SUMMARY
 *
 *   - Run: node --conditions=react-server --import ./scripts/bundler-resolve.mjs
 *     --env-file=.env.local scripts/ai-limit-check.mjs
 *   - Also reads each person's count with usedToday, what the chat's usage ring shows: B's reads
 *     none before B's first request and one after, beside A's full count (owner, 2026-11-23).
 *   - Makes two throwaway accounts in the sign-in tables, runs src/lib/ai.ts's countCall as each
 *     through src/lib/db.ts's asUser, as app_user, then deletes both accounts, which takes their
 *     counts with them (migration 0005's cascade). Exits 1 on any failure.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   No AI is asked: this checks only the count the route makes before asking.
 *
 * → ../src/lib/ai.ts, ../db/migrations/0003_ai_calls_count_up.sql
 * → ./ai.test.mjs
 */
import { randomUUID } from 'node:crypto'
import pg from 'pg'

const { countCall, usedToday, DAILY_LIMIT } = await import('@/lib/ai')
const { appPool, asUser } = await import('@/lib/db')

let failed = false
const report = (ok, what) => {
  if (!ok) failed = true
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`)
}

const auth = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })
const [A, B] = ['a', 'b'].map(x => `ai-limit-${x}-${randomUUID()}`)
try {
  for (const id of [A, B]) {
    await auth.query(`insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt")
      values ($1, '', $1 || '@example.invalid', false, now(), now())`, [id])
  }
  const answers = []
  for (let i = 0; i <= DAILY_LIMIT; i++) answers.push(await asUser(A, countCall))
  report(answers.slice(0, DAILY_LIMIT).every(Boolean), `A's first ${DAILY_LIMIT} requests are counted (the control)`)
  report(answers[DAILY_LIMIT] === false, `A's request number ${DAILY_LIMIT + 1} is refused`)
  const stored = await asUser(A, async c => (await c.query('select calls from app.ai_calls where day = current_date')).rows[0]?.calls)
  report(stored === DAILY_LIMIT, `the database holds A's count at the limit (${stored})`)
  report(await asUser(B, usedToday) === 0, 'usedToday reads none for B before B asks anything')
  report(await asUser(B, countCall), 'B\'s first request is still counted: one person\'s limit is not another\'s')
  report(await asUser(A, usedToday) === DAILY_LIMIT && await asUser(B, usedToday) === 1, 'usedToday reads each person\'s own count: A at the limit, B at one')
} catch (error) {
  report(false, `the check stopped: ${error.message}`)
} finally {
  const gone = await auth.query('delete from "user" where id = any($1)', [[A, B]])
  report(gone.rowCount === 2, 'both throwaway accounts are deleted, with their counts (clean-up)')
  await auth.end()
  await appPool().end()
}
process.exit(failed ? 1 : 0)
