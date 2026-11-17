/**
 * PURPOSE
 *
 *   The accent is there to point a person at the thing to press: the main button, the
 *   second-choice button's edge, a link and the focus ring. Spread onto headings, icons or the
 *   page list on the left, it stops pointing at anything. This check fails if a heading, an icon
 *   or a row of that list is given the accent, so a later restyle cannot add it by accident.
 *
 * SUMMARY
 *
 *   - Reads every heading's opening tag in the app's pages and parts, the whole icons file and the
 *     whole rail file.
 *   - Any class painting with the accent, its tint, the main button's gradient or the edge's
 *     gradient fails.
 *   - It is seen failing on a planted accent heading, icon and rail row, beside the same in ink
 *     passing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   ACCENT
 *     The accent family's class names. The focus ring is drawn in globals.css, not by a class,
 *     so it never shows up here.
 *   headings
 *     `<h1>` to `<h6>` opening tags only: a heading's children are other elements, and a link
 *     inside one is a link.
 *
 * → ../docs/plans/6-redesign/redesign.md#what-the-owner-decided (P6D-1, P6D-2)
 * → ./result-colour.test.mjs
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const ACCENT = /\b(?:(?:text|bg|border(?:-[trblxy])?|decoration|outline|ring|fill|stroke|from|via|to|shadow)-(?:accent(?:-soft)?|gradient-(?:from|to)|edge-(?:from|to))|bg-gradient-main|edge-gradient)\b/g

/** Every accent class in `text`, as "where: class". */
export const accentIn = (where, text) => [...text.matchAll(ACCENT)].map((m) => `${where}: ${m[0]}`)

/** Every heading's opening tag in `source`. */
export const headings = (source) => [...source.matchAll(/<h[1-6]\b[^>]*>/g)].map((m) => m[0])

/** Every .tsx file under src, recursively, as [relative path, source]. */
function sources(dir = path.join(ROOT, 'src')) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sources(full)
    return entry.name.endsWith('.tsx') ? [[path.relative(ROOT, full), readFileSync(full, 'utf8')]] : []
  })
}

const read = (file) => readFileSync(path.join(ROOT, file), 'utf8')

test('no heading carries the accent', () => {
  const all = sources()
  assert.ok(all.some(([, s]) => headings(s).length > 0), 'no heading found: the check is looking at nothing')
  assert.deepEqual(all.flatMap(([file, s]) => headings(s).flatMap((h) => accentIn(file, h))), [])
})

test('no icon carries the accent', () => {
  assert.deepEqual(accentIn('icons.tsx', read('src/components/icons.tsx')), [])
})

test('no row of the rail carries the accent', () => {
  assert.deepEqual(accentIn('Rail.tsx', read('src/components/Rail.tsx')), [])
})

test('a planted accent heading, icon and rail row fail, beside the same in ink passing', () => {
  const heading = '<section><h2 className="text-17 text-accent">Title</h2></section>'
  assert.deepEqual(headings(heading).flatMap((h) => accentIn('planted', h)), ['planted: text-accent'])
  assert.deepEqual(headings(heading.replace('text-accent', 'text-ink')).flatMap((h) => accentIn('ink', h)), [])
  const icon = '<svg className="size-4 stroke-accent" />'
  assert.deepEqual(accentIn('icon', icon), ['icon: stroke-accent'])
  assert.deepEqual(accentIn('icon', icon.replace('stroke-accent', 'stroke-current')), [])
  const row = 'const ROW = "flex chosen:bg-accent-soft"'
  assert.deepEqual(accentIn('rail', row), ['rail: bg-accent-soft'])
  assert.deepEqual(accentIn('rail', row.replace('bg-accent-soft', 'bg-overlay')), [])
})
