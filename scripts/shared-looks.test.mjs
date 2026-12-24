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
 *   - Fails if a shared look for a button with words leaves the one height, `h-button`, or that
 *     height loses its 32 or 36 pixels (owner, 2026-12-24). FILLED_LG and PILL are the exceptions.
 *   - Shows itself catching each, beside the right spelling passing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The app's code is every .ts and .tsx file under src. A lower-case `.replace(` on text, such as
 *   a file name, is not a look and is left alone.
 *   What it does not catch
 *     A button given another height where it is used, or by a style file. A look edited another way: a replace on a copy (`${FIELD}`.replace), a split and filter, or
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
import * as ui from '@/components/ui'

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

/** Each button look with words that is not at the one height. FILLED_LG is taller and PILL smaller, by
 *  the owner's choice, so neither is listed. */
const WORD_BUTTONS = ['FILLED', 'OUTLINE', 'OUTLINE_ICON', 'GREY', 'OUTLINE_DELETE', 'BARE']
const offHeight = (looks) => WORD_BUTTONS.filter((n) => {
  const heights = (looks[n] ?? '').split(' ').filter((c) => /^(\S+:)?((min|max)-)?h-/.test(c))
  return heights.length !== 1 || heights[0] !== 'h-button'
})

test('every button with words is one height', () => {
  assert.deepEqual(offHeight(ui), [])
})

test('the one height is 32 pixels, and 36 on a phone or under a finger', () => {
  const css = readFileSync(path.join(ROOT, 'src/app/globals.css'), 'utf8')
  assert.match(css, /--spacing-button: var\(--control-standard\);/)
  assert.match(css, /@media \(width < 768px\), \(pointer: coarse\) \{\s*:root \{\s*--spacing-button: var\(--control-primary\);/)
  assert.match(css, /--control-standard: 2rem;/)
  assert.match(css, /--control-primary: 2\.25rem;/)
})

test('a planted second height fails, beside the shared one passing', () => {
  assert.deepEqual(offHeight({ ...ui, GREY: 'inline-flex h-button px-3' }), [])
  assert.deepEqual(offHeight({ ...ui, GREY: 'inline-flex h-control px-3' }), ['GREY'])
  assert.deepEqual(offHeight({ ...ui, GREY: 'inline-flex h-button max-md:h-10 px-3' }), ['GREY'])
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
