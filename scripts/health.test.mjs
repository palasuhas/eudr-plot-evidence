/**
 * PURPOSE
 *
 *   The uptime check must never cost anything or touch anything. This makes sure the health
 *   address still answers, and that nobody has wired it to code that could reach a map server,
 *   a database or a paid service.
 *
 * SUMMARY
 *
 *   - The health address answers 200 with `{ "ok": true }`.
 *   - Its file imports nothing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The import check reads the source text, because an import that is never called still loads
 *   its module and whatever that module connects to.
 *
 * → ../src/app/api/health/route.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { GET } from '../src/app/api/health/route.ts'

const ROUTE = path.join(import.meta.dirname, '..', 'src', 'app', 'api', 'health', 'route.ts')

test('the health address answers ok', async () => {
  const response = GET()
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { ok: true })
})

test('the health route imports nothing', () => {
  const source = readFileSync(ROUTE, 'utf8')
  const imports = source.match(/^\s*import\b.*$|\bimport\s*\(|\brequire\s*\(/gm) ?? []
  assert.deepEqual(imports, [], `the health route imports: ${imports.join(', ')}`)
})
