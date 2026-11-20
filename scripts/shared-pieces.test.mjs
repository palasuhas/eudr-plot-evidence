/**
 * PURPOSE
 *
 *   Every redesigned page is built from five shared pieces: a tile, a fold, a facts row, a step
 *   strip and a summary tile. If one drifts, every page drifts with it; if a tile is put inside a
 *   tile, the page reads as boxes in boxes and the layers stop meaning anything. This check holds
 *   the pieces to the plan.
 *
 * SUMMARY
 *
 *   - Each piece is in the shared-style file, on the tile layer, with the corner the plan names.
 *   - A fold is the browser's <details>, its height runs on the entrance and exit lengths, and
 *     reduced motion cuts it.
 *   - No tile, fold, step or summary tile sits inside another, anywhere in the app's parts; it is
 *     seen failing on a planted tile in a tile beside two tiles side by side passing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   BOXES
 *     The shared strings that draw a box on the next layer. A region opened with one of them, by
 *     `className={NAME}` or inside a template string, must not hold another.
 *   region
 *     result-colour.test.mjs's: an element's source from its opening tag to its closing one.
 *
 * → ../src/components/ui.ts, ../src/app/globals.css
 * → ../docs/plans/6-redesign/redesign.md#the-shape
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { region } from './jsx-region.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const UI = readFileSync(path.join(ROOT, 'src/components/ui.ts'), 'utf8')
const CSS = readFileSync(path.join(ROOT, 'src/app/globals.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const BOXES = ['TILE', 'FOLD', 'STEP', 'SUMMARY_TILE']

/** The value of `export const NAME = …;` in ui.ts. */
const shared = (name) => new RegExp(`export const ${name} =([\\s\\S]*?);`).exec(UI)?.[1] ?? ''

/** Every box opened inside another box in `source`, as "where: OUTER holds INNER". */
export function nested(where, source) {
  const found = []
  for (const outer of BOXES) {
    for (const marker of [`{${outer}}`, `\${${outer}}`]) for (const r of region(source, marker)) {
      // The opening tag ends at the first ">" after the marker: an arrow function before it,
      // `onToggle={(e) => …}`, holds a ">" too.
      const inner = r.slice(r.indexOf('>', r.indexOf(marker)) + 1)
      for (const name of BOXES) if (new RegExp(`[{]${name}[}]`).test(inner)) found.push(`${where}: ${outer} holds ${name}`)
    }
  }
  return found
}

test('each piece is in the shared-style file, on the tile layer', () => {
  for (const name of ['TILE', 'FOLD', 'STEP', 'SUMMARY_TILE']) {
    assert.match(shared(name), /bg-\(--tile\)/, `${name} is not on the tile layer`)
    assert.match(shared(name), /rounded-panel/, `${name} has not the panel's corner`)
  }
  for (const name of ['TILES', 'FOLD_SUMMARY', 'FOLD_BODY', 'FACTS', 'FACT_LABEL', 'STEPS', 'COUNT'])
    assert.ok(shared(name), `${name} is missing`)
  assert.match(shared('STEPS'), /\bsteps\b/, 'the step strip lost the class its arrows hang on')
  assert.match(CSS, /--tile:\s*var\(--color-surface\)/, 'tiles must use the card surface')
})

test('a tile inside a surface-coloured pane steps off it (review PR25-R2)', () => {
  for (const name of ['PANE']) {
    assert.match(shared(name), /bg-surface/)
    assert.match(shared(name), /\[--tile:var\(--color-raised\)\]/, `${name}'s tiles would blend into it`)
  }
  assert.match(CSS, /--tile:\s*var\(--color-surface\)/, 'the page-level tile (the control)')
})

test('a fold opens over the entrance length and shuts over the exit length, and nothing else', () => {
  assert.match(shared('FOLD'), /\bfold\b/)
  const shut = /details\.fold::details-content\s*\{([^}]*)\}/.exec(CSS)?.[1] ?? ''
  const open = /details\.fold\[open\]::details-content\s*\{([^}]*)\}/.exec(CSS)?.[1] ?? ''
  assert.match(shut, /block-size:\s*0/)
  assert.match(shut, /var\(--duration-exit\)/)
  assert.match(open, /block-size:\s*auto/)
  assert.match(open, /var\(--duration-enter\)/)
  assert.match(CSS, /interpolate-size:\s*allow-keywords/)
  // Reduced motion cuts every transition, the fold's with it.
  assert.match(CSS, /prefers-reduced-motion: reduce[\s\S]*transition-duration: 0\.01ms !important/)
  // `*` does not reach a fold's body, so a rule names it (found in plan 6, task 6), a rule of its
  // own: in the shared list, a browser without `::details-content` dropped the whole rule (P6V-1).
  // The media block's body: it ends at the first brace in the line's first column.
  const reduced = /@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\n\}/.exec(CSS)?.[1] ?? ''
  assert.match(reduced, /\*::details-content\s*\{[^}]*transition-duration: 0\.01ms !important/, 'reduced motion does not reach the fold')
  assert.doesNotMatch(/^([^{]*)\{/.exec(reduced)?.[1] ?? '', /details-content/, 'the fold shares the general rule, which a browser without it drops whole')
})

test('no tile, fold, step or summary tile sits inside another in the app', () => {
  const dir = path.join(ROOT, 'src/components')
  const files = readdirSync(dir).filter((f) => f.endsWith('.tsx'))
  const pages = ['src/app/lookup/page.tsx', 'src/app/check/page.tsx', 'src/app/method/page.tsx']
  const all = [...files.map((f) => [f, readFileSync(path.join(dir, f), 'utf8')]), ...pages.map((p) => [p, readFileSync(path.join(ROOT, p), 'utf8')])]
  assert.deepEqual(all.flatMap(([f, s]) => nested(f, s)), [])
})

test('a planted tile in a tile fails, beside two tiles side by side passing', () => {
  const inside = '<div className={TILES}><section className={TILE}><p>a</p><div className={`${TILE} p-2`}>b</div></section></div>'
  assert.deepEqual(nested('planted', inside), ['planted: TILE holds TILE'])
  const beside = '<div className={TILES}><section className={TILE}><p>a</p></section><section className={TILE}>b</section></div>'
  assert.deepEqual(nested('beside', beside), [])
})
