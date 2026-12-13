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
 *     SKIPPED is empty: every component and hook in `src/` compiles (owner, 2026-12-13, plan 13 Q3).
 *   - Fails if a component it compiles still holds a hand-written useMemo, useCallback or memo,
 *     which the compiler now does for it, unless KEPT names it with its reason.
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
 *     too (review P13-D4). A new entry is a choice, made with its reason; plan 13 fixed the five it
 *     first found by moving each shape the compiler could not read out of the component.
 *   KEPT
 *     A hand-written memo in a compiled file that guards behaviour, not only speed: a value an effect
 *     runs on, a ref callback, the print copies. It holds whatever a later compiler does. One per
 *     file, counted, so a speed-only memo beside it fails.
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

/* Each entry a file, and the shape in it the compiler cannot lower yet. None: the five plan 13 first
 * found were fixed (owner, 2026-12-13, plan 13 Q3). */
const SKIPPED = {}

/* Compiled, yet keeping a hand-written memo on purpose: each guards behaviour, not only speed, so it
 * holds whatever a later compiler does (owner, 2026-12-13, plan 13 Q6; reviews P13-D3, P13-D5). */
const KEPT = {
  'src/components/PlotLookup.tsx': 'the looked-up plot feeds the effect that zooms the map to it',
  'src/components/PlotMap.tsx': 'the file preview feeds the effect that fits the map to the file',
  'src/components/PlotQueue.tsx': 'Full keeps the hidden print copies from redrawing (review CR4-9)',
  'src/components/Workspace.tsx': 'the pane ref is a ref callback, detached and attached again if it changes',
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

test('a compiled component holds no hand-written memo but the ones kept on purpose', () => {
  /* Counted per file, so a second, speed-only memo beside a kept one fails too (review P13-R2). */
  /* With or without a type argument, nested ones too, so useMemo<Map<K, V>>(...) is counted
   * (review PR68-7, PR68F-5). */
  const MANUAL = /\b(?:useMemo|useCallback|memo)(?:<.*?>)?\(/g
  const held = {}
  for (const file of files.map(relative)) {
    if (Object.hasOwn(SKIPPED, file)) continue
    const count = readFileSync(path.join(ROOT, file), 'utf8').match(MANUAL)?.length ?? 0
    if (count) held[file] = count
  }
  assert.deepEqual(held, Object.fromEntries(Object.keys(KEPT).map((file) => [file, 1])), 'memos by hand in files the compiler handles, against the ones kept on purpose')
})
