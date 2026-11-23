/**
 * PURPOSE
 *
 *   The method page is where people check what Deforest Lens rests on, so it must name every source the app
 *   reads and every service that learns roughly where a plot is. This fails if a reader's source
 *   or a named service drops off the page, or if the page names a verdict.
 *
 * SUMMARY
 *
 *   - Every reader's source constant appears among the page's sources, with its link.
 *   - JRC, Google, Copernicus and OpenFreeMap are each named as learning roughly where a plot is.
 *   - Every link is https or the EU's own data.europa.eu address.
 *   - No line holds "compliant", "deforestation-free" or "pass"/"fail".
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   It reads the page's data from lib/method.ts, not the rendered page, so it runs without a
 *   server. The source constants are imported from each reader, so a renamed source fails here
 *   rather than drifting silently. The verdict pattern is matched once against a known verdict,
 *   so a broken pattern cannot pass by matching nothing.
 *
 * → ../src/lib/method.ts
 * → ../src/app/method/page.tsx
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SOURCES, SERVICES, NOT_YET_READ, NOTHING_KEPT, AI_SERVICE } from '@/lib/method'
import { MODELS } from '@/lib/ai-models'
import { GFC2020_SOURCE } from '@/lib/sources/gfc2020'
import { HANSEN_SOURCE } from '@/lib/sources/hansen'
import { SENTINEL2_SOURCE } from '@/lib/sources/sentinel2'
import { EU_RISK_SOURCE, TMF_COUNTRY_SOURCE, HANSEN_COUNTRY_SOURCE } from '@/lib/countries'

test('every source the app reads is on the page, with its own link', () => {
  for (const source of [GFC2020_SOURCE, HANSEN_SOURCE, SENTINEL2_SOURCE, EU_RISK_SOURCE, TMF_COUNTRY_SOURCE, HANSEN_COUNTRY_SOURCE]) {
    const shown = SOURCES.find((s) => s.name === source.name)
    assert.ok(shown, `${source.name} is missing from the method page`)
    assert.equal(shown.link, source.link)
    for (const field of ['answers', 'version', 'covers', 'licence']) assert.ok(shown[field].length > 5, `${source.name}: ${field}`)
  }
})

test('every service that learns roughly where a plot is, or holds what a person saved, is named', () => {
  const names = SERVICES.map((s) => s.name).join(' ')
  // Neon, GitHub and Cloudflare hold saved data or its backups (plan 4, task 22); OpenRouter is the AI's own line.
  for (const service of ['JRC', 'Google', 'Copernicus', 'OpenFreeMap', 'Vercel', 'Neon', 'GitHub', 'Cloudflare']) assert.match(names, new RegExp(service))
  assert.equal(AI_SERVICE.name, 'OpenRouter')
})

test('the AI line names every model on the menu, its id and its maker, and which is the default (plan 8)', () => {
  for (const m of MODELS) for (const part of [m.name, m.id, m.maker]) assert.ok(AI_SERVICE.says.includes(part), `${m.id}: ${part} is missing`)
  assert.ok(AI_SERVICE.says.includes(`${MODELS[0].name} answers the first summary asked for`), 'the default is named (plan 12: the chat menu changes it after that)')
  assert.ok(!AI_SERVICE.says.includes('gpt-6.1-terra'), 'a model off the menu is not named')
})

test('every link is https, or the EU legal address', () => {
  for (const { link } of SOURCES) assert.match(link, /^(https:\/\/|http:\/\/data\.europa\.eu\/eli\/)/, link)
})

test('the page names no verdict', () => {
  const text = JSON.stringify([SOURCES, SERVICES, NOT_YET_READ, NOTHING_KEPT])
  const verdict = /compliant|deforestation-free|\bpass\b|\bfail/i
  assert.doesNotMatch(text, verdict)
  /* The same pattern catches a verdict, so the refusal above means something (review RV3-11). */
  assert.match('This plot is compliant.', verdict)
})
