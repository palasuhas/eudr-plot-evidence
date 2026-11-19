/**
 * PURPOSE
 *
 *   Applies Deforest Lens's database changes, in order, to one Neon branch, and remembers which it has applied,
 *   so every branch ends up with the same tables and none is changed twice. Only the owner's direct
 *   connection is used, and only on a development branch unless the owner runs it on production:
 *   once, at launch, with production's string in .env.local for that run only (PR7-12).
 *
 * SUMMARY
 *
 *   - Run: node --env-file=.env.local scripts/migrate.mjs --on <the branch's host>
 *   - Reads OWNER_DATABASE_URL, the owner's direct (not -pooler) connection string, and refuses to
 *     write unless --on names that string's host, so nothing is migrated that nobody named.
 *   - Applies each file in db/migrations/ not yet listed in app.migrations, each in its own
 *     transaction, so a failing file changes nothing.
 *   - Refuses to start while another run holds this branch's migration lock, and gives up on any
 *     table lock it would wait more than 10 seconds for, rather than hanging (PR7-10).
 *   - Prints the branch's host, then each file applied or already there.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Why not drizzle-kit
 *     It pulls in esbuild, whose install script fails plan 3's checks; the owner chose plain SQL
 *     files and this runner on 2026-11-17 (plan 4, task 4).
 *   app.migrations
 *     The ledger. Made here before any file runs, with row-level security forced like every other
 *     table and no policy, so only a role with BYPASSRLS (the owner) can read or write it.
 *   The lock
 *     A session-level advisory lock, so it lasts until this connection ends, on the direct
 *     connection only (the pooler would hand it to another client). Taken before the ledger is read,
 *     so a second run never applies a file the first is applying. lock_timeout covers the other
 *     wait: a table held by the app or a person's query.
 *   Refuses a -pooler string
 *     Neon's pooler runs PgBouncer in transaction mode; migrations need the direct connection
 *     (https://neon.com/docs/connect/connection-pooling).
 *
 * → ../db/migrations/0001_first.sql
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { readdir, readFile } from 'node:fs/promises'
import pg from 'pg'

const url = process.env.OWNER_DATABASE_URL
if (!url) {
  console.error('OWNER_DATABASE_URL is not set: put the owner\'s direct connection string in .env.local')
  process.exit(2)
}
// A malformed string would put itself, password included, in Node's error (review finding PR7-2).
if (!URL.canParse(url)) {
  console.error('OWNER_DATABASE_URL is not a valid connection string')
  process.exit(2)
}
const host = new URL(url).hostname
if (host.includes('-pooler')) {
  console.error('OWNER_DATABASE_URL is a pooled string; migrations need the direct one (no -pooler)')
  process.exit(2)
}
// Writes only to a database the person running it named on the command line (review finding T4-R5),
// so a production string left in .env.local is never changed by accident.
const named = process.argv[process.argv.indexOf('--on') + 1]
if (!process.argv.includes('--on') || named !== host) {
  console.error(`refusing to write: pass --on ${host} to confirm this is the database to migrate`)
  process.exit(2)
}

/* Any fixed number, the same in every run: the advisory lock's name. */
const MIGRATION_LOCK = 4_2026_11_17
const folder = new URL('../db/migrations/', import.meta.url)
const files = (await readdir(folder)).filter(f => f.endsWith('.sql')).sort()

const client = new pg.Client({ connectionString: url })
await client.connect()
console.log(`branch host: ${host}`)
try {
  await client.query("set lock_timeout = '10s'")
  const { rows: [{ locked }] } = await client.query('select pg_try_advisory_lock($1) as locked', [MIGRATION_LOCK])
  if (!locked) throw new Error("another migration run holds this branch's lock; nothing was applied. Try again once it ends")
  await client.query(`
    create schema if not exists app;
    create table if not exists app.migrations (name text primary key, applied_at timestamptz not null default now());
    alter table app.migrations enable row level security;
    alter table app.migrations force row level security;`)
  const done = new Set((await client.query('select name from app.migrations')).rows.map(r => r.name))
  for (const file of files) {
    if (done.has(file)) { console.log(`already  ${file}`); continue }
    const sql = await readFile(new URL(file, folder), 'utf8')
    await client.query('begin')
    try {
      await client.query(sql)
      await client.query('insert into app.migrations (name) values ($1)', [file])
      await client.query('commit')
      console.log(`applied  ${file}`)
    } catch (error) {
      // A dropped connection makes the rollback throw too; report the first error, not that one.
      await client.query('rollback').catch(() => {})
      throw new Error(`${file} failed and was rolled back: ${error.message}`)
    }
  }
} finally {
  await client.end()
}
