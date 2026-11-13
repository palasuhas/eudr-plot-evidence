/**
 * PURPOSE
 *
 *   A plot's result is the product: every line must name its map, be labelled evidence for this
 *   plot, and say what the map shows without a verdict. This runs whole lookups on the real maps'
 *   recorded bytes and checks each of those promises, a map failing included.
 *
 * SUMMARY
 *
 *   - A drawn outline gets one result with a GFC2020 line and a Hansen line, each named and labelled.
 *   - A map that cannot be reached shows Not available on its own line while the other still shows.
 *   - A file with several plots comes back as the list to pick from.
 *   - A bad place is refused in words, beside a good one answered.
 *   - No plot sentence or answer holds "compliant", "deforestation-free", "risk", "pass" or "fail".
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The outlines are the Hansen check's, whose GFC2020 tile is also in the GFC2020 recordings.
 *   Rondônia's GFC2020 tile was not recorded, so that test makes GFC2020 unreachable on purpose.
 *
 * → ../src/lib/lookup.ts
 * → ../src/lib/wording.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lookup } from '@/lib/lookup'
import { GFC2020_SOURCE } from '@/lib/sources/gfc2020'
import { HANSEN_SOURCE } from '@/lib/sources/hansen'
import * as words from '@/lib/wording'
import { OUTLINES as HANSEN_OUTLINES, replay as hansenReplay } from './hansen-outlines.mjs'
import { replay as gfcReplay } from './gfc2020-outlines.mjs'

const post = (body) => new Request('http://localhost/api/lookup', { method: 'POST', body: JSON.stringify(body) })
const geojson = (outline) => ({ type: 'MultiPolygon', coordinates: outline.polygons })
const unreachable = async () => {
  throw new Error('connect ECONNREFUSED 10.0.0.1:443')
}

test('a drawn outline gets one result: GFC2020 and Hansen, each named and labelled evidence', async () => {
  const { status, body } = await lookup(post({ geojson: geojson(HANSEN_OUTLINES[1].outline) }), gfcReplay, hansenReplay)
  assert.equal(status, 200)
  assert.ok(body.plot.hectares > 30 && body.plot.hectares < 32)
  assert.deepEqual(body.gfc2020.value, { forest: 1, notForest: 0, notCovered: 0 })
  assert.deepEqual(body.gfc2020.source, GFC2020_SOURCE)
  assert.ok(body.hansen.value.years.every(({ hectares }) => hectares === 0))
  assert.deepEqual(body.hansen.source, HANSEN_SOURCE)
  for (const line of [body.gfc2020, body.hansen]) {
    assert.equal(line.label, words.EVIDENCE_LABEL)
    assert.equal(line.unreachable, false)
  }
})

test('a map that cannot be reached shows Not available on its line while the other shows', async (t) => {
  t.mock.method(console, 'error', () => {})
  const { status, body } = await lookup(post({ geojson: geojson(HANSEN_OUTLINES[0].outline) }), unreachable, hansenReplay)
  assert.equal(status, 200)
  assert.equal(body.gfc2020.value, 'Not available')
  assert.equal(body.gfc2020.unreachable, true)
  assert.ok(!JSON.stringify(body).includes('ECONNREFUSED'), "the failure's text stays on the server")
  const year2022 = body.hansen.value.years.find(({ year }) => year === 2022)
  assert.ok(Math.abs(year2022.hectares - 0.84) <= 0.01, `2022: ${year2022.hectares}`)
})

test('a file with several plots comes back as the list to pick from', async () => {
  const feature = (outline, name) => ({ type: 'Feature', properties: { ProductionPlace: name }, geometry: geojson(outline) })
  const file = {
    type: 'FeatureCollection',
    features: [feature(HANSEN_OUTLINES[0].outline, 'Farm A'), feature(HANSEN_OUTLINES[1].outline, 'Farm B')],
  }
  const { status, body } = await lookup(post({ geojson: JSON.stringify(file) }), unreachable, unreachable)
  assert.equal(status, 200)
  assert.deepEqual(body.choices.map((c) => c.name), ['Farm A', 'Farm B'])
  assert.ok(body.choices.every((c) => c.polygons && c.hectares > 0))
})

test('a bad place is refused in words, beside a good one answered', async () => {
  const bad = await lookup(post({ latitude: -9.9, longitude: -63, radiusMetres: 0 }), gfcReplay, hansenReplay)
  assert.equal(bad.status, 400)
  assert.match(bad.body.error, /radius/)
  const good = await lookup(post({ geojson: geojson(HANSEN_OUTLINES[1].outline) }), gfcReplay, hansenReplay)
  assert.equal(good.status, 200)
})

const BANNED = /compliant|deforestation-free|risk|pass|fail/i

test('no plot sentence or answer holds a verdict word', async () => {
  const sentences = [
    words.EVIDENCE_LABEL,
    words.HANSEN_PLOT_WORDS,
    words.NO_VALUE_FOR_PLOT,
    words.gfc2020PlotSentence({ forest: 0.25, notForest: 0.5, notCovered: 0.25 }),
    words.notCoveredSentence(0.1),
    words.mapUnreachable(GFC2020_SOURCE.name),
    words.mapUnreachable(HANSEN_SOURCE.name),
    words.plotSize(12.3),
    words.SHOW_PICTURES,
    words.PICTURE_WORDS,
    words.cloudSentence(12),
  ]
  for (const sentence of sentences) assert.doesNotMatch(sentence, BANNED, sentence)
  const { body } = await lookup(post({ geojson: geojson(HANSEN_OUTLINES[1].outline) }), gfcReplay, hansenReplay)
  assert.doesNotMatch(JSON.stringify(body), BANNED)
  /* The check itself bites: a verdict word would be caught. */
  assert.match('This plot is deforestation-free.', BANNED)
})
