/**
 * PURPOSE
 *
 *   The About page may say only what the owner approved. This check reads the approved words file
 *   and the page's words side by side, and fails on any difference, so a later edit to either one
 *   cannot slip through unapproved.
 *
 * SUMMARY
 *
 *   - Every sentence on the page matches the approved file, letter by letter, in order.
 *   - A planted change to one word fails, beside the real words passing.
 *   - The page holds no legal conclusion except the one sentence that says it never gives one.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   approved
 *     Reads "## The words" in about-words.md: each `###` part, its plain lines and its bullets,
 *     with the file's line wraps joined by a space and its bold marks removed.
 *
 * → ../src/lib/about.ts
 * → ../docs/plans/6-redesign/about-words.md
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { ABOUT } from '@/lib/about'

const FILE = path.resolve(import.meta.dirname, '../docs/plans/6-redesign/about-words.md')

/** The approved words as one flat list of sentences, in the file's order. */
function approved() {
  const words = readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n').split('## The words')[1].split(/\n## /)[0]
  const out = []
  for (const part of words.split(/\n### .*\n/).slice(1)) {
    const items = part.trim().split(/\n(?=- )|\n\n/)
    for (const item of items) out.push(item.replace(/^- /, '').replace(/\s*\n\s*/g, ' ').replace(/\*\*/g, '').trim())
  }
  return out
}

/** The page's words in the same order. */
const page = (a = ABOUT) => [a.title, a.line, a.brief, ...[...a.does, ...a.for, ...a.works].map((i) => i.lead + i.text)]

test("the page's words are the approved words, letter by letter", () => {
  assert.deepEqual(page(), approved())
})

test('a planted changed word fails, beside the real words passing', () => {
  const planted = { ...ABOUT, brief: ABOUT.brief.replace('no conclusion', 'a conclusion') }
  assert.notDeepEqual(page(planted), approved())
  assert.deepEqual(page(), approved())
})

test('no legal conclusion is claimed: the only such words are in the sentence denying them', () => {
  const claims = page().filter((s) => /compliant|deforestation-free|low risk|verified|certif/i.test(s))
  assert.deepEqual(claims, [ABOUT.works[1].lead + ABOUT.works[1].text])
})
