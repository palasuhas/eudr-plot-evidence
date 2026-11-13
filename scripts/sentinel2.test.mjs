/**
 * PURPOSE
 *
 *   The satellite pictures have to arrive with their dates and cloud cover, and Copernicus failing
 *   must never take the rest of a result with it. This runs whole picture requests offline,
 *   replaying answers recorded from Copernicus on 2026-11-13.
 *
 * SUMMARY
 *
 *   - A 500 m circle in the Amazon gets both pictures, each with its date, cloud cover and image.
 *   - Copernicus failing gives two "Not available" pictures, still a 200, beside a success.
 *   - One picture failing leaves the other one shown.
 *   - A file with several plots, and a bad coordinate, are refused beside an accepted place.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   fixtures/sentinel2.json
 *     One live run of readSentinel2: the sign-in (token replaced by "recorded-token"), two
 *     catalog searches and two pictures, with the processing units each answer reported.
 *   replay
 *     Answers by address. The catalog answer is picked by the window's year. The run did not
 *     record which picture answered which window, so the pictures are served in recorded order
 *     and the checks hold only that each is a JPEG; the dates come from the catalog.
 *
 * → ../src/lib/pictures.ts
 * → ../src/lib/sources/sentinel2.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pictures } from '@/lib/pictures'
import { SENTINEL2_SOURCE } from '@/lib/sources/sentinel2'
import { NOT_AVAILABLE, ONE_PLOT_PER_LOOKUP } from '@/lib/wording'

const RECORDED = JSON.parse(readFileSync(join(import.meta.dirname, 'fixtures', 'sentinel2.json'), 'utf8'))
const NOW = new Date(RECORDED.recorded)
const answer = (call) =>
  new Response(call.type.includes('json') ? JSON.stringify(call.body) : Buffer.from(call.body, 'base64'), {
    status: call.status,
    headers: { 'content-type': call.type },
  })

function replay({ failProcessFor2020 = false } = {}) {
  const at = (part) => RECORDED.calls.filter((c) => c.url.includes(part))
  return async (url, init) => {
    url = String(url)
    if (url.includes('openid-connect')) return answer(at('openid-connect')[0])
    assert.equal(init.headers.authorization, 'Bearer recorded-token')
    const body = JSON.parse(init.body)
    if (url.includes('catalog')) {
      const year = body.datetime.slice(0, 4)
      return answer(at('catalog').find((c) => c.body.features[0].properties.datetime.startsWith(year)))
    }
    const is2020 = body.input.data[0].dataFilter.timeRange.from.startsWith('2020')
    if (is2020 && failProcessFor2020) return new Response('busy', { status: 503 })
    return answer(at('process')[is2020 ? 0 : 1])
  }
}

const post = (body) => new Request('http://localhost/api/pictures', { method: 'POST', body: JSON.stringify(body) })
const PLACE = RECORDED.place
const square = (lon, lat) => ({
  type: 'Feature',
  properties: {},
  geometry: { type: 'Polygon', coordinates: [[[lon, lat], [lon + 0.01, lat], [lon + 0.01, lat + 0.01], [lon, lat + 0.01], [lon, lat]]] },
})

test('both pictures come back with their dates, cloud cover and the source', async () => {
  const { status, body } = await pictures(post(PLACE), replay(), NOW)
  assert.equal(status, 200)
  assert.equal(body.before.date, '2020-10-07')
  assert.equal(body.before.cloudCover, 7.59)
  assert.equal(body.recent.date, '2026-08-22')
  assert.equal(body.recent.cloudCover, 0)
  assert.match(body.before.image, /^data:image\/jpeg;base64,\/9j\//)
  assert.match(body.recent.image, /^data:image\/jpeg;base64,\/9j\//)
  assert.deepEqual(body.source, SENTINEL2_SOURCE)
})

test('Copernicus failing gives two Not available pictures, beside a success', async (t) => {
  t.mock.method(console, 'error', () => {})
  const down = async () => {
    throw new Error('connect ECONNREFUSED 10.0.0.1:443')
  }
  const { status, body } = await pictures(post(PLACE), down, NOW)
  assert.equal(status, 200)
  assert.deepEqual(body, { before: NOT_AVAILABLE, recent: NOT_AVAILABLE, source: SENTINEL2_SOURCE })
  assert.equal(console.error.mock.callCount(), 2)
  const good = await pictures(post(PLACE), replay(), NOW)
  assert.equal(good.body.before.date, '2020-10-07')
})

test('one picture failing leaves the other shown', async (t) => {
  t.mock.method(console, 'error', () => {})
  const { status, body } = await pictures(post(PLACE), replay({ failProcessFor2020: true }), NOW)
  assert.equal(status, 200)
  assert.equal(body.before, NOT_AVAILABLE)
  assert.equal(body.recent.date, '2026-08-22')
})

test('several plots, or a bad coordinate, are refused beside an accepted place', async () => {
  const several = await pictures(
    post({ geojson: { type: 'FeatureCollection', features: [square(-63, -9.9), square(-62.9, -9.9)] } }),
    replay(),
    NOW,
  )
  assert.deepEqual(several, { status: 400, body: { error: ONE_PLOT_PER_LOOKUP } })
  const bad = await pictures(post({ latitude: 'north', longitude: 0, radiusMetres: 100 }), replay(), NOW)
  assert.equal(bad.status, 400)
  assert.match(bad.body.error, /^Latitude must be a number/)
  const one = await pictures(post({ geojson: { type: 'FeatureCollection', features: [square(-63, -9.9)] } }), replay(), NOW)
  assert.equal(one.status, 200)
  assert.equal(one.body.recent.date, '2026-08-22')
})
