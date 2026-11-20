/**
 * PURPOSE
 *
 *   The forest maps are huge files on other organisations' servers. This reads only the pieces of
 *   a map that lie under one plot, so a lookup downloads kilobytes, not gigabytes, and tells each
 *   map reader which value covers how much of the plot.
 *
 * SUMMARY
 *
 *   - Reads a GeoTIFF's layout from its header: classic or BigTIFF, in tiles or in strips.
 *   - Works out which pixels lie inside an outline, then fetches only the blocks holding them.
 *   - Unpacks DEFLATE with Node's own zlib and LZW with a short decoder of its own, so no
 *     package (owner, 2026-11-13).
 *   - Refuses a block that claims far more bytes than its pixels could need, so a damaged file
 *     cannot make one lookup download or unpack much more than it should.
 *   - Knows nothing about what a value means; each map's reader says that.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   readLayout
 *     One 64 KB read of the header, plus one small read for any field stored past it. Each entry's
 *     size is read from the header, not assumed. Little-endian files only, which is what JRC and
 *     the Hansen tiles are; another file fails loudly.
 *   insidePixels
 *     A scanline fill: for each pixel row, where the row's centre line crosses the outline's edges,
 *     paired up into spans. A pixel counts when its centre is inside. Each row carries the cosine
 *     of its latitude, so a row nearer a pole counts for less area. Rows and columns off the map
 *     still count towards the total, as area the map does not cover.
 *   layoutOnce
 *     Each live file's layout is kept per server instance, by file; nothing about a plot is.
 *   readBlocks
 *     At most 128 MB unpacked per lookup. The offset and size tables are read as one slice per run of neighbouring blocks, never
 *     whole (GFC2020's are about 110 MB). Blocks that sit back to back in the file are fetched in
 *     one request. A single block reads exactly the ranges plan 2's point reader read, so its
 *     recorded fixtures still replay.
 *   decodeLzw
 *     TIFF's LZW: codes most significant bit first, 256 clears, 257 ends, and the code width grows
 *     one code early. Checked against Pillow on a real Hansen strip (task 1).
 *
 * → ../../../scripts/geotiff.test.mjs
 * → ../../../docs/plans/3-plot-lookup/plot-lookup-tasks.md
 */
import 'server-only'
import { inflateSync } from 'node:zlib'
import type { Polygon } from '../geometry'

export type ReadRange = (start: number, length: number) => Promise<Uint8Array>

export type Layout = {
  width: number
  height: number
  blockWidth: number
  blockHeight: number
  blocksAcross: number
  offsetsAt: number
  offsetSize: number
  countsAt: number
  countSize: number
  compression: 'deflate' | 'lzw'
  originX: number
  originY: number
  scaleX: number
  scaleY: number
  nodata: number | null
}

const HEADER_BYTES = 65536
/* The most one lookup may unpack, so neither an outline nor a damaged file can make the server
 * hold more than this in memory (wrap-up, P3-H2, P3-L2). A 28 km plot on Hansen is about 1,000
 * strips of 40,000 pixels: 40 MB. */
const MAX_UNPACKED = 128 * 1024 * 1024
/* At most this many requests to one server at once. */
const PARALLEL = 6

/* Byte sizes of the TIFF field types these files use. */
const TYPE_SIZE: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 12: 8, 16: 8 }

function readNumber(view: DataView, at: number, type: number): number {
  switch (type) {
    case 1:
    case 2:
      return view.getUint8(at)
    case 3:
      return view.getUint16(at, true)
    case 4:
      return view.getUint32(at, true)
    case 12:
      return view.getFloat64(at, true)
    case 16:
      return Number(view.getBigUint64(at, true))
  }
  throw new Error(`TIFF field type ${type} is not one this reader knows`)
}

export async function readLayout(readRange: ReadRange): Promise<Layout> {
  const bytes = await readRange(0, HEADER_BYTES)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (view.getUint16(0, true) !== 0x4949) throw new Error('The map is not the little-endian TIFF this reader expects')
  const big = view.getUint16(2, true) === 43
  if (!big && view.getUint16(2, true) !== 42) throw new Error('The map is not a TIFF')

  /* Classic TIFF: 2-byte entry count, 12-byte entries, 4-byte values. BigTIFF: 8, 20 and 8. */
  const ifd = big ? Number(view.getBigUint64(8, true)) : view.getUint32(4, true)
  const entries = big ? Number(view.getBigUint64(ifd, true)) : view.getUint16(ifd, true)
  const [first, size, slot] = big ? [ifd + 8, 20, 8] : [ifd + 2, 12, 4]
  const tags = new Map<number, { type: number; count: number; at: number }>()
  for (let i = 0; i < entries; i++) {
    const at = first + i * size
    const type = view.getUint16(at + 2, true)
    const count = big ? Number(view.getBigUint64(at + 4, true)) : view.getUint32(at + 4, true)
    const inline = (TYPE_SIZE[type] ?? 8) * count <= slot
    const valueAt = at + (big ? 12 : 8)
    tags.set(view.getUint16(at, true), {
      type,
      count,
      at: inline ? valueAt : big ? Number(view.getBigUint64(valueAt, true)) : view.getUint32(valueAt, true),
    })
  }

  /* A field stored past the header is fetched on its own: a small, bounded read. */
  const extra = new Map<number, DataView>()
  const field = (tag: number) => {
    const found = tags.get(tag)
    if (!found) throw new Error(`The map's header lacks TIFF tag ${tag}`)
    return found
  }
  for (const tag of [33550, 33922, 42113]) {
    const found = tags.get(tag)
    const length = found ? (TYPE_SIZE[found.type] ?? 1) * found.count : 0
    if (found && found.at + length > bytes.byteLength) {
      if (length > 4096) throw new Error(`TIFF tag ${tag} is implausibly large`)
      const more = await readRange(found.at, length)
      extra.set(tag, new DataView(more.buffer, more.byteOffset, more.byteLength))
    }
  }
  const one = (tag: number, index = 0) => {
    const { at, type } = field(tag)
    const own = extra.get(tag)
    if (own) return readNumber(own, index * TYPE_SIZE[type], type)
    const where = at + index * TYPE_SIZE[type]
    if (where + TYPE_SIZE[type] > bytes.byteLength) throw new Error(`TIFF tag ${tag} lies past the header read`)
    return readNumber(view, where, type)
  }

  const code = one(259)
  const compression = code === 8 || code === 32946 ? 'deflate' : code === 5 ? 'lzw' : null
  if (!compression) throw new Error(`The map uses compression ${code}, which this reader does not unpack`)
  if (tags.has(317) && one(317) !== 1) throw new Error('The map uses a predictor')
  if (one(258) !== 8 || (tags.has(277) && one(277) !== 1)) throw new Error('The map is not one 8-bit band')

  const width = one(256)
  const height = one(257)
  const tiled = tags.has(322)
  const [offsetsTag, countsTag] = tiled ? [324, 325] : [273, 279]
  const blockWidth = tiled ? one(322) : width
  const blockHeight = tiled ? one(323) : tags.has(278) ? Math.min(one(278), height) : height

  let nodata: number | null = null
  const nodataField = tags.get(42113)
  if (nodataField) {
    const own = extra.get(42113)
    const raw = own
      ? new Uint8Array(own.buffer, own.byteOffset, own.byteLength)
      : bytes.subarray(nodataField.at, nodataField.at + nodataField.count)
    const text = new TextDecoder().decode(raw).replace(/\0/g, '').trim()
    nodata = text === '' ? null : Number(text)
  }

  const scaleX = one(33550, 0)
  const scaleY = one(33550, 1)
  /* The loops divide by these, so a zero or a NaN from a damaged file would never end (review P3S-L3). */
  for (const [name, value] of Object.entries({ width, height, blockWidth, blockHeight, scaleX, scaleY })) {
    if (!(Number.isFinite(value) && value > 0)) throw new Error(`The map's ${name} is ${value}, not a positive number`)
  }

  return {
    width,
    height,
    blockWidth,
    blockHeight,
    blocksAcross: Math.ceil(width / blockWidth),
    offsetsAt: field(offsetsTag).at,
    offsetSize: TYPE_SIZE[field(offsetsTag).type],
    countsAt: field(countsTag).at,
    countSize: TYPE_SIZE[field(countsTag).type],
    compression,
    scaleX,
    scaleY,
    originX: one(33922, 3),
    originY: one(33922, 4),
    nodata,
  }
}

/** How long a shared header read may take. The readers give that read this limit of its own and
 * never a caller's: one caller's time limit must not end a read others wait on, and no caller
 * may wait on a read with no limit at all (review PR34-SEC-1, PR34-SEC-2). */
export const HEADER_TIMEOUT_MS = 30_000

const known = new Map<string, Promise<Layout>>()

/** A live file's layout, read once per server instance and forgotten if the read fails, so the
 * next lookup tries again. The GFC2020 and Hansen readers share it (wrap-up, P3R-1, P3R-6). */
export function layoutOnce(key: string, readRange: ReadRange): Promise<Layout> {
  let layout = known.get(key)
  if (!layout) {
    layout = readLayout(readRange).catch((error) => {
      known.delete(key)
      throw error
    })
    known.set(key, layout)
  }
  return layout
}

/** TIFF's LZW, stopping with an error rather than unpacking past `maxOutput` bytes. */
export function decodeLzw(input: Uint8Array, maxOutput: number): Uint8Array {
  const out = new Uint8Array(maxOutput)
  const prefix = new Uint16Array(4096)
  const suffix = new Uint8Array(4096)
  const head = new Uint8Array(4096)
  const size = new Uint16Array(4096)
  for (let i = 0; i < 256; i++) {
    suffix[i] = i
    head[i] = i
    size[i] = 1
  }
  let written = 0
  let next = 258
  let width = 9
  let previous = -1
  const emit = (code: number) => {
    const length = size[code]
    if (written + length > maxOutput) throw new Error('A map block unpacks to more than its pixels')
    for (let i = length - 1, c = code; i >= 0; i--, c = prefix[c]) out[written + i] = suffix[c]
    written += length
  }
  const add = (from: number, byte: number) => {
    if (next >= 4096) return
    prefix[next] = from
    suffix[next] = byte
    head[next] = head[from]
    size[next] = size[from] + 1
    next++
  }

  const bits = input.length * 8
  for (let at = 0; at + width <= bits; ) {
    let code = 0
    for (let i = 0; i < width; i++, at++) code = (code << 1) | ((input[at >> 3] >> (7 - (at & 7))) & 1)
    if (code === 257) break
    if (code === 256) {
      next = 258
      width = 9
      previous = -1
      continue
    }
    if (previous === -1) {
      if (code > 255) throw new Error('A map block starts with an LZW code it has not defined')
      emit(code)
    } else if (code < next) {
      emit(code)
      add(previous, head[code])
    } else if (code === next) {
      add(previous, head[previous])
      emit(code)
    } else {
      throw new Error('A map block holds an LZW code it has not defined yet')
    }
    previous = code
    if (next + 1 >= 1 << width && width < 12) width++
  }
  return out.subarray(0, written)
}

function littleEndian(bytes: Uint8Array, at: number, length: number): number {
  let value = 0
  for (let i = at + length - 1; i >= at; i--) value = value * 256 + bytes[i]
  return value
}

/* Runs `jobs` at most PARALLEL at a time, in order. */
async function limited<T>(jobs: (() => Promise<T>)[]): Promise<T[]> {
  const results: T[] = new Array(jobs.length)
  let next = 0
  const worker = async () => {
    while (next < jobs.length) {
      const i = next++
      results[i] = await jobs[i]()
    }
  }
  await Promise.all(Array.from({ length: Math.min(PARALLEL, jobs.length) }, worker))
  return results
}

/** Unpacked pixels for each block asked for; null for a block the file leaves out. */
export async function readBlocks(layout: Layout, readRange: ReadRange, blocks: number[]) {
  const ids = [...new Set(blocks)].sort((a, b) => a - b)
  const runs: number[][] = []
  for (const id of ids) {
    const run = runs.at(-1)
    if (run && id === run.at(-1)! + 1) run.push(id)
    else runs.push([id])
  }

  /* Refused before any table is read, so a lookup that is too big costs no fetch (review CR-5). */
  const pixels = layout.blockWidth * layout.blockHeight
  if (ids.length * pixels > MAX_UNPACKED) throw new Error(`A lookup would unpack ${ids.length} blocks of ${pixels} pixels`)

  /* Each run's slice of the offset table and of the size table, side by side. */
  const entries = new Map<number, { offset: number; count: number }>()
  await limited(
    runs.map((run) => async () => {
      const [offsets, counts] = await Promise.all([
        readRange(layout.offsetsAt + run[0] * layout.offsetSize, run.length * layout.offsetSize),
        readRange(layout.countsAt + run[0] * layout.countSize, run.length * layout.countSize),
      ])
      run.forEach((id, i) =>
        entries.set(id, {
          offset: littleEndian(offsets, i * layout.offsetSize, layout.offsetSize),
          count: littleEndian(counts, i * layout.countSize, layout.countSize),
        }),
      )
    }),
  )

  /* One block is never more than its pixels plus a little: DEFLATE adds a few bytes, LZW at
   * worst half again. Anything larger is refused before it is fetched. */
  const largest = layout.compression === 'deflate' ? pixels + 1024 : Math.ceil(pixels * 1.5) + 1024
  for (const { count } of entries.values()) {
    if (count > largest) throw new Error(`A map block claims ${count} bytes`)
  }

  /* Blocks stored back to back are fetched as one span. */
  const present = ids.filter((id) => entries.get(id)!.count > 0)
  const spans: number[][] = []
  for (const id of present) {
    const span = spans.at(-1)
    const last = span && entries.get(span.at(-1)!)!
    if (span && last && last.offset + last.count === entries.get(id)!.offset) span.push(id)
    else spans.push([id])
  }
  const unpacked = new Map<number, Uint8Array | null>(ids.map((id) => [id, null]))
  await limited(
    spans.map((span) => async () => {
      const start = entries.get(span[0])!.offset
      const end = entries.get(span.at(-1)!)!
      const bytes = await readRange(start, end.offset + end.count - start)
      for (const id of span) {
        const { offset, count } = entries.get(id)!
        const packed = bytes.subarray(offset - start, offset - start + count)
        unpacked.set(
          id,
          layout.compression === 'deflate'
            ? new Uint8Array(inflateSync(packed, { maxOutputLength: pixels }))
            : decodeLzw(packed, pixels),
        )
      }
    }),
  )
  return unpacked
}

/** The pixel holding one coordinate, or null off the map. */
export function pixelAt(layout: Layout, latitude: number, longitude: number) {
  const column = Math.floor((longitude - layout.originX) / layout.scaleX)
  const row = Math.floor((layout.originY - latitude) / layout.scaleY)
  if (column < 0 || row < 0 || column >= layout.width || row >= layout.height) return null
  return { row, column }
}

export const blockOf = (layout: Layout, row: number, column: number) =>
  Math.floor(row / layout.blockHeight) * layout.blocksAcross + Math.floor(column / layout.blockWidth)

/** The value one pixel holds in an unpacked block; a missing block holds the no-data value, or 0
 * when there is none, as GDAL reads it. */
export function valueIn(layout: Layout, block: Uint8Array | null, row: number, column: number) {
  if (!block) return layout.nodata ?? 0
  return block[(row % layout.blockHeight) * layout.blockWidth + (column % layout.blockWidth)]
}

/* One row of pixels inside an outline: columns from `from` to `to`, inclusive. */
type Span = { row: number; from: number; to: number; weight: number }

/** The pixel spans inside an outline, on this map's grid, whether or not the map covers them. */
export function insidePixels(layout: Layout, polygons: Polygon[]): Span[] {
  const rings = polygons.flat()
  const lats = rings.flat().map(([, lat]) => lat)
  const top = Math.floor((layout.originY - Math.max(...lats)) / layout.scaleY)
  const bottom = Math.floor((layout.originY - Math.min(...lats)) / layout.scaleY)
  const spans: Span[] = []
  for (let row = top; row <= bottom; row++) {
    const y = layout.originY - (row + 0.5) * layout.scaleY
    const crossings: number[] = []
    for (const ring of rings) {
      for (let i = 0; i < ring.length - 1; i++) {
        const [x1, y1] = ring[i]
        const [x2, y2] = ring[i + 1]
        if ((y1 <= y && y < y2) || (y2 <= y && y < y1)) crossings.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1))
      }
    }
    crossings.sort((a, b) => a - b)
    const weight = Math.cos((y * Math.PI) / 180)
    for (let i = 0; i + 1 < crossings.length; i += 2) {
      const from = Math.ceil((crossings[i] - layout.originX) / layout.scaleX - 0.5)
      const to = Math.floor((crossings[i + 1] - layout.originX) / layout.scaleX - 0.5)
      if (from <= to) spans.push({ row, from, to, weight })
    }
  }
  if (spans.length === 0) {
    /* ponytail: an outline smaller than one pixel takes the pixel under its first corner. */
    const [lon, lat] = rings[0][0]
    const row = Math.floor((layout.originY - lat) / layout.scaleY)
    const column = Math.floor((lon - layout.originX) / layout.scaleX)
    spans.push({ row, from: column, to: column, weight: Math.cos((lat * Math.PI) / 180) })
  }
  return spans
}

/**
 * How much of an outline each value covers, as area weights, plus the outline's whole weight.
 * Pixels off this file's edge are in `total` but in no count.
 */
export async function tally(layout: Layout, readRange: ReadRange, polygons: Polygon[]) {
  const spans = insidePixels(layout, polygons)
  const onMap = spans
    .filter(({ row }) => row >= 0 && row < layout.height)
    .map((s) => ({ ...s, from: Math.max(s.from, 0), to: Math.min(s.to, layout.width - 1) }))
    .filter(({ from, to }) => from <= to)

  const wanted: number[] = []
  for (const { row, from, to } of onMap) {
    const blockRow = Math.floor(row / layout.blockHeight) * layout.blocksAcross
    for (let b = Math.floor(from / layout.blockWidth); b <= Math.floor(to / layout.blockWidth); b++) wanted.push(blockRow + b)
  }
  const blocks = await readBlocks(layout, readRange, wanted)

  const counts = new Map<number, number>()
  for (const { row, from, to, weight } of onMap) {
    for (let column = from; column <= to; column++) {
      const value = valueIn(layout, blocks.get(blockOf(layout, row, column)) ?? null, row, column)
      counts.set(value, (counts.get(value) ?? 0) + weight)
    }
  }
  const total = spans.reduce((sum, { from, to, weight }) => sum + (to - from + 1) * weight, 0)
  return { total, counts }
}
