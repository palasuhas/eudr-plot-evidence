/**
 * PURPOSE
 *
 *   A lookup has to give the right answer, with the map named, for spots whose answer we know,
 *   and plain sentences when something is wrong. This runs whole lookups offline, replaying bytes
 *   recorded from JRC's real map.
 *
 * SUMMARY
 *
 *   - The deep-Amazon spot answers forest and the Sahara spot not forest, each with the source.
 *   - A bad coordinate answers 400 with a sentence, beside a good one answering 200.
 *   - A body over 1 KB answers 413, too large, beside a good one answering 200.
 *   - A map that cannot be reached answers 502 with a sentence, and none of the failure's text.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Uses the same recorded bytes as gfc2020.test.mjs, through the shared `replay`.
 *
 * → ../src/lib/lookup.ts
 * → ./gfc2020.test.mjs
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lookup, MAP_UNREACHABLE } from '@/lib/lookup'
import { GFC2020_SOURCE } from '@/lib/sources/gfc2020'
import { SPOTS, replay } from './gfc2020-spots.mjs'
const post = (body) => new Request('http://localhost/api/lookup', { method: 'POST', body: JSON.stringify(body) })

for (const spot of SPOTS) {
  test(`a lookup of the ${spot.name} spot answers ${spot.expect}, with the source`, async () => {
    const point = { latitude: spot.latitude, longitude: spot.longitude }
    const { status, body } = await lookup(post(point), replay)
    assert.equal(status, 200)
    const { at, ...rest } = body
    assert.deepEqual(rest, { point, value: spot.expect, source: GFC2020_SOURCE })
    assert.ok(Math.abs(Date.now() - Date.parse(at)) < 60_000, `the answer carries the server's time, saw ${at}`)
  })
}

test('a bad coordinate answers 400 in words, beside a good one answering 200', async () => {
  const bad = await lookup(post({ latitude: 'north', longitude: 0 }), replay)
  assert.equal(bad.status, 400)
  assert.match(bad.body.error, /^Latitude must be a number/)
  const good = await lookup(post({ latitude: SPOTS[0].latitude, longitude: SPOTS[0].longitude }), replay)
  assert.equal(good.status, 200)
})

test("a map that cannot be reached answers 502 in words, without the failure's text", async (t) => {
  t.mock.method(console, 'error', () => {})
  const unreachable = async () => {
    throw new Error('connect ECONNREFUSED 10.0.0.1:443')
  }
  const { status, body } = await lookup(post({ latitude: 1, longitude: 1 }), unreachable)
  assert.equal(status, 502)
  assert.deepEqual(body, { error: MAP_UNREACHABLE })
})

test('a body over 1 KB answers 413 as too large, beside a good one answering 200', async () => {
  const point = { latitude: SPOTS[0].latitude, longitude: SPOTS[0].longitude }
  const big = await lookup(post({ ...point, padding: 'x'.repeat(2048) }), replay)
  assert.equal(big.status, 413)
  assert.equal(big.body.error, 'That is too much to send at once. The limit is 1 KB.')
  assert.equal((await lookup(post(point), replay)).status, 200)
})
