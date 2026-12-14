/**
 * PURPOSE
 *
 *   The design reference page is only useful while it shows everything the app may use. This
 *   check fails the moment the styles gain a text size, corner, shadow or colour, the scale check
 *   a gap or weight, or ui.ts a shared look, that the page leaves out, and when the page still
 *   lists one the styles have dropped.
 *
 * SUMMARY
 *
 *   - Compares the page's list (src/app/design/scale.ts) with the names in globals.css's theme
 *     and palettes.css's shared block, and with the scale check's gaps and weights.
 *   - Checks the page draws every shared look ui.ts exports.
 *   - Seen failing on a planted new colour and a planted new shared look, beside the real code
 *     passing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   What counts
 *     From globals.css's `@theme`: each `--text-<name>` (its line height and letter spacing are
 *     part of the size), `--radius-<name>`, `--shadow-<name>` and `--color-<name>`. The page adds
 *     `full`, Tailwind's own round corner. From globals.css's first `:root`: each shadow for a shape,
 *     `--shadow-<name>-shape`, kept out of `@theme` (see its note there). From palettes.css's `:where(:root, [data-palette-swatch])`
 *     block: every custom property but `--palette-*`, which only feed the `--color-*` names.
 *   Drawn, not imported
 *     A shared look counts as drawn when the page writes it into a class: `{NAME}`, `${NAME}`.
 *
 * → ../src/app/design/page.tsx
 * → ../src/app/design/scale.ts
 * → ./design-reader.mjs
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { GAPS, WEIGHT_SCALE } from './design-reader.mjs'
import * as SCALE from '@/app/design/scale'

const ROOT = path.resolve(import.meta.dirname, '..')
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8')

/** A rule's body, up to the closing brace at the rule's own indent. */
const block = (css, opening) => {
  const start = css.indexOf(opening)
  assert.ok(start >= 0, `${opening} is not in the styles`)
  const indent = css.slice(css.lastIndexOf('\n', start) + 1, start)
  return css.slice(start, css.indexOf(`\n${indent}}`, start))
}
const names = (text, pattern) => [...text.matchAll(pattern)].map((m) => m[1])

/** Every way the page and the code disagree, as sentences; empty when they agree. */
export function disagreements({ css, palettes, ui, page, scale, gaps, weights }) {
  const theme = block(css, '@theme {')
  const shared = block(palettes, ':where(:root, [data-palette-swatch]) {')
  const want = {
    'text size': names(theme, /^\s*--text-([a-z0-9-]+?):/gm).filter((n) => !n.includes('--') && n !== '*'),
    corner: [...names(theme, /^\s*--radius-([a-z0-9-]+):/gm), 'full'],
    shadow: [...names(theme, /^\s*--shadow-([a-z0-9-]+):/gm), ...names(block(css, ':root {'), /^\s*--shadow-([a-z0-9-]+-shape):/gm)],
    colour: [
      ...names(theme, /^\s*(--color-[a-z0-9-]+):/gm),
      ...names(shared, /^\s*(--[a-z0-9-]+):/gm).filter((n) => !n.startsWith('--palette-')),
    ],
    gap: gaps.map(String),
    weight: weights.map(String),
  }
  const have = {
    'text size': scale.TEXT.map((e) => e.name),
    corner: scale.RADIUS.map((e) => e.name),
    shadow: scale.SHADOWS.map((e) => e.name),
    colour: scale.COLOURS.flatMap((g) => g.colours.map((c) => g.prefix + c.name)),
    gap: scale.GAPS.map((e) => String(e.px)),
    weight: scale.WEIGHTS.map((e) => String(e.weight)),
  }
  const out = []
  for (const kind of Object.keys(want)) {
    for (const n of want[kind]) if (!have[kind].includes(n)) out.push(`${kind} ${n} is not on the design page`)
    for (const n of have[kind]) if (!want[kind].includes(n)) out.push(`${kind} ${n} is on the design page but not in the styles`)
  }
  for (const look of names(ui, /^export const ([A-Z_]+)\b/gm)) {
    if (!new RegExp(`[{$]\\{?${look}\\}`).test(page) && !new RegExp(`\\$\\{${look}\\}`).test(page)) {
      out.push(`shared look ${look} is not drawn on the design page`)
    }
  }
  return out
}

const REAL = {
  css: read('src/app/globals.css'),
  palettes: read('src/app/palettes.css'),
  ui: read('src/components/ui.ts'),
  page: read('src/app/design/page.tsx'),
  scale: SCALE,
  gaps: GAPS,
  weights: WEIGHT_SCALE,
}

test('the design page shows every value and shared look the code has', () => {
  assert.deepEqual(disagreements(REAL), [])
})

test('a planted colour and a planted shared look fail, beside the real code passing', () => {
  const planted = {
    ...REAL,
    css: REAL.css.replace('  --color-rail:', '  --color-planted: #123456;\n  --color-rail:'),
    ui: `${REAL.ui}\nexport const PLANTED = "p-2";\n`,
  }
  assert.deepEqual(disagreements(planted), [
    'colour --color-planted is not on the design page',
    'shared look PLANTED is not drawn on the design page',
  ])
  assert.deepEqual(disagreements(REAL), [])
})

test('a value dropped from the styles but left on the page fails', () => {
  const dropped = { ...REAL, css: REAL.css.replace('--radius-main: 16px;', '') }
  assert.deepEqual(disagreements(dropped), ['corner main is on the design page but not in the styles'])
})
