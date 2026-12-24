/**
 * PURPOSE
 *
 *   The landing page's answers are the first thing many visitors read about the EU's rules, so a
 *   wrong or overclaiming one does harm. This check holds them to the project's own limits.
 *
 * SUMMARY
 *
 *   - No answer uses a word that states a legal conclusion, and a planted one is caught.
 *   - Each answer stays short, and each link inside the app leads to a page that exists.
 *   - The plot-size answer carries the same number the file check uses.
 *
 * → ../src/lib/faq.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { FAQ } from '@/lib/faq'
import { EU_POINT_DEFAULT_HECTARES } from '@/lib/eu-file-rules'

const CLAIM = /compliant|deforestation-free|low risk|verified|certif|guarantee/i
const claims = (faq) => faq.filter(({ question, answer }) => CLAIM.test(question + answer))

test('no answer states a legal conclusion, and a planted one is caught', () => {
  assert.deepEqual(claims(FAQ), [])
  assert.equal(claims([...FAQ, { question: 'Is it fine?', answer: 'Your plot is compliant.' }]).length, 1)
})

test('every question is a question, asked once, with a short answer', () => {
  assert.equal(new Set(FAQ.map((f) => f.question)).size, FAQ.length)
  for (const { question, answer } of FAQ) {
    assert.match(question, /\?$/)
    assert.ok(answer.split(/\s+/).length <= 50, `too long: ${question}`)
  }
})

test('every link inside the app leads to a page, and every other one to an EU site', () => {
  for (const { link } of FAQ) {
    if (!link) continue
    if (link.href.startsWith('/')) {
      const page = path.resolve(import.meta.dirname, `../src/app${link.href.split('#')[0]}/page.tsx`)
      assert.ok(existsSync(page), link.href)
    } else assert.ok(new URL(link.href).hostname.endsWith('.europa.eu'), link.href)
  }
})

test('the plot-size answer uses the file check\'s own number', () => {
  const answer = FAQ.find((f) => /one point/.test(f.question)).answer
  assert.ok(answer.includes(`up to ${EU_POINT_DEFAULT_HECTARES} hectares`))
})
