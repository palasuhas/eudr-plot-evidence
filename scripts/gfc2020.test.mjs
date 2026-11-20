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
import { readGfc2020, readGfc2020Outline, gfcReader, GFC2020_SOURCE } from '@/lib/sources/gfc2020'
import { OUTLINES, replay as replayOutlines } from './gfc2020-outlines.mjs'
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

/* Plan 3, task 3: outlines. The offset table holds 8 bytes per tile and is read as one slice per
 * run of neighbouring tiles, so the slices' lengths say how many tiles were looked up. Tile reads
 * are the ranges over 1 KB that are not the 64 KB header. */
const OFFSETS_AT = 4576
const COUNTS_AT = 55391608
const counted = () => {
  const reads = []
  const tiles = []
  const readRange = (start, length) => {
    if (start >= OFFSETS_AT && start < COUNTS_AT && length < 1024) tiles.push(length / 8)
    else if (length > 1024 && length !== 65536) reads.push(start)
    return replayOutlines(start, length)
  }
  return { reads, tiles, readRange }
}

test('an outline inside one tile reads that tile only, and the map labels it all forest', async () => {
  const { reads, tiles, readRange } = counted()
  const { value, source } = await readGfc2020Outline(OUTLINES[0].outline, readRange)
  assert.deepEqual(value, { forest: 1, notForest: 0, notCovered: 0 })
  assert.deepEqual(source, GFC2020_SOURCE)
  assert.deepEqual(tiles, [1])
  assert.equal(reads.length, 1)
})

test('an outline across a tile edge reads both tiles and no other', async () => {
  const { reads, tiles, readRange } = counted()
  const { value } = await readGfc2020Outline(OUTLINES[1].outline, readRange)
  assert.equal(value.forest, 1)
  assert.deepEqual(tiles, [2], 'two neighbouring tiles looked up, in one slice')
  assert.ok(reads.length >= 1 && reads.length <= 2, `${reads.length} tile reads`) // back-to-back tiles share one read
})

test('an outline half past the map says how much the map does not cover, rather than guessing', async () => {
  const { value } = await readGfc2020Outline(OUTLINES[2].outline, replayOutlines)
  assert.equal(value.forest, 0)
  assert.ok(Math.abs(value.notCovered - 0.5) < 0.01, `not covered ${value.notCovered}`)
  assert.equal(Math.round((value.forest + value.notForest + value.notCovered) * 1e4), 1e4)
})

test('an outline wholly off the map reads Not available, beside one on it', async () => {
  const south = { polygons: [[[[10, -70], [10.01, -70], [10.01, -70.01], [10, -70.01], [10, -70]]]] }
  assert.equal((await readGfc2020Outline(south, replayOutlines)).value, 'Not available')
  assert.equal((await readGfc2020Outline(OUTLINES[0].outline, replayOutlines)).value.forest, 1)
})

test('a caller out of time cannot end the shared header read, and the next lookup reuses it (task 10; PR34-SEC-1, SEC-2)', async (t) => {
  const asked = []
  t.mock.method(globalThis, 'fetch', async (url, { headers, signal }) => {
    signal?.throwIfAborted()
    const [start, end] = headers.Range.slice(6).split('-').map(Number)
    asked.push(start)
    return new Response(await replayOutlines(start, end - start + 1), { status: 206 })
  })
  // This caller's time is already up. The header is still read, under the read's own limit; only
  // the caller's own pixel read is refused.
  await assert.rejects(readGfc2020Outline(OUTLINES[0].outline, gfcReader(AbortSignal.abort())))
  assert.ok(asked.includes(0), 'the header was read although the caller was out of time')
  const before = asked.length
  const { value } = await readGfc2020Outline(OUTLINES[0].outline, gfcReader(AbortSignal.timeout(60_000)))
  assert.equal(value.forest, 1)
  assert.ok(!asked.slice(before).includes(0), 'the next lookup did not read the header again')
  assert.ok(asked.length > before, 'and it read its own pixels')
})
