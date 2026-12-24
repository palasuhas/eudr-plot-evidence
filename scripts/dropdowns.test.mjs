/**
 * PURPOSE
 *
 *   Every dropdown in the app should look like one thing: the field's box, the app's chevron and,
 *   where the browser allows, an open list in the palette's own colours. The owner found menus
 *   opening as the browser's default grey box with a bright system-blue row (2026-11-23). This
 *   check fails if a dropdown drops the shared look, or if a file paints over it.
 *
 * SUMMARY
 *
 *   - globals.css still holds the shared dropdown block: the chevron, the room for it, and the
 *     palette's open list where the browser lets a page draw it.
 *   - Every <select> in the app carries FIELD, the shared box, or FIELD_QUIET, its quiet form for a
 *     setting (plan 14, task 6), and no CSS of its own that brings back the browser's arrow,
 *     repaints the background (which holds the chevron) or takes back the chevron's room. A Tailwind class cannot: the shared block is not in a layer, so it wins.
 *   - The rule is seen catching planted bad dropdowns beside a planted good one passing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   selectProblems
 *     Takes { path: source } for every .tsx and .css file, finds each `<select`, reads its
 *     `className={…}` with braces counted, and checks the module classes it names in that file's
 *     own CSS module. Any CSS file but globals.css that styles the `select` element is held to the
 *     same three properties. globals.css itself is checked by its own test.
 *   FORBIDDEN
 *     appearance, background (and its parts) and inline-end or shorthand padding.
 *
 * → ../src/app/globals.css, ../src/components/ui.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
/* The field's look as the app builds it, not as one line of ui.ts spells it (review DS10-R7). */
import { FIELD } from '@/components/ui'

const ROOT = path.resolve(import.meta.dirname, '..')
const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')
const FORBIDDEN = /(^|[;{\s])(appearance|background(-image|-position|-size|-repeat)?|padding|padding-inline|padding-inline-end|padding-right)\s*:/

/** The `{…}` expression after `className=` in `tag`, braces counted, or null. */
function classNameOf(tag) {
  const at = tag.indexOf('className={')
  if (at < 0) return null
  let depth = 0
  for (let i = at + 'className='.length; i < tag.length; i++) {
    if (tag[i] === '{') depth++
    if (tag[i] === '}' && --depth === 0) return tag.slice(at + 'className={'.length, i)
  }
  return null
}

/** Each innermost rule in `css` as [selector, body]. */
const rules = (css) => [...strip(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]])

/** Every way a dropdown in `files` has lost the shared look, as "where: what". */
export function selectProblems(files) {
  const found = []
  let selects = 0
  for (const [file, source] of Object.entries(files)) {
    if (file.endsWith('.css') && !file.endsWith('globals.css')) {
      for (const [selector, body] of rules(source))
        if (/(^|[\s,>+~(])select\b/.test(selector) && FORBIDDEN.test(body)) found.push(`${file}: "${selector}" repaints every dropdown`)
    }
    if (!file.endsWith('.tsx')) continue
    for (const match of source.matchAll(/<select\b/g)) {
      selects++
      const tag = source.slice(match.index, source.indexOf('</select>', match.index))
      const expression = classNameOf(tag)
      if (!expression || !/\bFIELD(_QUIET|_SM)?\b/.test(expression)) { found.push(`${file}: a <select> without FIELD`); continue }
      const sheet = /import (\w+) from ["'](\.\/[\w.-]+\.module\.css)["']/.exec(source)
      for (const [, name, cls] of expression.matchAll(/\b(\w+)\.(\w+)\b/g)) {
        if (!sheet || name !== sheet[1]) continue
        const css = files[path.posix.join(path.posix.dirname(file), sheet[2])] ?? ''
        for (const [selector, body] of rules(css))
          if (new RegExp(`\\.${cls}(?![\\w-])`).test(selector) && FORBIDDEN.test(body)) found.push(`${file}: .${cls} paints over the shared dropdown look`)
      }
    }
  }
  return { selects, found }
}

/** Every .tsx and .css file under src, by its path from the repo's root with forward slashes. */
function sources() {
  const files = {}
  for (const entry of readdirSync(path.join(ROOT, 'src'), { recursive: true })) {
    const name = String(entry).replaceAll('\\', '/')
    if (/\.(tsx|css)$/.test(name)) files[`src/${name}`] = readFileSync(path.join(ROOT, 'src', name), 'utf8')
  }
  return files
}

test('globals.css holds the shared dropdown look', () => {
  const css = strip(readFileSync(path.join(ROOT, 'src/app/globals.css'), 'utf8'))
  const base = /(^|\n)select \{([^}]*)\}/.exec(css)?.[2] ?? ''
  assert.match(base, /appearance:\s*none/, "the browser's own arrow is back")
  assert.match(base, /--chevron:\s*var\(--color-muted\)/, 'the chevron left the muted ink')
  assert.match(base, /background-image:[^;]*var\(--chevron\)[^;]*var\(--chevron\)/, 'the chevron is not drawn')
  assert.match(base, /padding-inline-end:\s*2rem/, 'the words can run under the chevron')
  const drawn = /@supports \(appearance: base-select\) \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? ''
  assert.match(drawn, /@media \(pointer: fine\)/, "a phone lost its own picker")
  assert.match(css, /@media \(pointer: coarse\) \{\s*select \{ font-size: 16px !important; \}/, 'a phone would zoom the page on a small dropdown')
  assert.match(drawn, /select, ::picker\(select\) \{ appearance: base-select; \}/, 'the open list is the browser default again')
  assert.match(drawn, /::picker\(select\) \{[^}]*background: var\(--color-surface\)[^}]*box-shadow: var\(--shadow-float\)/, 'the open list is not the floating layer')
  assert.match(drawn, /option:checked \{[^}]*var\(--color-overlay\)[^}]*font-weight: 500/, 'the chosen row lost the chosen look')
  assert.match(drawn, /option:is\(:hover, :focus-visible\) \{[^}]*var\(--color-hover\)/, 'the open list lost its hover')
  for (const part of ['rounded-control', 'border-outline', 'text-ink', 'hover:border-muted', 'focus:border-accent', 'disabled:text-faint'])
    assert.ok(FIELD.split(' ').includes(part), `FIELD lost ${part}`)
})

test('every dropdown in the app carries the shared look', () => {
  const { selects, found } = selectProblems(sources())
  assert.ok(selects >= 3, `found only ${selects} dropdowns; the search has stopped seeing them`)
  assert.deepEqual(found, [])
})

test('the rule catches a dropdown that lost the look, and passes one that kept it', () => {
  const good = {
    'src/components/A.tsx': 'import styles from "./A.module.css";\n<select className={`${FIELD} ${styles.menu}`}><option /></select>',
    'src/components/A.module.css': '.menu { margin-inline-start: auto; width: auto; }',
  }
  assert.deepEqual(selectProblems(good), { selects: 1, found: [] })
  const bad = {
    'src/components/B.tsx': '<select className="w-full"><option /></select>',
    'src/components/C.tsx': 'import styles from "./C.module.css";\n<select className={`${FIELD} ${styles.menu}`}><option /></select>',
    'src/components/C.module.css': '.menu { background: var(--color-surface); }',
    'src/components/E.module.css': '.strip select { padding: 0; }',
  }
  assert.deepEqual(selectProblems(bad).found, [
    'src/components/B.tsx: a <select> without FIELD',
    'src/components/C.tsx: .menu paints over the shared dropdown look',
    'src/components/E.module.css: ".strip select" repaints every dropdown',
  ])
})
