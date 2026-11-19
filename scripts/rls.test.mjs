/**
 * PURPOSE
 *
 *   Checks, without a database, the rule that decides whether a table keeps its row rules on. If the
 *   rule ever let a half-protected table through, a leak could pass the live check too.
 *
 * SUMMARY
 *
 *   - A table with row-level security enabled and forced passes (the control); enabled but not
 *     forced fails, and so does neither.
 *   - A view passes only when it runs with the caller's rights; materialised views always fail.
 *   - Every table a migration creates is in app or auth and has row-level security forced.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The last test reads db/migrations/*.sql as text, with whitespace collapsed: each `create table`
 *   (unlogged too) must name an app. or auth. table, quoted or not (Better Auth's names are quoted),
 *   so scripts/rls.mjs can see it, and must have a matching `alter table ... force row level
 *   security` in the same file. scripts/rls.mjs checks the real branch; this catches a gap before
 *   any branch sees it.
 *
 * → ./rls.mjs
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { unprotected } from './rls.mjs'

test('a table passes only with row-level security enabled and forced', () => {
  assert.deepEqual(unprotected([{ name: 'app.plots', kind: 'r', enabled: true, forced: true }]), [])
  assert.deepEqual(
    unprotected([
      { name: 'app.plots', kind: 'r', enabled: true, forced: true },
      { name: 'app.half', kind: 'r', enabled: true, forced: false },
      { name: 'app.none', kind: 'p', enabled: false, forced: false },
    ]),
    ['app.half', 'app.none'],
  )
})

test('a view passes only when it runs with the caller\'s rights', () => {
  assert.deepEqual(unprotected([{ name: 'app.mine', kind: 'v', invoker: true }]), [])
  assert.deepEqual(
    unprotected([
      { name: 'app.mine', kind: 'v', invoker: true },
      { name: 'app.everyone', kind: 'v', invoker: false },
      { name: 'app.cached', kind: 'm', invoker: false },
    ]),
    ['app.everyone', 'app.cached'],
  )
})

test('every table a migration creates has row-level security forced in the same file', async () => {
  const folder = new URL('../db/migrations/', import.meta.url)
  const files = (await readdir(folder)).filter(f => f.endsWith('.sql'))
  assert.ok(files.length > 0, 'no migration found')
  for (const file of files) {
    const sql = (await readFile(new URL(file, folder), 'utf8')).toLowerCase().replace(/\s+/g, ' ')
    const tables = [...sql.matchAll(/create (?:unlogged )?table (?:if not exists )?((?:app|auth)\.(?:\w+|"\w+"))/g)].map(m => m[1])
    const created = sql.match(/create (?:unlogged )?table/g)?.length ?? 0
    assert.equal(tables.length, created, `${file}: a table outside app and auth, which scripts/rls.mjs would not see`)
    for (const table of tables) {
      assert.ok(sql.includes(`alter table ${table} enable row level security`), `${file}: ${table} not enabled`)
      assert.ok(sql.includes(`alter table ${table} force row level security`), `${file}: ${table} not forced`)
    }
  }
})
