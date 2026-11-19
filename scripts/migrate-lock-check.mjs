/**
 * PURPOSE
 *
 *   At launch the owner migrates production once. Two runs at once could apply a change twice, and a
 *   run stuck behind a busy table would hang with nobody knowing why. This shows the migration
 *   script refusing a second run, giving up on a held table within its timeout, and still running
 *   normally beside both.
 *
 * SUMMARY
 *
 *   - Run: node --env-file=.env.local scripts/migrate-lock-check.mjs --on <the branch's host>
 *     against the branch in OWNER_DATABASE_URL, which must already hold every migration (`local`),
 *     so no run here applies anything. The host is typed, as for migrate.mjs, so a production
 *     string left in .env.local is never migrated or locked by this check (SEC4-1).
 *   - The control: scripts/migrate.mjs runs and finds every file already applied.
 *   - With the migration lock held by another connection, it refuses and applies nothing.
 *   - With app.migrations locked by another connection, it gives up within its lock timeout.
 *   - Exits 1 on any failure.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The holder is a second connection as the same owner role, as a second run would be. The lock
 *   number is read out of scripts/migrate.mjs, so the two cannot drift.
 *
 * → ./migrate.mjs
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import pg from 'pg'

const url = process.env.OWNER_DATABASE_URL
// A malformed string would put itself, password included, in Node's error (PR7-2, SEC4-2).
if (!url || !URL.canParse(url)) {
  console.error('OWNER_DATABASE_URL is not set or is not a valid connection string')
  process.exit(2)
}
const host = new URL(url).hostname
// The person running it names the database, as migrate.mjs asks; nothing is filled in (SEC4-1).
if (!process.argv.includes('--on') || process.argv[process.argv.indexOf('--on') + 1] !== host) {
  console.error(`refusing to run: pass --on ${host} to confirm this is the branch to check`)
  process.exit(2)
}
const lock = Number(readFileSync(new URL('./migrate.mjs', import.meta.url), 'utf8').match(/const MIGRATION_LOCK = ([\d_]+)/)[1].replaceAll('_', ''))
let failed = false
const report = (passed, line) => {
  if (!passed) failed = true
  console.log(`${passed ? 'ok  ' : 'FAIL'} ${line}`)
}
const migrate = () =>
  new Promise((resolve) => {
    const started = Date.now()
    // A timeout and a fixed folder, so a lock that never times out fails the check, not hangs it (DR4-5).
    execFile(process.execPath, ['--env-file=.env.local', 'scripts/migrate.mjs', '--on', host], { timeout: 60_000, cwd: new URL('..', import.meta.url) }, (error, stdout, stderr) =>
      resolve({ code: error?.code ?? 0, out: stdout + stderr, seconds: (Date.now() - started) / 1000 }))
  })

const control = await migrate()
report(control.code === 0 && !control.out.includes('applied  ') && control.out.includes('already  '),
  `the control: a run alone finds every file already applied (exit ${control.code})`)

const holder = new pg.Client({ connectionString: url })
await holder.connect()
try {
  await holder.query('select pg_advisory_lock($1)', [lock])
  const second = await migrate()
  report(second.code !== 0 && second.out.includes('another migration run holds') && !second.out.includes('applied  '),
    `with the lock held elsewhere, a second run refuses and applies nothing (exit ${second.code})`)
  await holder.query('select pg_advisory_unlock($1)', [lock])

  await holder.query('begin')
  await holder.query('lock table app.migrations in access exclusive mode')
  const stuck = await migrate()
  report(stuck.code !== 0 && /lock timeout/.test(stuck.out) && stuck.seconds < 30,
    `with app.migrations held elsewhere, a run gives up on its lock timeout (exit ${stuck.code}, ${stuck.seconds.toFixed(1)} s)`)
  await holder.query('rollback')

  const after = await migrate()
  report(after.code === 0, `once both are let go, a run succeeds again (exit ${after.code})`)
} finally {
  await holder.end()
}
process.exit(failed ? 1 : 0)
