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
import { config } from '@/proxy'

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

// A real transparent 256×256 indexed PNG.
const FOREST_TILE = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAMAAABrrFhUAAAAA1BMVEVMaXFNx9g6AAAAAXRSTlMAQObYZgAAAAlwSFlzAAAD6AAAA+gBtXtSawAAAFZJREFUeJztwQEBAAAAgiD/r25IQAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAED3BgEPAAG9crXoAAAAAElFTkSuQmCC', 'base64')

test('forest tiles accept bounded XYZ only and request a fixed anonymous JRC 2020 PNG', async () => {
  const png = FOREST_TILE
  const { calls, fetcher } = upstream(() => new Response(png, { headers: { 'content-type': 'image/png' } }))
  for (const path of ['7/0/0.png', '16/0/0.png', '15/32768/0.png', '8/2/256.png',
    '15/01/2.png', '15/0/2.jpg', '15/1/2.png?plot=private']) {
    assert.equal((await ask('forest-2020/' + path, fetcher)).status, 404, path)
  }
  assert.equal(calls.length, 0)
  const res = await ask('forest-2020/15/10643/17079.png', fetcher, { headers: { cookie: 'private', referer: 'https://example.invalid' } })
  assert.equal(res.status, 200)
  assert.deepEqual(Buffer.from(await res.arrayBuffer()), png)
  assert.match(res.headers.get('cache-control'), /public.*s-maxage/)
  const { url, init } = calls[0]
  assert.equal(url.origin + url.pathname, 'https://ies-ows.jrc.ec.europa.eu/iforce/gfc2020/wms.py')
  assert.equal(url.searchParams.get('LAYERS'), 'gfc2020_v4')
  assert.equal(url.searchParams.get('CRS'), 'EPSG:3857')
  const bounds = url.searchParams.get('BBOX').split(',').map(Number)
  assert.deepEqual(bounds.map(Math.round), [-7021200, -851203, -7019977, -849980])
  assert.equal(init.redirect, 'error')
  assert.equal(init.credentials, 'omit')
  assert.equal(init.headers, undefined)
  assert.ok(init.signal instanceof AbortSignal)
})

// The relay's tiles are images served without the page's security headers on purpose: the proxy
// skips every basemap path. A later matcher change would quietly put sign-in and the CSP in front of
// the map, so the skip is checked beside a page path it still covers (review PR33-S2).
test('the proxy skips the basemap relay, forest tiles included, and still covers the pages', () => {
  const [matcher] = config.matcher
  // Read as a plain regular expression. Next applies its own path rules, which agree with this for
  // a pattern that is one group with a negative lookahead; a richer matcher needs Next's reader.
  const covers = (path) => new RegExp(`^${matcher}$`).test(path)
  for (const path of [BASEMAP_PATH + 'forest-2020/15/10643/17079.png', BASEMAP_PATH + 'styles/liberty']) assert.equal(covers(path), false, path)
  for (const path of ['/lookup', '/api/ai']) assert.equal(covers(path), true, path)
})

test('JRC exceptions, invalid dimensions, oversized and interrupted responses leave an uncached error', async () => {
  const askTile = fetcher => ask('forest-2020/15/10643/17079.png', fetcher)
  const wrongSize = Buffer.from(FOREST_TILE)
  wrongSize.writeUInt32BE(1, 16)
  const badLength = Buffer.from(FOREST_TILE)
  badLength.writeUInt32BE(300_000, 33)
  const withoutData = Buffer.concat([FOREST_TILE.subarray(0, 33), FOREST_TILE.subarray(-12)])
  for (const problem of [
    () => new Response('<Exception/>', { headers: { 'content-type': 'text/xml' } }),
    () => new Response('malformed', { headers: { 'content-type': 'image/png' } }),
    () => new Response(new Uint8Array(600_000), { headers: { 'content-type': 'image/png' } }),
    ...[wrongSize, badLength, withoutData, FOREST_TILE.subarray(0, 33), FOREST_TILE.subarray(0, -3)].map(bytes =>
      () => new Response(bytes, { headers: { 'content-type': 'image/png' } })),
    () => { throw new Error('Timeout') },
  ]) {
    const res = await askTile(problem)
    assert.equal(res.status, 502)
    assert.equal(res.headers.get('cache-control'), 'no-store')
  }
})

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

/* Plan 13, task 4: OpenFreeMap's style named its planet `backup_planet` on 2026-11-27, and the relay
 * refused it, so the map had no streets and an empty credit. Both names are served end to end. */
test('the planet is served under either name the style gives it, and nothing like it', async () => {
  for (const planet of ['planet', 'backup_planet']) {
    const style = { ...STYLE, sources: { ...STYLE.sources, openmaptiles: { type: 'vector', url: `${HOST}${planet}` } } }
    const index = { ...TILEJSON, tiles: [`${HOST}${planet}/20261122_124456_pt/{z}/{x}/{y}.pbf`] }
    const { calls, fetcher } = upstream((url) => new Response(url.endsWith('liberty') ? JSON.stringify(style) : url.endsWith(planet) ? JSON.stringify(index) : 'bytes'))
    const source = (await (await ask('styles/liberty', fetcher)).json()).sources.openmaptiles.url
    assert.equal(source, `${BASEMAP_PATH}${planet}`)
    const tiles = (await (await ask(planet, fetcher)).json()).tiles[0]
    assert.equal(tiles, `${BASEMAP_PATH}${planet}/20261122_124456_pt/{z}/{x}/{y}.pbf`)
    const tile = await ask(`${planet}/20261122_124456_pt/14/5000/8000.pbf`, fetcher)
    assert.equal(tile.status, 200, planet)
    assert.equal(calls.at(-1).url, `${HOST}${planet}/20261122_124456_pt/14/5000/8000.pbf`)
  }
  const { calls, fetcher } = upstream()
  for (const path of ['other_planet', 'backup_planet_x', 'backupplanet', 'backup_/planet', 'backup_planet/../x.pbf'])
    assert.equal((await ask(path, fetcher)).status, 404, path)
  assert.equal(calls.length, 0, 'a refused path reached upstream')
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
