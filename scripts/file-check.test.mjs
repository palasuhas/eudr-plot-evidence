/**
 * PURPOSE
 *
 *   The file check tells a person what the EU's system would turn away in their file, so a fault
 *   it misses, or one it invents, sends them the wrong way. This runs the EU's own example files,
 *   which should show no fault, beside broken copies that should show exactly the faults planted
 *   in them, and checks that nothing the check says reads as a verdict.
 *
 * SUMMARY
 *
 *   - Three EU examples show no fault; the fourth shows only the slip the EU made in it.
 *   - A broken copy of each shows exactly its planted faults, plot by plot, never stopping at
 *     the first.
 *   - Every other rule is planted once, each beside the same file without it.
 *   - Over 4 MB is turned away naming the EU's 25 MB, beside a small file that is checked.
 *   - No sentence the check can show holds "valid", "compliant", "accepted", "pass" or "fail".
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   codes
 *     Each plot's fault codes, sorted, so a test states the whole set it expects.
 *   The crossing budget test builds a ring whose every edge spans the same width, the one shape
 *   the sweep cannot skip, and runs for about three seconds.
 *
 * → ../src/lib/file-check.ts
 * → ../src/app/api/file-check/route.ts
 * → fixtures/eu/README.md
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { checkFile, isIso2, MAX_EDGE_PAIRS, MAX_CHECK_PLOTS, placesToFix } from '@/lib/file-check'
import { EU_FILE_RULES, TYPE_II_COUNTRY } from '@/lib/eu-file-rules'
import { MAX_BODY_BYTES } from '@/lib/geometry'
import * as wording from '@/lib/wording'
import { POST } from '@/app/api/file-check/route'
import { corrections } from '@/lib/file-correct'

const eu = (name) => JSON.parse(readFileSync(new URL(`fixtures/eu/${name}.geojson`, import.meta.url), 'utf8'))
const codes = (result) => {
  assert.ok('plots' in result, `file fault: ${result.fileFault}`)
  return result.plots.map((p) => p.faults.map((f) => f.code).sort())
}
const feature = (geometry, properties = { ProducerCountry: 'BR' }) => ({ type: 'Feature', properties, geometry })
const SQUARE = [[-63, -9.9], [-62.99, -9.9], [-62.99, -9.91], [-63, -9.91], [-63, -9.9]]
const square = () => ({ type: 'Polygon', coordinates: [SQUARE.map((c) => [...c])] })
const one = (geometry, properties) => codes(checkFile(feature(geometry, properties)))[0]

test("the EU's examples show no fault, and its single point only its own slip", () => {
  for (const name of ['point-and-outline', 'one-producer', 'many-producers']) {
    assert.ok(codes(checkFile(eu(name))).every((c) => c.length === 0), name)
  }
  assert.deepEqual(codes(checkFile(eu('single-point'))), [['position-not-numbers']])
  assert.deepEqual(codes(checkFile(JSON.stringify(eu('one-producer')))), [[], []], 'text and parsed JSON read the same')
})

test('a broken copy of each EU example shows exactly the faults planted in it', () => {
  const single = eu('single-point')
  single.properties = { geometry: 1, Area: 0.00001 }
  assert.deepEqual(codes(checkFile(single)), [['point-area-too-small', 'position-not-numbers', 'property-named-geometry']])

  const both = eu('point-and-outline')
  both.features[0].properties.Area = 5
  both.features[1].geometry.type = 'LineString'
  assert.deepEqual(codes(checkFile(both)), [['point-area-over-4ha'], ['line-geometry']])

  const farms = eu('one-producer')
  farms.features[0].geometry.coordinates[0].at(-1)[0] += 0.001 // the outline no longer closes
  farms.features[1].properties = { productionplace: 'FAZENDA TABOAO II', Area: '2.39', ProducerCountry: 'BR' }
  assert.deepEqual(codes(checkFile(farms)), [['polygon-not-closed'], ['area-not-number', 'property-name-case']])

  const cocoa = eu('many-producers')
  cocoa.features[0].properties.ProducerCountry = 'AGO'
  cocoa.features[1].geometry.coordinates[0][2][1] = 112
  cocoa.features[2].geometry.coordinates.push([[12.07, 4.78], [12.08, 4.78], [12.08, 4.79], [12.07, 4.78]])
  const ring = cocoa.features[3].geometry.coordinates[0]
  ;[ring[1], ring[2]] = [ring[2], ring[1]] // a figure eight
  assert.deepEqual(codes(checkFile(cocoa)), [
    ['producer-country-not-iso2'],
    ['coordinate-out-of-range'],
    ['polygon-has-hole'],
    ['polygon-crosses-itself'],
  ])
})

test('every other rule is found, each beside the same plot without it', () => {
  assert.deepEqual(one(square()), [], 'the control square')

  const dup = square()
  dup.coordinates[0].splice(1, 0, [-63.0000004, -9.9]) // the same as -63 once cut to six decimals
  assert.deepEqual(one(dup), ['duplicate-after-truncation'])

  const fold = square()
  fold.coordinates[0].splice(2, 0, [-62.995, -9.9]) // runs back along the side it came from
  /* A fold's tip lies on the side it ran back along, so the next edge touches that side too. */
  assert.deepEqual(one(fold), ['polygon-crosses-itself', 'polygon-overlapping-sides'])

  assert.deepEqual(one({ type: 'Polygon', coordinates: [[[-63, -9.9], [-62.99, -9.9], [-62.98, -9.9], [-63, -9.9]]] }), ['polygon-straight-line'])
  assert.deepEqual(one({ type: 'Polygon', coordinates: [[[-63, -9.9], [-62.99, -9.9], [-63, -9.9]]] }), ['polygon-too-few-corners'])
  assert.deepEqual(one({ type: 'point', coordinates: [-63, -9.9] }), ['unknown-geometry-type'])
  assert.deepEqual(one({ type: 'Polygon' }), ['missing-coordinates'])
  assert.deepEqual(one(null), ['missing-geometry'])
  assert.deepEqual(one({ type: 'MultiPolygon', coordinates: [square().coordinates] }), ['too-few-members'])
  assert.deepEqual(one({ type: 'MultiPolygon', coordinates: [square().coordinates, square().coordinates] }), [])
  assert.deepEqual(one({ type: 'Point', coordinates: [-63, -9.9] }, { Area: 4 }), [], 'exactly 4 ha is within the limit')

  assert.deepEqual(checkFile('{"type": "FeatureCollection", "features": ['), { fileFault: 'not-json' })
  assert.deepEqual(checkFile({ type: 'Topology' }), { fileFault: 'not-geojson' })
  assert.deepEqual(checkFile({ type: 'FeatureCollection', features: [] }), { fileFault: 'no-features' })
})

test('ISO codes: real two-letter codes pass, reserved and three-letter ones do not', () => {
  for (const code of ['BR', 'CI', 'AO', 'CM', 'GB']) assert.ok(isIso2(code), code)
  for (const code of ['BRA', 'br', 'UK', 'EU', 'XX', 'ZZ', 'QM', '']) assert.ok(!isIso2(code), code)
  /* Retired and reserved codes the runtime's region list still names (review CR4-2). */
  for (const code of ['SU', 'YU', 'DD', 'AN', 'FX', 'AC', 'EA', 'XK']) assert.ok(!isIso2(code), code)
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  assert.equal([...letters].flatMap((a) => [...letters].map((b) => a + b)).filter(isIso2).length, 249, 'ISO 3166-1 assigns 249 codes')
})

test('plots without a ProducerCountry are counted, not called faults', () => {
  const result = checkFile({ type: 'FeatureCollection', features: [feature(square(), {}), feature(square())] })
  assert.deepEqual(codes(result), [[], []])
  assert.equal(result.withoutCountry, 1)
})

// The file table's country and shape columns (approved design DL-04, review R33-W4). A blank or
// non-text country reads as none, beside a plot whose country and shape are shown as written.
test("each plot reports its country and shape type as the file wrote them, or none", () => {
  const result = checkFile({ type: 'FeatureCollection', features: [
    feature(square()),
    feature({ type: 'Point', coordinates: [-63, -9.9] }, { ProducerCountry: '  ' }),
    feature(null, { ProducerCountry: 76 }),
  ] })
  assert.deepEqual(result.plots.map(({ country, geometryType }) => ({ country, geometryType })), [
    { country: 'BR', geometryType: 'Polygon' },
    { country: null, geometryType: 'Point' },
    { country: null, geometryType: null },
  ])
})

test('crossings past the file budget are left unchecked and said so, beside a small ring that is checked', () => {
  const eight = square()
  ;[eight.coordinates[0][1], eight.coordinates[0][2]] = [eight.coordinates[0][2], eight.coordinates[0][1]]
  const small = checkFile(feature(eight)).plots[0]
  assert.equal(small.crossingsUnchecked, false)
  assert.deepEqual(small.faults.map((f) => f.code), ['polygon-crosses-itself'])

  const n = Math.ceil(Math.sqrt(2 * MAX_EDGE_PAIRS)) + 200
  const zigzag = Array.from({ length: n }, (_, i) => [i % 2 ? -62.99 : -63, -9.9 - i * 0.000001])
  zigzag.push([-62.98, -9.95], zigzag[0])
  assert.equal(checkFile({ type: 'Polygon', coordinates: [zigzag] }).plots[0].crossingsUnchecked, true)
})

test('the places to fix count every fault, every unchecked plot and every unusable row, and nothing on a clean file', () => {
  assert.equal(placesToFix(checkFile(eu('one-producer'))), 0, 'a clean file')
  assert.equal(placesToFix(checkFile(eu('one-producer')), 3), 3, 'three spreadsheet rows that could not become plots')
  assert.equal(placesToFix(checkFile({ type: 'FeatureCollection', features: [feature(square(), {})] })), 0, 'a missing ProducerCountry is not a place to fix')
  const check = {
    plots: [
      { name: null, faults: [{ code: 'polygon-crosses-itself', where: null, count: 3 }], crossingsUnchecked: false },
      { name: null, faults: [], crossingsUnchecked: true },
    ],
    withoutCountry: 0,
  }
  assert.equal(placesToFix(check, 2), 6, 'three faults, one unchecked plot, two rows')
  assert.equal(placesToFix({ fileFault: 'not-geojson' }), 1, 'a file fault')
})

test("over 4 MB is turned away naming the EU's 25 MB, beside a small file that is checked", async () => {
  const post = (body) => POST(new Request('http://deforestlens.test/api/file-check', { method: 'POST', body }))
  const small = await post(JSON.stringify({ geojson: JSON.stringify(eu('one-producer')) }))
  assert.equal(small.status, 200)
  assert.equal((await small.json()).plots.length, 2)

  const big = await post(JSON.stringify({ geojson: 'x'.repeat(MAX_BODY_BYTES) }))
  assert.equal(big.status, 413)
  const { error } = await big.json()
  assert.equal(error, wording.FILE_TOO_LARGE)
  assert.match(error, /25 MB/)
  assert.match(error, new RegExp(`about ${MAX_BODY_BYTES / 1048576} MB`), "the sentence's 4 MB is geometry.ts's limit")
})

test('a file of more plots than the cap is refused before any is checked, beside one at the cap', async () => {
  const post = (features) =>
    POST(new Request('http://deforestlens.test/api/file-check', { method: 'POST', body: JSON.stringify({ geojson: { type: 'FeatureCollection', features } }) }))
  const at = await post(Array(MAX_CHECK_PLOTS).fill(0))
  assert.equal(at.status, 200)
  assert.equal((await at.json()).plots.length, MAX_CHECK_PLOTS)
  const over = await post(Array(MAX_CHECK_PLOTS + 1).fill(0))
  assert.equal(over.status, 413)
  assert.equal((await over.json()).error, wording.tooManyPlots(MAX_CHECK_PLOTS + 1, MAX_CHECK_PLOTS))
})

test('a file nested deeper than the stack still answers in a sentence', async () => {
  const deep = await POST(new Request('http://deforestlens.test/api/file-check', { method: 'POST', body: '{"geojson":' + '{"type":"GeometryCollection","geometries":['.repeat(20_000) + '{"type":"Point","coordinates":[0,0]}' + ']}'.repeat(20_000) + '}' }))
  assert.equal(deep.status, 400)
  assert.deepEqual(await deep.json(), { error: wording.FILE_NOT_CHECKED })
})

test('nothing the check can show reads as a verdict', () => {
  /* Whole words, so the EU's own page name, Validation Rules, is not taken for a verdict. */
  const VERDICT = /\b((in)?valid|accept(s|ed)?|compliant|pass(es|ed)?|fail(s|ed)?)\b/i
  const shown = [
    ...Object.values(EU_FILE_RULES).map((r) => r.sentence),
    TYPE_II_COUNTRY.sentence(1),
    TYPE_II_COUNTRY.sentence(3),
    wording.FILE_TOO_LARGE,
    wording.noRuleBroken({ title: 'EUDR GeoJSON File Description', updated: '17 August 2026' }),
    wording.othersBrokeNone(1),
    wording.othersBrokeNone(2),
    wording.CROSSINGS_UNCHECKED,
    wording.CHECK_FILE,
    wording.FILE_NOT_CHECKED,
    wording.tooManyPlots(10_001, 10_000),
    wording.csvTooBig(100, 10_000),
    /* Every fixed sentence the app can show, so a new one cannot slip a verdict past this (review RV4-14). */
    ...Object.values(wording).filter((v) => typeof v === 'string'),
    ...corrections(JSON.parse(readFileSync(new URL('fixtures/eu/many-producers.geojson', import.meta.url), 'utf8'))).map((c) => c.change),
    wording.rowProblem({ row: 3, reason: 'area' }),
    wording.columnSentence({ looksLike: ['latitude'], blank: 2, range: { min: 1, max: 2 } }),
    wording.plotsBuilt(3),
    wording.queueCount(2, 4),
    wording.tooManyForQueue(101, 100),
    wording.lookedUpAt('2026-11-16T10:00:00Z'),
  ]
  assert.match('This file is valid.', VERDICT)
  assert.match('The file passes.', VERDICT)
  for (const sentence of shown) assert.doesNotMatch(sentence, VERDICT, sentence)
})
