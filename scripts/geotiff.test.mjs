/**
 * PURPOSE
 *
 *   Every map reading rests on two steps: unpacking a map's compressed pixels, and choosing which
 *   pixels lie inside a plot. A fault in either would give every map a wrong answer at once, so
 *   this checks both against answers worked out another way.
 *
 * SUMMARY
 *
 *   - The LZW decoder unpacks a real Hansen strip to exactly what Pillow unpacks it to.
 *   - It refuses to unpack past a block's size, beside the same strip unpacked in full.
 *   - The pixels inside a square match the square's size, a hole is left out, and a tiny
 *     outline still gets the pixel under it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   fixtures/hansen-strip.lzw is one 40,000-pixel row of Hansen_GFC-2025-v1.13_lossyear_10S_070W,
 *   saved in task 1. PILLOW_SHA256 is the SHA-256 of Pillow 12.2.0's unpacking of it, computed
 *   2026-11-13.
 *
 * → ../src/lib/sources/geotiff.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { decodeLzw, insidePixels } from '@/lib/sources/geotiff'

const STRIP = readFileSync(path.join(import.meta.dirname, 'fixtures', 'hansen-strip.lzw'))
const PILLOW_SHA256 = '1328d2e863ae07aa9729c7dda6e71b1a3c817339561f1a3b0c566b9382dc9bc8'

test('the LZW decoder unpacks a real Hansen strip exactly as Pillow does', () => {
  const pixels = decodeLzw(STRIP, 40_000)
  assert.equal(pixels.length, 40_000)
  assert.equal(createHash('sha256').update(pixels).digest('hex'), PILLOW_SHA256)
})

test('the LZW decoder stops at the block size, beside the strip unpacked in full', () => {
  assert.throws(() => decodeLzw(STRIP, 39_999), /more than its pixels/)
  assert.equal(decodeLzw(STRIP, 40_000).length, 40_000)
})

/* A grid of 0.001° pixels from 0°, 0°. */
const GRID = { originX: 0, originY: 0, scaleX: 0.001, scaleY: 0.001 }
const square = (size, at = 0) => [[at, -at], [at + size, -at], [at + size, -at - size], [at, -at - size], [at, -at]]
const count = (spans) => spans.reduce((n, s) => n + s.to - s.from + 1, 0)

test('a square of ten pixels a side holds a hundred pixel centres', () => {
  assert.equal(count(insidePixels(GRID, [[square(0.01)]])), 100)
})

test('a hole is left out', () => {
  assert.equal(count(insidePixels(GRID, [[square(0.01), square(0.004, 0.003)]])), 100 - 16)
})

test('an outline smaller than a pixel still gets the pixel under it', () => {
  const spans = insidePixels(GRID, [[square(0.0002, 0.0051)]])
  assert.equal(count(spans), 1)
  assert.deepEqual([spans[0].row, spans[0].from], [5, 5])
})

test('a live file layout is read once, and a failed read is forgotten so the next one retries', async () => {
  const { layoutOnce } = await import('@/lib/sources/geotiff')
  const { replay } = await import('./hansen-outlines.mjs')
  let reads = 0
  const counting = (start, length) => (reads++, replay('00N_070W')(start, length))
  const first = await layoutOnce('test-file', counting)
  const afterFirst = reads
  const second = await layoutOnce('test-file', counting)
  assert.equal(first, second)
  assert.ok(afterFirst > 0)
  assert.equal(reads, afterFirst, 'the second call read nothing')
  const failing = async () => {
    throw new Error('503')
  }
  await assert.rejects(layoutOnce('test-broken', failing), /503/)
  assert.equal((await layoutOnce('test-broken', counting)).compression, 'lzw')
})

test('a header whose width is zero is refused, beside the real header read', async () => {
  const { readLayout } = await import('@/lib/sources/geotiff')
  const { replay } = await import('./hansen-outlines.mjs')
  const real = replay('00N_070W')
  /* The same bytes with TIFF tag 256, the width, set to 0 in the header's first read. */
  const zeroWidth = async (start, length) => {
    const bytes = new Uint8Array(await real(start, length))
    if (start !== 0) return bytes
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    assert.equal(view.getUint16(2, true), 42, 'the fixture is a classic TIFF')
    const ifd = view.getUint32(4, true)
    for (let i = 0; i < view.getUint16(ifd, true); i++) {
      const at = ifd + 2 + i * 12
      if (view.getUint16(at, true) === 256) view.setUint32(at + 8, 0, true)
    }
    return bytes
  }
  assert.equal((await readLayout(real)).compression, 'lzw')
  await assert.rejects(readLayout(zeroWidth), /width is 0, not a positive number/)
})
