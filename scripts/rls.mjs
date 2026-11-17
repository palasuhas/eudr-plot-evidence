/**
 * PURPOSE
 *
 *   Proves that every table in S3's database lets each person reach only their own rows. It lists
 *   every table in the app and auth schemas and fails on any that lacks forced row-level security, so
 *   a new table added without it is caught before it can leak anyone's data.
 *
 * SUMMARY
 *
 *   - Run: node --env-file=.env.local scripts/rls.mjs
 *   - Add --show-failure to watch it fail once: it makes a table without row-level security inside a
 *     transaction, checks, and rolls back, so the branch is left as it was.
 *   - Reads OWNER_DATABASE_URL. Exits 1 when any table is unprotected, or when no table is found.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   unprotected(rows)
 *     The rule itself, kept apart from the database so `npm test` checks it offline
 *     (scripts/rls.test.mjs). A table passes only with relrowsecurity and relforcerowsecurity both
 *     true: enabled alone still lets the table's owner through.
 *   No table found fails too
 *     A check that finds nothing to check would pass on an empty or wrong branch.
 *   Partitioned tables (relkind 'p') are listed as well as plain ones.
 *
 * → ./rls.test.mjs
 * → ../db/migrations/0001_first.sql
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { resolve } from 'node:path'
import pg from 'pg'

export const LIST = `
  select n.nspname || '.' || c.relname as name, c.relrowsecurity as enabled, c.relforcerowsecurity as forced
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname in ('app', 'auth') and c.relkind in ('r', 'p')
  order by 1`

export function unprotected(rows) {
  return rows.filter(row => !(row.enabled && row.forced)).map(row => row.name)
}

async function check(client) {
  const rows = (await client.query(LIST)).rows
  for (const row of rows) console.log(`${row.enabled && row.forced ? 'ok  ' : 'FAIL'} ${row.name}`)
  const bad = unprotected(rows)
  if (rows.length === 0) console.log('FAIL no table found in app or auth')
  return rows.length > 0 && bad.length === 0
}

if (import.meta.filename === resolve(process.argv[1] ?? '')) {
  const url = process.env.OWNER_DATABASE_URL
  if (!url) {
    console.error('OWNER_DATABASE_URL is not set')
    process.exit(2)
  }
  const client = new pg.Client({ connectionString: url })
  await client.connect()
  console.log(`branch host: ${new URL(url).hostname}`)
  let passed
  try {
    if (process.argv.includes('--show-failure')) {
      await client.query('begin')
      await client.query('create table app.rls_probe (id integer)')
      passed = await check(client)
      await client.query('rollback')
      console.log(passed ? 'FAIL the probe table without row-level security was not caught' : 'ok   the probe was caught and rolled back')
      passed = !passed
    } else {
      passed = await check(client)
    }
  } finally {
    await client.end()
  }
  process.exit(passed ? 0 : 1)
}
