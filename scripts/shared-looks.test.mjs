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
 *   - Fails on any shared look, a name ui.ts, page-looks.ts or settings-looks.ts exports, followed
 *     by `.replace(` or `.replaceAll(` in the app's code. Another capitalised name, such as a web
 *     address, may be edited (review PR74-R4). A look in another size or colour is its own name.
 *   - Fails on a hover over the lookup's map, or on Undo and Clear wherever their rule sits, typed
 *     as its own colour rather than one of the map's named hovers in palettes.css (PR72-R7, PR74-R1).
 *   - Shows itself catching each, beside the right spelling passing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The app's code is every .ts and .tsx file under src. A lower-case `.replace(` on text, such as
 *   a file name, is not a look and is left alone.
 *   What it does not catch
 *     A look edited another way: a replace on a copy (`${FIELD}`.replace), a split and filter, or
 *     a page's own looks held in an object (About's `LOOKS.panel.symbol`). A reviewer still reads
 *     for those.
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

/** The names the shared-look files export. */
const LOOKS = new Set(['ui.ts', 'page-looks.ts', 'settings-looks.ts']
  .flatMap((f) => [...readFileSync(path.join(ROOT, 'src/components', f), 'utf8').matchAll(/^export const ([A-Z][A-Z0-9_]+)\b/gm)].map((m) => m[1])))

/** Each look changed by replacing its words, as "file: NAME.replace(". */
const replaced = (files) => files.flatMap(({ file, text }) => [...text.matchAll(/\b([A-Z][A-Z0-9_]+)\.replace(All)?\(/g)]
  .filter((m) => LOOKS.has(m[1])).map((m) => `${file}: ${m[0]}`))

/** Each hover over the map, or on Undo and Clear, whose background is typed, not one of the map's
 *  named hovers. */
const typedMapHovers = (css) => [...css.matchAll(/^[^{}]*\.(map|drawStrip|drawActions|clearTool)\b[^{}]*:hover[^{}]*\{([^}]*)\}/gm)]
  .filter((m) => /background(-color)?\s*:/.test(m[2]) && !/background(-color)?\s*:\s*var\(--map-hover(-raised)?\)/.test(m[2]))
  .map((m) => m[0].trim())

const lookup = readFileSync(path.join(ROOT, 'src/components/LookupWorkspace.module.css'), 'utf8')

test('no shared look is changed by replacing words in it', () => {
  assert.deepEqual(replaced(code), [])
})

test('a planted replacement fails, beside its named variant passing', () => {
  const right = { file: 'src/Planted.tsx', text: 'const a = ROW_LINK_DELETE; const b = name.replace(".json", ""); const c = GUIDANCE_URL.replace("{code}", code)' }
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
  const wrongOffMap = '.workspace .clearTool:not(:disabled):hover { background: var(--color-hover); }\n'
  assert.deepEqual(typedMapHovers(right), [])
  assert.equal(typedMapHovers(wrong).length, 1)
  assert.equal(typedMapHovers(wrongOffMap).length, 1)
})
