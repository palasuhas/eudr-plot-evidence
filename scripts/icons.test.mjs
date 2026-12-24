/**
 * PURPOSE
 *
 *   Every icon in the app comes from one set, so no two of them look drawn by different hands.
 *   Before this, a few buttons carried a drawing of their own with a thicker or thinner line, and
 *   some links ended in a typed arrow. This check fails when either comes back.
 *
 * SUMMARY
 *
 *   - Fails on an icon drawn outside icons.tsx, and on an arrow or sparkle typed as a character.
 *   - Fails if two icons in icons.tsx are the same drawing under two names.
 *   - Fails if an icon in icons.tsx does not name the Lucide shape it is.
 *   - Shows itself catching each, beside the right spelling passing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   An icon is told from other drawings by its frame, `viewBox="0 0 24 24"`. The outline on the
 *   evidence sheet and the AI-use ring have frames of their own and are not icons. The drawing
 *   guide's moving pointer uses that frame and is a picture, not an icon, so the guide and /design,
 *   which shows the same pointer, are left out.
 *   Comments are dropped first, since many point to a file with an arrow.
 *
 * → ../src/components/icons.tsx
 * → ../docs/decisions/screens.md#one-icon-set
 */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

const SRC = join(import.meta.dirname, '..', 'src')
const read = (path) => readFileSync(join(SRC, path), 'utf8').replaceAll('\r\n', '\n')
const files = readdirSync(SRC, { recursive: true }).map((f) => f.replaceAll('\\', '/'))
  .filter((f) => f.endsWith('.tsx') && f !== 'components/icons.tsx')
  .filter((f) => !['app/design/page.tsx', 'components/DrawGuide.tsx'].includes(f))

const strays = (code) => {
  const bare = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  return [...bare.matchAll(/viewBox="0 0 24 24"|[←→↑↓↗✦✓✕]/g)].map((m) => m[0])
}
const icons = (code) => [...code.matchAll(/(\/\*\*(?:(?!\*\/)[\s\S])*\*\/\n)?export const (\w+) = \(\) => \(\n([\s\S]*?)\n\);/g)]
  .map(([, note = '', name, body]) => ({ name, note, body: body.replace(/\s+/g, ' ') }))

test('no icon is drawn or typed outside icons.tsx', () => {
  assert.deepEqual(files.flatMap((f) => strays(read(f)).map((s) => `${f}: ${s}`)), [])
})

test('the stray check catches a drawing and a typed arrow, and lets an icon and a comment pass', () => {
  assert.equal(strays('<a><svg viewBox="0 0 24 24" /> Next →</a>').length, 2)
  assert.deepEqual(strays('/* → ./icons.tsx */\n<a>Next <ForwardIcon /></a>'), [])
})

const set = icons(read('components/icons.tsx'))
const twins = (list) => list.filter((a, i) => list.findIndex((b) => b.body === a.body) !== i).map((a) => a.name)
/* The theme switch's three share one note, above Sun. */
const unnamed = (list) => list.filter((i) => !/Lucide[\s*]+"/.test(i.note) && !['Moon', 'Monitor'].includes(i.name)).map((i) => i.name)

test('each icon is its own drawing and names its Lucide shape', () => {
  assert.ok(set.length > 40, `read only ${set.length} icons`)
  assert.deepEqual(twins(set), [])
  assert.deepEqual(unnamed(set), [])
})

test('the twin and name checks catch a copy with no note', () => {
  const list = icons('/** One. Lucide "x". */\nexport const A = () => (\n  <Glyph />\n);\n\nexport const B = () => (\n  <Glyph />\n);')
  assert.deepEqual([twins(list), unnamed(list)], [['B'], ['B']])
})
