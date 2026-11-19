/**
 * PURPOSE
 *
 *   The map's background passes through Deforest Lens's own server so the visitor never contacts
 *   OpenFreeMap. This checks the relay offline: that every address in the style it hands the map
 *   points back to Deforest Lens, that it asks only for the files a map needs, and that a failure upstream
 *   reads as a plain sentence.
 *
 * SUMMARY
 *
 *   - The style and the tile index come back with every OpenFreeMap address turned into Deforest Lens's own.
 *   - A tile, a font and an icon file are served; a path outside the map's needs, a traversal and
 *     another host are refused, beside them.
 *   - Nothing of the visitor's request is sent upstream.
 *   - OpenFreeMap down or answering an error gives a plain 502 sentence, not a crash.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The fetch is injected; the style below is cut from OpenFreeMap's liberty style as served on
 *   2026-11-13, keeping each kind of address it holds.
 *
 * → ../src/lib/basemap.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { basemap, BASEMAP_PATH } from '@/lib/basemap'
import { BASEMAP_UNREACHABLE } from '@/lib/wording'

const HOST = 'https://tiles.openfreemap.org/'
const STYLE = {
  version: 8,
  sources: {
    ne2_shaded: { type: 'raster', tileSize: 256, tiles: [`${HOST}natural_earth/ne2sr/{z}/{x}/{y}.png`] },
    openmaptiles: { type: 'vector', url: `${HOST}planet` },
  },
  sprite: `${HOST}sprites/ofm_f384/ofm`,
  glyphs: `${HOST}fonts/{fontstack}/{range}.pbf`,
  layers: [],
}
const TILEJSON = { tilejson: '3.0.0', tiles: [`${HOST}planet/20261101_080013_pt/{z}/{x}/{y}.pbf`], attribution: 'OpenFreeMap' }

function upstream(answer = (url) => new Response(url.endsWith('liberty') ? JSON.stringify(STYLE) : url.endsWith('planet') ? JSON.stringify(TILEJSON) : 'bytes')) {
  const calls = []
  const fetcher = async (url, init) => {
    calls.push({ url, init })
    return answer(url)
  }
  return { calls, fetcher }
}

const ask = (path, fetcher, init) => basemap(new Request(`https://deforestlens.example${BASEMAP_PATH}${path}`, init), fetcher)

/** Every string anywhere in a JSON value. */
const strings = (value) =>
  typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : []

test('the style and the tile index point every address back to the relay', async () => {
  for (const path of ['styles/liberty', 'planet']) {
    const { fetcher } = upstream()
    const response = await ask(path, fetcher)
    assert.equal(response.status, 200)
    const addresses = strings(await response.json()).filter((s) => s.includes('/'))
    assert.ok(addresses.length > 0)
    for (const address of addresses) assert.ok(address.startsWith(BASEMAP_PATH), `${path}: ${address}`)
  }
})

test('a path outside the map needs is refused, beside the files it needs being served', async () => {
  const { calls, fetcher } = upstream()
  for (const path of [
    'planet/20261101_080013_pt/14/5000/8000.pbf',
    'natural_earth/ne2sr/3/2/4.png',
    'fonts/Noto%20Sans%20Regular/0-255.pbf',
    'sprites/ofm_f384/ofm@2x.png',
  ]) {
    const response = await ask(path, fetcher)
    assert.equal(response.status, 200, path)
    assert.match(response.headers.get('cache-control'), /public, .*s-maxage=\d+/)
  }
  assert.equal(calls.length, 4)
  assert.equal(calls[2].url, `${HOST}fonts/Noto%20Sans%20Regular/0-255.pbf`)

  for (const path of [
    'styles/other',
    'planet/../../etc/passwd',
    'planet%2F..%2F..%2Fadmin',
    '%2F%2Fevil.example/x.pbf',
    'fonts/Noto%20Sans/..%2F..%2Fx/0-255.pbf',
    'data/v3.json',
    '',
  ]) {
    assert.equal((await ask(path, fetcher)).status, 404, path)
  }
  assert.equal(calls.length, 4, 'a refused path reached upstream')
})

test('nothing of the visitor request goes upstream', async () => {
  const { calls, fetcher } = upstream()
  await ask('styles/liberty', fetcher, { headers: { cookie: 'secret=1', 'x-forwarded-for': '203.0.113.9', referer: 'https://deforestlens.example/' } })
  const sent = JSON.stringify(calls[0].init)
  for (const leak of ['secret', '203.0.113.9', 'referer', 'deforestlens.example']) assert.ok(!sent.includes(leak), leak)
})

test('OpenFreeMap down or failing answers a plain sentence', async () => {
  for (const answer of [() => Promise.reject(new TypeError('fetch failed')), () => new Response('no', { status: 503 })]) {
    const response = await ask('styles/liberty', upstream(answer).fetcher)
    assert.equal(response.status, 502)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.equal(await response.text(), BASEMAP_UNREACHABLE)
  }
})
