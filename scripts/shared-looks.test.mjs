/**
 * PURPOSE
 *
 *   A shared look is one string of style words that many places use. A place that wants it in
 *   another size or colour once took the string and replaced words in it. The day the look's
 *   words change, that replacement finds nothing and silently does nothing, and the place keeps
 *   the wrong size or colour with no error anywhere (review DS10-R7). This check fails the moment
 *   such a replacement comes back.
 *
 * SUMMARY
 *
 *   - Fails on any shared look, a name in capitals, followed by `.replace(` or `.replaceAll(`, in
 *     the app's code. A look in another size or colour is its own name in ui.ts or a page's looks.
 *   - Fails on a hover over the lookup's map typed as its own colour mix, rather than one of the
 *     map's named hovers in palettes.css (review PR72-R7).
 *   - Shows itself catching each, beside the right spelling passing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The app's code is every .ts and .tsx file under src. A lower-case `.replace(` on text, such as
 *   a file name, is not a look and is left alone.
 *
 * → ../src/components/ui.ts
 * → ../src/components/LookupWorkspace.module.css
 * → ../docs/plans/14-design-system/design-system-tasks.md
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const code = readdirSync(path.join(ROOT, 'src'), { recursive: true })
  .filter((f) => /\.tsx?$/.test(f))
  .map((f) => ({ file: path.join('src', f).replaceAll('\\', '/'), text: readFileSync(path.join(ROOT, 'src', f), 'utf8') }))

/** Each look changed by replacing its words, as "file: NAME.replace(". */
const replaced = (files) => files.flatMap(({ file, text }) => [...text.matchAll(/\b([A-Z][A-Z0-9_]+)\.replace(All)?\(/g)].map((m) => `${file}: ${m[0]}`))

/** Each hover over the map whose background is typed, not one of the map's named hovers. */
const typedMapHovers = (css) => [...css.matchAll(/^[^{}]*\.map\b[^{}]*:hover[^{}]*\{([^}]*)\}/gm)]
  .filter((m) => /background(-color)?\s*:/.test(m[1]) && !/background(-color)?\s*:\s*var\(--map-hover(-raised)?\)/.test(m[1]))
  .map((m) => m[0].trim())

const lookup = readFileSync(path.join(ROOT, 'src/components/LookupWorkspace.module.css'), 'utf8')

test('no shared look is changed by replacing words in it', () => {
  assert.deepEqual(replaced(code), [])
})

test('a planted replacement fails, beside its named variant passing', () => {
  const right = { file: 'src/Planted.tsx', text: 'const a = ROW_LINK_DELETE; const b = name.replace(".json", "")' }
  const wrong = { file: 'src/Planted.tsx', text: 'const a = ROW_LINK.replace("text-accent", "text-error")' }
  assert.deepEqual(replaced([right]), [])
  assert.deepEqual(replaced([wrong]), ['src/Planted.tsx: ROW_LINK.replace('])
})

test('every hover over the lookup map takes one of the map\'s named hovers', () => {
  assert.deepEqual(typedMapHovers(lookup), [])
})

test('a planted typed hover over the map fails, beside a named one passing', () => {
  const right = '.workspace .map .tool:hover { background: var(--map-hover-raised); }\n'
  const wrong = '.workspace .map .tool:hover { background: color-mix(in srgb, var(--color-raised), var(--color-ink) 8%); }\n'
  assert.deepEqual(typedMapHovers(right), [])
  assert.equal(typedMapHovers(wrong).length, 1)
})
