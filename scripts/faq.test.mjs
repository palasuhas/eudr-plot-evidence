/**
 * PURPOSE
 *
 *   The landing page's answers are the first thing many visitors read about the EU's rules, so a
 *   wrong or overclaiming one does harm. This check holds them to the project's own limits.
 *
 * SUMMARY
 *
 *   - No answer or link uses words that state a legal conclusion, and planted ones are caught.
 *   - Each answer stays short, and each link inside the app leads to a page that exists.
 *   - The plot-size and file-size answers carry the numbers the app itself uses.
 *
 * → ../src/lib/faq.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { FAQ } from '@/lib/faq'
import { EU_POINT_DEFAULT_HECTARES } from '@/lib/eu-file-rules'
import { MAX_BODY_BYTES } from '@/lib/geometry'

const CLAIM = /compl(iant|ies|y\b)|deforestation[- ]free|low[- ]risk|verified|certif|guarantee|approved|\blegal|(meets?|passes|satisf(y|ies)) (all )?(the )?(EU|rules|law)/i
/* A question may ask whether a plot meets the rules; only the answer and its link may not say so. */
const claims = (faq) => faq.filter(({ answer, link }) => CLAIM.test(`${answer} ${link?.words ?? ''}`))

test('no answer states a legal conclusion, and a planted one is caught', () => {
  assert.deepEqual(claims(FAQ), [])
  for (const answer of ['Your plot is compliant.', 'Yes, your plot meets the EU rules.', 'It is deforestation free.', 'A low-risk plot.'])
    assert.equal(claims([{ question: 'Is it fine?', answer }]).length, 1, answer)
  assert.equal(claims([{ question: 'Is it fine?', answer: 'See here.', link: { href: '/method', words: 'Why it complies' } }]).length, 1)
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
      const [address, id] = link.href.split('#')
      const page = path.resolve(import.meta.dirname, `../src/app${address}/page.tsx`)
      assert.ok(existsSync(page), link.href)
      if (id) assert.ok(readFileSync(page, 'utf8').includes(`id="${id}"`), link.href)
    } else assert.ok(new URL(link.href).hostname.endsWith('.europa.eu'), link.href)
  }
})

test('the plot-size answer uses the file check\'s own number', () => {
  const answer = FAQ.find((f) => /one point/.test(f.question)).answer
  assert.ok(answer.includes(`up to ${EU_POINT_DEFAULT_HECTARES} hectares`))
})

test('the file-size answer uses the app\'s own limit', () => {
  const answer = FAQ.find((f) => /files/.test(f.question)).answer
  assert.ok(answer.includes(`about ${MAX_BODY_BYTES / 1024 / 1024} MB`))
})
