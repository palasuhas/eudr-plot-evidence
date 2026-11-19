/**
 * PURPOSE
 *
 *   Every fault Deforest Lens reports in a plot file must point back to the EU page that states the rule,
 *   and must never read as a verdict on the file. This check holds the rules list to both, and
 *   keeps the EU's example files readable for the file check that tests against them.
 *
 * SUMMARY
 *
 *   - Every rule has a sentence and at least one source, and every source names one of the
 *     three EU pages.
 *   - No sentence holds a verdict word such as "valid", "accepted", "pass" or "fail", and the
 *     word test is shown catching a planted one, so a test that caught nothing would fail.
 *   - No sentence holds a number word, such as "two" or "first": "Explain in plain words" hands
 *     these sentences to the AI, which copies such words, and Deforest Lens then refuses its answer (plan 4,
 *     Q22). Digits stay where the EU's own limit needs them.
 *   - Every rule is one the file check can report: a rule nothing reports is a sentence no
 *     person sees (plan 4, P4R-11, which dropped the EU's size rule for that reason).
 *   - The EU's four example files are present and read as JSON.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   VERDICT
 *     Whole words or word starts, case-insensitive, so "invalid" and "passes" are caught too.
 *     "compliant" and "deforestation-free" are CLAUDE.md's own examples.
 *
 * → ../src/lib/eu-file-rules.ts, ../src/lib/file-check.ts
 * → fixtures/eu/README.md
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { EU_FILE_RULES, EU_PAGES } from '@/lib/eu-file-rules'
import { refusal } from '@/lib/ai'

const VERDICT = /\b(in)?valid|\baccept|\bcompliant|\bdeforestation-free|\bpass|\bfail|\bapproved|\blow risk/i
const rules = Object.entries(EU_FILE_RULES)

test('every rule has a sentence and a source on a named EU page', () => {
  assert.ok(rules.length >= 20, `only ${rules.length} rules`)
  for (const [code, { sentence, sources }] of rules) {
    assert.match(code, /^[a-z0-9]+(-[a-z0-9]+)*$/, code)
    assert.match(sentence, /^[A-Z].*\.$/, `${code}: a sentence that starts with a capital and ends with a full stop`)
    assert.ok(sources.length > 0, `${code}: no source`)
    for (const { page, section } of sources) {
      assert.ok(page in EU_PAGES, `${code}: unknown page ${page}`)
      assert.ok(section.trim(), `${code}: no section`)
    }
  }
})

test('no sentence reads as a verdict, and the test catches one that does', () => {
  assert.match('This file is valid.', VERDICT)
  assert.match('The file passes every rule.', VERDICT)
  for (const [code, { sentence }] of rules) assert.doesNotMatch(sentence, VERDICT, code)
})

test('no sentence holds a number word for the AI to copy, and the test catches one that does (Q22)', () => {
  assert.equal(refusal('Repeat the first corner at the end.'), 'number word')
  assert.equal(refusal('Repeat the starting corner at the end.'), null)
  for (const [code, { sentence }] of rules) assert.notEqual(refusal(sentence.replace(/\d/g, '')), 'number word', `${code}: ${sentence}`)
})

test('every rule is one the file check can report, and the test catches one that is not (P4R-11)', () => {
  /* Comments stripped, so a rule only mentioned in a comment does not count as reported (PR14-5). */
  const check = readFileSync(new URL('../src/lib/file-check.ts', import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
  const reported = (code) => check.includes(`'${code}'`)
  assert.equal(reported('not-a-rule-anyone-reports'), false, 'the planted code is caught')
  assert.equal(check.includes('/*'), false, 'comments are gone, so a code named only in one is not counted')
  for (const [code] of rules) assert.ok(reported(code), `${code}: no code in file-check.ts reports it`)
})

test("the EU's four example files are present and read as JSON", () => {
  for (const name of ['single-point', 'point-and-outline', 'one-producer', 'many-producers']) {
    const text = readFileSync(new URL(`fixtures/eu/${name}.geojson`, import.meta.url), 'utf8')
    assert.ok(JSON.parse(text).type, name)
  }
})
