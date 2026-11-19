/**
 * PURPOSE
 *
 *   Makes sure every table in Deforest Lens's database has its row rules switched on and enforced, so a new
 *   table added without them is caught before it can leak anyone's data. Whether the rules
 *   themselves keep each person to their own rows is proven separately, in plan 4's task 5.
 *
 * SUMMARY
 *
 *   - Run: node --env-file=.env.local scripts/rls.mjs
 *   - Add --show-failure to watch it fail: after the normal check passes, it makes a table without
 *     row-level security inside a transaction, requires exactly that table to be flagged, and rolls
 *     back, so the branch is left as it was.
 *   - Reads OWNER_DATABASE_URL. Exits 1 when anything is unprotected, or when no table is found.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   unprotected(rows)
 *     The rule itself, kept apart from the database so `npm test` checks it offline
 *     (scripts/rls.test.mjs). A table passes only with relrowsecurity and relforcerowsecurity both
 *     true: enabled alone still lets the table's owner through.
 *   No table found fails too
 *     A check that finds nothing to check would pass on an empty or wrong branch.
 *   Views, materialised views and foreign tables are listed too
 *     A view passes only with security_invoker; the other two always fail (review finding T4-R3).
 *
 * → ./rls.test.mjs
 * → ../db/migrations/0001_first.sql
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { resolve } from 'node:path'
import pg from 'pg'

export const LIST = `
  select n.nspname || '.' || c.relname as name, c.relkind as kind,
         c.relrowsecurity as enabled, c.relforcerowsecurity as forced,
         coalesce('security_invoker=true' = any (c.reloptions), false) as invoker
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname in ('app', 'auth') and c.relkind in ('r', 'p', 'v', 'm', 'f')
  order by 1`

// A view runs with its owner's rights, and the owner bypasses the row rules, so a view passes only
// when it runs with the caller's (security_invoker). Materialised views and foreign tables can hold
// no row rules at all, so they always fail.
export function unprotected(rows) {
  return rows.filter(row => {
    if (row.kind === 'v') return !row.invoker
    if (row.kind === 'm' || row.kind === 'f') return true
    return !(row.enabled && row.forced)
  }).map(row => row.name)
}

// Returns the unprotected names, or null when there is nothing to check.
async function check(client) {
  const rows = (await client.query(LIST)).rows
  const bad = unprotected(rows)
  for (const row of rows) console.log(`${bad.includes(row.name) ? 'FAIL' : 'ok  '} ${row.name}`)
  if (rows.length === 0) console.log('FAIL no table found in app or auth')
  return rows.length === 0 ? null : bad
}

if (import.meta.filename === resolve(process.argv[1] ?? '')) {
  const url = process.env.OWNER_DATABASE_URL
  if (!url || !URL.canParse(url)) {
    // A malformed string would put itself, password included, in Node's error (PR7-2).
    console.error('OWNER_DATABASE_URL is not set, or not a valid connection string')
    process.exit(2)
  }
  const client = new pg.Client({ connectionString: url })
  await client.connect()
  console.log(`branch host: ${new URL(url).hostname}`)
  let passed
  try {
    const before = await check(client)
    passed = before?.length === 0
    if (passed && process.argv.includes('--show-failure')) {
      // The control passed just above; now the same check must flag exactly the probe.
      console.log('--- with a probe table that has no row-level security:')
      await client.query('begin')
      await client.query('create table app.rls_probe (id integer)')
      const after = await check(client)
      await client.query('rollback')
      passed = after?.length === 1 && after[0] === 'app.rls_probe'
      console.log(passed ? 'ok   exactly the probe was caught, and rolled back' : 'FAIL the probe was not caught alone')
    }
  } finally {
    await client.end()
  }
  process.exit(passed ? 0 : 1)
}
