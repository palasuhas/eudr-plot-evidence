/**
 * PURPOSE
 *
 *   The React Compiler makes the app's screens skip work that has not changed, but it quietly
 *   leaves out any component it cannot handle, and then that component runs as it always did. This
 *   check runs every file in `src/` through the compiler, as the build does, and fails if a
 *   component is left out that is not named here with its reason, so a skip is always a choice.
 *
 * SUMMARY
 *
 *   - Runs the installed compiler over every `.ts` and `.tsx` file in `src/`, offline, with the
 *     options Next.js gives it (plan 13, task 6).
 *   - Fails if the components and hooks it skips are not exactly SKIPPED, or if it compiles none.
 *   - Fails if a component it compiles still holds a hand-written useMemo, useCallback or memo,
 *     which the compiler now does for it; a skipped one keeps its own.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Babel
 *     The copy inside Next.js (`next/dist/compiled/babel/core`), so the check adds no dependency of
 *     its own; only `babel-plugin-react-compiler` is new, and the build needs it anyway. Only the
 *     compiler's log is read; nothing is written.
 *   The options
 *     Next.js passes none of its own for React 19 but `environment` (get-babel-loader-config.js),
 *     and applies the compiler to browser code only. Server files are run through it here too;
 *     the compiler leaves a file with no component or hook alone.
 *   SKIPPED
 *     Each entry is a file holding one function the compiler cannot lower yet, as its log says.
 *     The check counts the skipped functions per file, so a second skip inside a named file fails
 *     too (review P13-D4). Fixing one means taking its entry out here and its hand-written memo out
 *     there.
 *
 * → ../next.config.ts, ../docs/decisions/code.md
 * → ../docs/plans/13-ai-and-checks/ai-and-checks-tasks.md
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

const require = createRequire(import.meta.url)
const babel = require('next/dist/compiled/babel/core')
const compiler = require('babel-plugin-react-compiler')
const ROOT = path.join(import.meta.dirname, '..')

/* Left uncompiled during plan 13's unattended run (Q3), each for a shape the compiler cannot
 * lower yet. They run as they always did. */
const SKIPPED = {
  'src/components/AccountForm.tsx': 'optional chaining inside a try block',
  'src/components/ChangePassword.tsx': 'a try block with a finally clause',
  'src/components/PlotLookup.tsx': 'an import() inside the component',
  'src/components/useLookupIntake.ts': 'a try block with no catch clause',
  'src/components/Waiting.tsx': 'a try block with no catch clause',
}

const files = []
;(function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.tsx?$/.test(entry.name) && !entry.name.endsWith('.d.ts')) files.push(full)
  }
})(path.join(ROOT, 'src'))
const relative = (file) => path.relative(ROOT, file).split(path.sep).join('/')

const events = []
for (const file of files) {
  babel.transformSync(readFileSync(file, 'utf8'), {
    filename: file, babelrc: false, configFile: false, code: false, ast: false,
    parserOpts: { plugins: ['typescript', 'jsx'] },
    plugins: [[compiler, { environment: { enableNameAnonymousFunctions: false }, logger: { logEvent: (name, event) => events.push({ file: relative(name), ...event }) } }]],
  })
}
const compiled = events.filter((e) => e.kind === 'CompileSuccess')
const skipped = events.filter((e) => e.kind === 'CompileError' || e.kind === 'PipelineError' || e.kind === 'CompileSkip')

test('the compiler compiles every component and hook but the ones named, with their reasons', () => {
  assert.ok(compiled.length > 100, `only ${compiled.length} functions compiled`)
  const left = {}
  for (const { file } of skipped) left[file] = (left[file] ?? 0) + 1
  const named = Object.fromEntries(Object.keys(SKIPPED).map((file) => [file, 1]))
  assert.deepEqual(left, named, `skipped, one function per named file: ${JSON.stringify(skipped.map((e) => [e.file, e.fnLoc?.start?.line, e.detail?.reason ?? e.reason]))}`)
})

test('a compiled component holds no hand-written memo; a skipped one may', () => {
  const MANUAL = /\b(useMemo|useCallback|memo)\(/
  const held = files.map(relative).filter((file) => !Object.hasOwn(SKIPPED, file) && MANUAL.test(readFileSync(path.join(ROOT, file), 'utf8')))
  assert.deepEqual(held, [], 'files the compiler handles that still memoise by hand')
  assert.ok(Object.keys(SKIPPED).some((file) => MANUAL.test(readFileSync(path.join(ROOT, file), 'utf8'))), 'the control: a skipped file keeps its own')
})
