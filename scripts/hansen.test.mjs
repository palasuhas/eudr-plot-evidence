/**
 * PURPOSE
 *
 *   The Hansen reader turns a plot into hectares of tree cover lost per year. A wrong year or a
 *   wrong file would put loss where there was none, so this replays the real map's bytes for a
 *   plot that lost tree cover beside one that did not.
 *
 * SUMMARY
 *
 *   - A Rondônia plot shows loss in 2021, 2022 and 2024, and none in 2023 or 2025.
 *   - A deep-Amazon plot shows no loss in any year since 2021.
 *   - A plot across the 10° line reads both files, and each pixel once.
 *   - A plot over open sea, where no file exists, reads Not available, beside a covered one.
 *   - A strip claiming a huge size is refused, beside the same strip read normally.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The bytes were recorded on 2026-11-13 by scripts/hansen-outlines.mjs from GFC-2025-v1.13.
 *
 * → ../src/lib/sources/hansen.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readHansenOutline, hansenReader, HANSEN_SOURCE } from '@/lib/sources/hansen'
import { OUTLINES, replay } from './hansen-outlines.mjs'

const loss = (value) => Object.fromEntries(value.years.map(({ year, hectares }) => [year, hectares]))

test('a Rondônia plot shows tree cover lost in the years the map records', async () => {
  const { value, source } = await readHansenOutline(OUTLINES[0].outline, replay)
  assert.deepEqual(loss(value), { 2021: 0.46, 2022: 0.84, 2023: 0, 2024: 0.08, 2025: 0 })
  assert.equal(value.notCovered, 0)
  assert.deepEqual(source, HANSEN_SOURCE)
})

test('a deep-Amazon plot shows no loss since 2021, beside the plot that did', async () => {
  const { value } = await readHansenOutline(OUTLINES[1].outline, replay)
  assert.ok(value.years.every(({ hectares }) => hectares === 0))
  assert.ok((await readHansenOutline(OUTLINES[0].outline, replay)).value.years.some(({ hectares }) => hectares > 0))
})

test('a plot across the 10° line reads both files, each pixel once', async () => {
  const files = []
  const readFile = (file) => (files.push(file), replay(file))
  const { value } = await readHansenOutline(OUTLINES[2].outline, readFile)
  assert.deepEqual(files, ['00N_070W', '10S_070W'])
  assert.equal(value.notCovered, 0)
  assert.ok(value.years.reduce((sum, { hectares }) => sum + hectares, 0) <= OUTLINES[2].outline.hectares)
})

test('a plot where no file exists reads Not available, beside one that is covered', async () => {
  assert.equal((await readHansenOutline(OUTLINES[3].outline, replay)).value, 'Not available')
  assert.notEqual((await readHansenOutline(OUTLINES[1].outline, replay)).value, 'Not available')
})

test('a strip claiming a huge size is refused, beside the same strips read normally', async () => {
  /* In these files the strip-size table runs from byte 218 to 160,218 (40,000 entries of 4
   * bytes, before the offset table); damage only slices read from it. */
  const damaged = (file) => {
    const read = replay(file)
    return async (start, length) => {
      const bytes = await read(start, length)
      return start >= 218 && start < 160_218 ? new Uint8Array(length).fill(0x7f) : bytes
    }
  }
  await assert.rejects(readHansenOutline(OUTLINES[0].outline, damaged), /claims/)
  assert.equal(loss((await readHansenOutline(OUTLINES[0].outline, replay)).value)[2022], 0.84)
})

test('two live readers with their own deadlines share one file layout (task 10, review PR29-C7)', async (t) => {
  const asked = []
  t.mock.method(globalThis, 'fetch', async (url, { headers }) => {
    const file = String(url).match(/lossyear_(.+).tif$/)[1]
    const [start, end] = headers.Range.slice(6).split('-').map(Number)
    asked.push(start)
    const read = replay(file)
    return read ? new Response(await read(start, end - start + 1), { status: 206 }) : new Response(null, { status: 404 })
  })
  const first = await readHansenOutline(OUTLINES[0].outline, hansenReader(AbortSignal.timeout(60_000)))
  const afterFirst = asked.length
  const second = await readHansenOutline(OUTLINES[0].outline, hansenReader(AbortSignal.timeout(60_000)))
  assert.deepEqual(second.value, first.value)
  assert.ok(asked.slice(0, afterFirst).includes(0), 'the first lookup read the header')
  assert.ok(!asked.slice(afterFirst).includes(0), 'the second lookup did not read it again')
  assert.ok(asked.length > afterFirst, 'the second lookup still read its own pixels')
})
