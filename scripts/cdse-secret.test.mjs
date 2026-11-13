/**
 * PURPOSE
 *
 *   The Copernicus key pays for satellite pictures from a free allowance. If it ever reached a
 *   visitor's browser, anyone could copy it and spend the allowance. This check reads the code,
 *   and the built app when there is one, and fails if the key could leak.
 *
 * SUMMARY
 *
 *   - Fails if the key's name ever carries the prefix that publishes a value to the browser.
 *   - Fails if any code but its one future reader names the key.
 *   - Fails if a browser file imports that reader, directly or through another file.
 *   - Fails if the built browser files hold the key's name or, when .env.local is here, its value.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Adapted from Odyss's scripts/ai-key.test.mjs (plan 2, task 9).
 *   SECRET
 *     Built from parts, so this file never holds the strings it hunts for. MODULE is where the
 *     Sentinel-2 reader will live in the next plan; until then no code may name the key at all.
 *   publicNames, readers, clientImports, inBundle
 *     Pure checks, each run twice: on a planted leak that must fail it, then on the tree.
 *   inBundle
 *     `.next/static` only: that folder is what a browser downloads. Skipped with no build. The
 *     value is read from `.env.local` and only compared, never printed.
 *   tracked
 *     Every file git tracks or would, but markdown: a doc names the forbidden spelling to forbid
 *     it, and a doc never reaches a browser.
 *
 * → ../.env.example
 * → ../docs/plans/2-scaffold/scaffold-tasks.md
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'

const ROOT = join(import.meta.dirname, '..')

const SECRET = {
  KEY: ['CDSE', 'CLIENT', 'SECRET'].join('_'),
  PUBLIC: ['NEXT', 'PUBLIC', 'CDSE'].join('_'),
  MODULE: 'src/lib/sources/sentinel2.ts',
}

/** The key's value from .env.local, or null. Never printed. */
function envLocal(name) {
  const file = join(ROOT, '.env.local')
  if (!existsSync(file)) return null
  const line = readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .find((l) => l.startsWith(`${name}=`))
  const value = line?.slice(name.length + 1).trim().replace(/^["']|["']$/g, '')
  return value || null
}

export const publicNames = (files, { PUBLIC }) => files.filter(([, text]) => text.includes(PUBLIC)).map(([f]) => f)

export const readers = (files, { KEY, MODULE }) =>
  files.filter(([f, text]) => f !== MODULE && text.includes(KEY)).map(([f]) => f)

const IMPORT = /(?:import|export)\s[^'"]*?from\s*["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)|import\s*["']([^"']+)["']/g

function target(from, spec, have) {
  let base
  if (spec.startsWith('@/')) base = join('src', spec.slice(2))
  else if (spec.startsWith('.')) base = join(dirname(from), spec)
  else return null
  base = base.replaceAll('\\', '/')
  for (const ext of ['', '.ts', '.tsx', '.mts', '/index.ts', '/index.tsx']) {
    if (have.has(base + ext)) return base + ext
  }
  return null
}

export function clientImports(files, { MODULE }) {
  const have = new Set(files.map(([f]) => f))
  const edges = new Map(
    files.map(([f, t]) => [f, [...t.matchAll(IMPORT)].map((m) => target(f, m[1] ?? m[2] ?? m[3], have)).filter(Boolean)]),
  )
  const found = []
  for (const [f, t] of files) {
    if (!/^\s*["']use client["']/m.test(t)) continue
    const seen = new Set([f])
    const queue = [[f]]
    while (queue.length) {
      const path = queue.shift()
      const at = path.at(-1)
      if (at === MODULE) {
        found.push(path.join(' → '))
        break
      }
      for (const next of edges.get(at) ?? []) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push([...path, next])
        }
      }
    }
  }
  return found
}

export const inBundle = (files, value, { KEY }) =>
  files.filter(([, text]) => text.includes(KEY) || (value && text.includes(value))).map(([f]) => f)

const SELF = 'scripts/cdse-secret.test.mjs'
const tracked = () =>
  execSync('git ls-files -co --exclude-standard', { cwd: ROOT, encoding: 'utf8' })
    .split('\n')
    .filter((f) => f && f !== SELF && existsSync(join(ROOT, f)) && !/\.(md|png|jpe?g|pdf|ico|svg|woff2?|gz|json)$/i.test(f))
    .map((f) => [f, readFileSync(join(ROOT, f), 'utf8')])

const code = () => tracked().filter(([f]) => /^(src|scripts)\//.test(f) && /\.(ts|tsx|mts|mjs|js)$/.test(f))

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : join(dir, e.name)))

const { KEY, PUBLIC, MODULE } = SECRET

test('the Copernicus key never carries the browser prefix', () => {
  assert.deepEqual(publicNames([['planted.ts', `process.env.${PUBLIC}_CLIENT_SECRET`]], SECRET), ['planted.ts'], 'planted')
  assert.deepEqual(publicNames(tracked(), SECRET), [])
})

test('no code but its one reader names the Copernicus key', () => {
  assert.deepEqual(readers([['src/x.ts', `process.env.${KEY}`]], SECRET), ['src/x.ts'], 'planted')
  assert.deepEqual(readers([[MODULE, `process.env.${KEY}`]], SECRET), [], 'the reader itself may')
  assert.deepEqual(readers(code(), SECRET), [])
})

test('no browser file imports the Copernicus reader, directly or through another file', () => {
  const planted = [
    ['src/components/A.tsx', `"use client";\nimport { thing } from "@/lib/b";`],
    ['src/lib/b.ts', `export { x } from "./sources/sentinel2";`],
    [MODULE, `import "server-only";`],
    ['src/app/api/x/route.ts', `import { x } from "@/lib/sources/sentinel2";`],
  ]
  assert.deepEqual(clientImports(planted, SECRET), [`src/components/A.tsx → src/lib/b.ts → ${MODULE}`], 'planted')
  assert.deepEqual(clientImports(tracked().filter(([f]) => f.startsWith('src/')), SECRET), [])
})

test("the built browser files hold neither the key's name nor its value", (t) => {
  assert.deepEqual(inBundle([['a.js', `x="${KEY}"`], ['b.js', 'secret-abc'], ['c.js', 'ok']], 'secret-abc', SECRET), ['a.js', 'b.js'], 'planted')
  const statics = join(ROOT, '.next', 'static')
  if (!existsSync(statics)) {
    t.skip('no build: run `npm run build` to check the bundle')
    return
  }
  const built = walk(statics)
    .filter((f) => /\.(js|css|html|json|map)$/.test(f) && statSync(f).size < 20_000_000)
    .map((f) => [relative(ROOT, f), readFileSync(f, 'utf8')])
  assert.deepEqual(inBundle(built, envLocal(KEY), SECRET), [])
})
