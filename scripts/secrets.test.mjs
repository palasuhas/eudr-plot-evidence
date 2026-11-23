/**
 * PURPOSE
 *
 *   Deforest Lens's keys pay for things or open its data: the Copernicus key spends a free allowance of
 *   satellite pictures, the database strings reach people's accounts and saved plots, and the
 *   sign-in secret signs every session cookie. If one reached a visitor's browser, anyone could
 *   copy it. This check reads the code, and the built app when there is one, and fails if a key
 *   could leak.
 *
 * SUMMARY
 *
 *   - Fails if a key's name ever carries the prefix that publishes a value to the browser.
 *   - Fails if any code but the key's own readers names it.
 *   - Fails if a browser file imports one of those readers, directly or through another file.
 *   - Fails if the built browser files hold a key's name or, when .env.local is here, its value.
 *   - Fails if any app file but the sign-in module hands an id to the database helper (PR7-9).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Adapted from Odyss's scripts/ai-key.test.mjs (plan 2, task 9); named cdse-secret.test.mjs
 *   until plan 4's task 7 added the database strings and the sign-in secret.
 *   SECRETS
 *     Each name built from parts, so this file never holds the strings it hunts for. READERS are
 *     the only files that may name the key: its server-only module, and the scripts run from the
 *     command line that need it.
 *   publicNames, readers, clientImports, inBundle, helperCallers
 *     Pure checks, each run twice: on a planted leak that must fail it, then on the tree.
 *   inBundle
 *     `.next/static` only: that folder is what a browser downloads. Skipped with no build. The
 *     values are read from `.env.local` and only compared, never printed.
 *   helperCallers
 *     src/lib/db.ts's asUser trusts any id it is given, so in src/ only src/lib/auth.ts, which takes
 *     the id from Better Auth's checked session, may import it; and no file in src/ but db.ts may
 *     name appPool, which could set any id itself (review finding R7-3). Scripts may, to test the
 *     rules.
 *   tracked
 *     Every file git tracks or would, but markdown: a doc names the forbidden spelling to forbid
 *     it, and a doc never reaches a browser.
 *
 * → ../.env.example
 * → ../src/lib/auth.ts
 * → ../docs/plans/2-scaffold/scaffold-tasks.md
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'

const ROOT = join(import.meta.dirname, '..')

const name = (...parts) => parts.join('_')
const SECRETS = [
  { KEY: name('CDSE', 'CLIENT', 'SECRET'), READERS: ['src/lib/sources/sentinel2.ts'] },
  { KEY: name('APP', 'DATABASE', 'URL'), READERS: ['src/lib/db.ts', 'scripts/saved-plots-browser.mjs', 'scripts/row-rules-check.mjs', 'scripts/db-timeout.test.mjs'] },
  { KEY: name('AUTH', 'DATABASE', 'URL'), READERS: ['src/lib/auth.ts', 'src/lib/db.ts', 'scripts/db-timeout.test.mjs', 'scripts/row-rules-check.mjs', 'scripts/sign-in-check.mjs', 'scripts/sign-in-browser.mjs', 'scripts/dev-account.mjs', 'scripts/saved-plots-check.mjs', 'scripts/saved-plots-browser.mjs', 'scripts/sign-out-back-browser.mjs', 'scripts/delete-account-check.mjs', 'scripts/account-browser.mjs', 'scripts/result-file-check.mjs', 'scripts/ai-browser.mjs', 'scripts/ai-limit-check.mjs', 'scripts/interface-browser.mjs', 'scripts/account.test.mjs'] },
  /* The development branch's owner address: full rights there, so watched as the others are
   * (review of PR #50, L8). Only the browser checks' guard reads it, to refuse any other database. */
  { KEY: name('DEV', 'LOCAL', 'OWNER', 'URL'), READERS: ['scripts/dev-account.mjs'] },
  { KEY: name('OWNER', 'DATABASE', 'URL'), READERS: ['scripts/migrate.mjs', 'scripts/rls.mjs', 'scripts/erase-inactive-check.mjs', 'scripts/migrate-lock-check.mjs'] },
  { KEY: name('OPENROUTER', 'API', 'KEY'), READERS: ['src/lib/ai.ts', 'scripts/ai.test.mjs', 'scripts/model-trial.mjs'] },
  { KEY: name('AWS', 'SECRET', 'ACCESS', 'KEY'), READERS: ['src/lib/storage.ts', 'db/jobs/erase-inactive.mjs', 'scripts/storage.test.mjs'] },
  { KEY: name('BETTER', 'AUTH', 'SECRET'), READERS: ['src/lib/auth.ts', 'scripts/sign-in-check.mjs', 'scripts/sign-in-browser.mjs', 'scripts/dev-account.mjs', 'scripts/saved-plots-check.mjs', 'scripts/saved-plots-browser.mjs', 'scripts/sign-out-back-browser.mjs', 'scripts/delete-account-check.mjs', 'scripts/account-browser.mjs', 'scripts/result-file-check.mjs', 'scripts/ai-browser.mjs', 'scripts/interface-browser.mjs'] },
].map((secret) => ({ ...secret, PUBLIC: name('NEXT', 'PUBLIC', secret.KEY) }))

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

export const readers = (files, { KEY, READERS }) =>
  files.filter(([f, text]) => !READERS.includes(f) && text.includes(KEY)).map(([f]) => f)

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

export function clientImports(files, { READERS }) {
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
      if (READERS.includes(at)) {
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

export const helperCallers = (files) =>
  files
    .filter(([f, text]) => f.startsWith('src/') && f !== 'src/lib/db.ts' && (/\bappPool\b/.test(text) || (f !== 'src/lib/auth.ts' && /\basUser\b/.test(text))))
    .map(([f]) => f)

const SELF = 'scripts/secrets.test.mjs'
const tracked = () =>
  execSync('git ls-files -co --exclude-standard', { cwd: ROOT, encoding: 'utf8' })
    .split('\n')
    .filter((f) => f && f !== SELF && existsSync(join(ROOT, f)) && !/\.(md|png|jpe?g|pdf|ico|svg|woff2?|gz|json)$/i.test(f))
    .map((f) => [f, readFileSync(join(ROOT, f), 'utf8')])

// db/ too: db/jobs/ runs nightly with production's keys (RV9-5).
const code = () => tracked().filter(([f]) => /^(src|scripts|db)\//.test(f) && /\.(ts|tsx|mts|mjs|js)$/.test(f))

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : join(dir, e.name)))

const MODULE = 'src/lib/planted.ts'
const PLANTED = { KEY: name('PLANTED', 'KEY'), PUBLIC: name('NEXT', 'PUBLIC', 'PLANTED', 'KEY'), READERS: [MODULE] }

test('no key ever carries the browser prefix', () => {
  assert.deepEqual(publicNames([['planted.ts', `process.env.${PLANTED.PUBLIC}`]], PLANTED), ['planted.ts'], 'planted')
  const files = tracked()
  for (const secret of SECRETS) assert.deepEqual(publicNames(files, secret), [], secret.KEY)
})

test('no code but its own readers names a key', () => {
  assert.deepEqual(readers([['src/x.ts', `process.env.${PLANTED.KEY}`]], PLANTED), ['src/x.ts'], 'planted')
  assert.deepEqual(readers([[MODULE, `process.env.${PLANTED.KEY}`]], PLANTED), [], 'the reader itself may')
  const files = code()
  for (const secret of SECRETS) assert.deepEqual(readers(files, secret), [], secret.KEY)
})

test("no browser file imports a key's reader, directly or through another file", () => {
  const planted = [
    ['src/components/A.tsx', `"use client";\nimport { thing } from "@/lib/b";`],
    ['src/lib/b.ts', `export { x } from "./planted";`],
    [MODULE, `import "server-only";`],
    ['src/app/api/x/route.ts', `import { x } from "@/lib/planted";`],
  ]
  assert.deepEqual(clientImports(planted, PLANTED), [`src/components/A.tsx → src/lib/b.ts → ${MODULE}`], 'planted')
  const files = tracked().filter(([f]) => f.startsWith('src/'))
  for (const secret of SECRETS) assert.deepEqual(clientImports(files, secret), [], secret.KEY)
})

test("the built browser files hold no key's name or value", (t) => {
  assert.deepEqual(inBundle([['a.js', `x="${PLANTED.KEY}"`], ['b.js', 'secret-abc'], ['c.js', 'ok']], 'secret-abc', PLANTED), ['a.js', 'b.js'], 'planted')
  const statics = join(ROOT, '.next', 'static')
  if (!existsSync(statics)) {
    t.skip('no build: run `npm run build` to check the bundle')
    return
  }
  const built = walk(statics)
    .filter((f) => /\.(js|css|html|json|map)$/.test(f) && statSync(f).size < 20_000_000)
    .map((f) => [relative(ROOT, f), readFileSync(f, 'utf8')])
  for (const secret of SECRETS) assert.deepEqual(inBundle(built, envLocal(secret.KEY), secret), [], secret.KEY)
})

test('only the sign-in module hands an id to the database helper, and no app file reaches the pool itself', () => {
  assert.deepEqual(
    helperCallers([
      ['src/app/api/x/route.ts', 'import { asUser } from "@/lib/db"'],
      ['src/app/api/y/route.ts', 'appPool().query(sql)'],
      ['src/lib/auth.ts', 'asUser(user.id, work)'],
      ['src/lib/db.ts', 'export function appPool() {}; export function asUser() {}'],
    ]),
    ['src/app/api/x/route.ts', 'src/app/api/y/route.ts'],
    'planted',
  )
  assert.deepEqual(helperCallers(tracked()), [])
})
