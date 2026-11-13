/**
 * PURPOSE
 *
 *   The app's first answer about a plot comes from the EU's forest map. This check proves the
 *   reader gives the right answer for spots whose answer we know, without needing the internet,
 *   by replaying bytes saved from JRC's real file.
 *
 * SUMMARY
 *
 *   - A deep-Amazon spot reads forest and a Sahara spot not forest.
 *   - Spots north of 80° N and south of 60° S, where the map has no data, read Not available.
 *   - Every answer carries the map's name, version, year and link.
 *   - The reader asks only for byte ranges that were recorded, so it never fetches the 38 GB file.
 *   - A tile that claims a huge size is refused, beside the same tile read normally.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The bytes were saved by `scripts/gfc2020-live.mjs --record` on 2026-11-13. An unrecorded range
 *   throws, which is how a change that reads more than it should shows up here.
 *
 * → ../src/lib/sources/gfc2020.ts
 * → ./gfc2020-live.mjs
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readGfc2020, GFC2020_SOURCE } from '@/lib/sources/gfc2020'
import { SPOTS, replay } from './gfc2020-spots.mjs'

for (const spot of SPOTS) {
  test(`the forest map reads ${spot.expect} for the ${spot.name} spot`, async () => {
    const { value, source } = await readGfc2020(spot.latitude, spot.longitude, replay)
    assert.equal(value, spot.expect)
    assert.deepEqual(source, GFC2020_SOURCE)
  })
}

test('the forest map reads Not available south of 60° S', async () => {
  const { value } = await readGfc2020(-70, 10, replay)
  assert.equal(value, 'Not available')
})

test('the source line names the map, its version, year and link', () => {
  assert.equal(GFC2020_SOURCE.version, '4')
  assert.equal(GFC2020_SOURCE.date, '2020')
  assert.match(GFC2020_SOURCE.name, /GFC2020/)
  assert.match(GFC2020_SOURCE.link, /^https:\/\//)
})

test('a tile claiming a huge size is refused, beside the same tile read normally', async () => {
  const amazon = SPOTS[0]
  /* The tile-size table's entries are the only 4-byte reads, so this damages just that entry. */
  const damaged = async (start, length) =>
    length === 4 ? new Uint8Array([0xff, 0xff, 0xff, 0x7f]) : replay(start, length)
  await assert.rejects(readGfc2020(amazon.latitude, amazon.longitude, damaged), /claims/)
  const { value } = await readGfc2020(amazon.latitude, amazon.longitude, replay)
  assert.equal(value, 'forest')
})
