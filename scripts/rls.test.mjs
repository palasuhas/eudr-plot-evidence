/**
 * PURPOSE
 *
 *   Checks, without a database, the rule that decides whether a table keeps each person to their own
 *   rows. If the rule ever let a half-protected table through, a leak could pass the live check too.
 *
 * SUMMARY
 *
 *   - A table with row-level security enabled and forced passes (the control).
 *   - Enabled but not forced fails, and so does neither.
 *   - The migration file forces row-level security on every table it creates.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The last test reads db/migrations/*.sql as text: every `create table app.x` or `auth.x` must have
 *   a matching `alter table ... force row level security` in the same file. It catches a table added
 *   without it before any branch sees it; scripts/rls.mjs checks the real branch.
 *
 * → ./rls.mjs
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { unprotected } from './rls.mjs'

test('a table passes only with row-level security enabled and forced', () => {
  assert.deepEqual(unprotected([{ name: 'app.plots', enabled: true, forced: true }]), [])
  assert.deepEqual(
    unprotected([
      { name: 'app.plots', enabled: true, forced: true },
      { name: 'app.half', enabled: true, forced: false },
      { name: 'app.none', enabled: false, forced: false },
    ]),
    ['app.half', 'app.none'],
  )
})

test('every table a migration creates has row-level security forced in the same file', async () => {
  const folder = new URL('../db/migrations/', import.meta.url)
  const files = (await readdir(folder)).filter(f => f.endsWith('.sql'))
  assert.ok(files.length > 0, 'no migration found')
  for (const file of files) {
    const sql = (await readFile(new URL(file, folder), 'utf8')).toLowerCase()
    const tables = [...sql.matchAll(/create table (?:if not exists )?((?:app|auth)\.\w+)/g)].map(m => m[1])
    assert.ok(tables.length > 0 || !sql.includes('create table'), `${file}: a table outside app and auth`)
    for (const table of tables) {
      assert.ok(sql.includes(`alter table ${table} enable row level security`), `${file}: ${table} not enabled`)
      assert.ok(sql.includes(`alter table ${table} force row level security`), `${file}: ${table} not forced`)
    }
  }
})
