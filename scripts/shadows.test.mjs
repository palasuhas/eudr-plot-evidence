/**
 * PURPOSE
 *
 *   Dark mode turns the card shadow off and makes the float shadow deeper, so things over the map
 *   stand off it (owner, 2026-11-21). Until plan 14's task 3 found it, the `shadow-card` and
 *   `shadow-float` classes kept the light shadow in dark mode, in 16 places, because Tailwind
 *   writes a shadow's value into its class when it builds it. This check keeps the classes
 *   following the theme.
 *
 * SUMMARY
 *
 *   - Asks Tailwind what it builds for `shadow-card` and `shadow-float` from globals.css's own
 *     shadow lines: each class must point at the value dark mode changes.
 *   - Checks both dark-mode blocks set those values, and never the shadows' theme names, which
 *     no class reads.
 *   - Holds the float shadow for a shape (`--shadow-float-shape`, the draw guide's cursor) to the
 *     float shadow's own two soft shadows, in light and in both dark blocks, so the two cannot
 *     drift apart.
 *   - Seen failing on a shadow typed straight into the theme, beside the real lines passing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Tailwind's own compiler
 *     `compile` from the installed tailwindcss, given only the theme's shadow lines and the
 *     utilities layer: the same step `next build` runs, without a build.
 *   Why the values sit in :root
 *     `@theme` holds `--shadow-card: var(--shadow-card-value)`. Tailwind keeps a `var()` as it is,
 *     so the class reads `--shadow-card-value`, which `:root` sets and the dark blocks change.
 *
 * → ../src/app/globals.css
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { compile } from 'tailwindcss'

const CSS = readFileSync(path.resolve(import.meta.dirname, '../src/app/globals.css'), 'utf8')
const SHADOWS = ['card', 'float']

/** The theme's shadow lines, as globals.css writes them. */
function themeShadows(css) {
  const theme = css.slice(css.indexOf('@theme {'), css.indexOf('\n}', css.indexOf('@theme {')))
  return theme.split('\n').filter((line) => /^\s*--shadow-/.test(line)).join('\n')
}

/** Each named shadow class whose built value is not the value dark mode changes. */
async function frozen(lines) {
  const built = (await compile(`@theme {\n${lines}\n}\n@tailwind utilities;`, {})).build(SHADOWS.map((s) => `shadow-${s}`))
  return SHADOWS.filter((s) => {
    const rule = new RegExp(`\\.shadow-${s} \\{[^}]*--tw-shadow: var\\(--shadow-${s}-value\\);`)
    return !rule.test(built)
  })
}

test('each shadow class follows the theme, beside a typed shadow keeping its light value', async () => {
  assert.deepEqual(await frozen(themeShadows(CSS)), [])
  const typed = themeShadows(CSS).replace('var(--shadow-card-value)', '0 1px 2px rgb(46 30 34 / 0.05)')
  assert.deepEqual(await frozen(typed), ['card'])
})

/** The float shadow's soft shadows (its rim dropped), as the filter a shape takes. */
const asShape = (float) => float.split(/,\s*(?![^()]*\))/).filter((s) => !s.includes('var(--color-rim)')).map((s) => `drop-shadow(${s.trim()})`).join(' ')

test('the float shadow for a shape is the float shadow\'s two soft shadows, in light and dark, beside a drifted one failing', () => {
  const blocks = [
    CSS.slice(CSS.indexOf(':root {'), CSS.indexOf('}', CSS.indexOf(':root {'))),
    CSS.slice(CSS.indexOf(':root:not([data-theme="light"]) {'), CSS.indexOf(':root[data-theme="dark"] {')),
    CSS.slice(CSS.indexOf(':root[data-theme="dark"] {'), CSS.indexOf('}', CSS.indexOf(':root[data-theme="dark"] {'))),
  ]
  const drifted = (block) => {
    const float = /--shadow-float-value: ([^;]+);/.exec(block)?.[1]
    const shape = /--shadow-float-shape: ([^;]+);/.exec(block)?.[1]
    return !float || !shape || shape !== asShape(float)
  }
  assert.deepEqual(blocks.map(drifted), [false, false, false])
  assert.equal(drifted(blocks[0].replace('0 16px 40px', '0 12px 40px')), true, 'a float shadow changed without its shape twin was not caught')
})

test('both dark-mode blocks set the values the classes read, and never the theme names', () => {
  const blocks = [
    CSS.slice(CSS.indexOf(':root:not([data-theme="light"]) {'), CSS.indexOf(':root[data-theme="dark"] {')),
    CSS.slice(CSS.indexOf(':root[data-theme="dark"] {'), CSS.indexOf('}', CSS.indexOf(':root[data-theme="dark"] {'))),
  ]
  for (const block of blocks) {
    assert.match(block, /--shadow-card-value: none;/, 'dark mode does not turn the card shadow off')
    assert.match(block, /--shadow-float-value: [^;]*rgb\(0 0 0 \/ 0\.75\)/, 'dark mode does not deepen the float shadow')
    assert.doesNotMatch(block, /--shadow-(card|float):/, 'dark mode sets a theme name, which no class reads')
  }
})
