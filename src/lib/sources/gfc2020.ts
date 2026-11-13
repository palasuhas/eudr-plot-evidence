/**
 * PURPOSE
 *
 *   Answers one question for one spot on Earth: did the EU's own forest map, JRC's Global Forest
 *   Cover 2020, show forest there? The map is a single 38 GB file on JRC's server, so this reads
 *   only the few kilobytes that hold the spot, and names the source beside the answer.
 *
 * SUMMARY
 *
 *   - Returns "forest", "not forest" or "Not available", with the map's name, version, year and link.
 *   - "Not available" means the map has no value there: outside its coverage (north of 80° N or
 *     south of 60° S), or a value the map's legend does not define.
 *   - The sea reads "not forest", because the map stores it as 0, like bare land (owner, 2026-11-13).
 *   - Only the file's own layout is kept in memory. Nothing about a looked-up spot is kept.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The file
 *     https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/FOREST/GFC2020/LATEST/single-cog/JRC_GFC2020_V4_COG.tif
 *     A BigTIFF cloud-optimised GeoTIFF: one 8-bit band, 1024-pixel tiles, DEFLATE with no
 *     predictor. Node's own zlib inflates it, so no `geotiff` package (plan 2, task 2).
 *   What 1 means
 *     JRC's own QGIS style for version 4 labels 0 "Non-forest" and 1 "Forest":
 *     https://ies-ows.jrc.ec.europa.eu/iforce/gfc2020/download.py?version=v4&type=symbology&output=qgis
 *     (linked from https://forobs.jrc.ec.europa.eu/GFC, read 2026-11-13). This settles atlas task t07
 *     and risk r05.
 *   Reads per lookup
 *     The header once per server instance (64 KB, cached as parsed numbers). Then one 8-byte entry
 *     from each of the tile offset and tile size tables, side by side, and the one tile. The tables
 *     themselves are about 110 MB, so they are never loaded whole. Each entry's size is read from
 *     the header, not assumed.
 *   The tile cap
 *     A tile larger than its pixels plus a little is refused, and inflating stops at the pixel
 *     count, so a damaged file cannot make one lookup download or unpack far more than one tile.
 *   readRange
 *     Injected so the offline check in scripts/gfc2020.test.mjs can serve bytes recorded from the
 *     real file. The live one insists on 206 Partial Content: a server that ignores Range would
 *     otherwise send all 38 GB.
 *
 * → ../../../scripts/gfc2020.test.mjs
 * → ../../../docs/plans/2-scaffold/scaffold-tasks.md
 * → ../../../docs/decisions/code.md#a-value-the-source-does-not-have-is-not-a-value
 */
import 'server-only'
import { inflateSync } from 'node:zlib'
import { NOT_AVAILABLE } from '../wording'

const GFC2020_URL =
  'https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/FOREST/GFC2020/LATEST/single-cog/JRC_GFC2020_V4_COG.tif'

export const GFC2020_SOURCE = {
  name: 'JRC Global Forest Cover 2020 (GFC2020)',
  version: '4',
  /* The map's own year, as JRC names it. */
  date: '2020',
  link: 'https://forobs.jrc.ec.europa.eu/GFC',
} as const

export type Gfc2020Value = 'forest' | 'not forest' | typeof NOT_AVAILABLE

export type Gfc2020Source = typeof GFC2020_SOURCE

export type ReadRange = (start: number, length: number) => Promise<Uint8Array>

const HEADER_BYTES = 65536

type Layout = {
  width: number
  height: number
  tileWidth: number
  tileHeight: number
  offsetsAt: number
  offsetSize: number
  countsAt: number
  countSize: number
  originX: number
  originY: number
  scaleX: number
  scaleY: number
  nodata: number | null
}

export const liveReadRange: ReadRange = async (start, length) => {
  const response = await fetch(GFC2020_URL, {
    headers: { Range: `bytes=${start}-${start + length - 1}` },
  })
  if (response.status !== 206) {
    throw new Error(`JRC's server answered ${response.status} to a range request`)
  }
  return new Uint8Array(await response.arrayBuffer())
}

/* Byte sizes of the TIFF field types this file uses. */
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

/* Parses the first image's directory. */
async function readLayout(readRange: ReadRange): Promise<Layout> {
  const bytes = await readRange(0, HEADER_BYTES)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  // ponytail: little-endian BigTIFF only, which is what JRC publishes; a different file fails loudly.
  if (view.getUint16(0, true) !== 0x4949 || view.getUint16(2, true) !== 43) {
    throw new Error('The forest map is not the little-endian BigTIFF this reader expects')
  }
  const ifd = Number(view.getBigUint64(8, true))
  const entries = Number(view.getBigUint64(ifd, true))
  const tags = new Map<number, { type: number; count: number; at: number }>()
  for (let i = 0; i < entries; i++) {
    const at = ifd + 8 + i * 20
    const type = view.getUint16(at + 2, true)
    const count = Number(view.getBigUint64(at + 4, true))
    const inline = (TYPE_SIZE[type] ?? 8) * count <= 8
    tags.set(view.getUint16(at, true), {
      type,
      count,
      at: inline ? at + 12 : Number(view.getBigUint64(at + 12, true)),
    })
  }
  const field = (tag: number) => {
    const found = tags.get(tag)
    if (!found) throw new Error(`The forest map's header lacks TIFF tag ${tag}`)
    return found
  }
  const one = (tag: number, index = 0) => {
    const { at: start, type } = field(tag)
    const at = start + index * TYPE_SIZE[type]
    if (at + TYPE_SIZE[type] > bytes.byteLength) {
      throw new Error(`TIFF tag ${tag} lies past the header read`)
    }
    return readNumber(view, at, type)
  }
  const compression = one(259)
  if (compression !== 8 && compression !== 32946) {
    throw new Error(`The forest map uses compression ${compression}, not DEFLATE`)
  }
  if (tags.has(317) && one(317) !== 1) throw new Error('The forest map uses a predictor')
  if (one(258) !== 8 || (tags.has(277) && one(277) !== 1)) {
    throw new Error('The forest map is not one 8-bit band')
  }
  const nodataField = tags.get(42113)
  const nodata = nodataField
    ? Number(
        new TextDecoder().decode(bytes.subarray(nodataField.at, nodataField.at + nodataField.count)).replace(/\0/g, ''),
      )
    : null
  return {
    width: one(256),
    height: one(257),
    tileWidth: one(322),
    tileHeight: one(323),
    offsetsAt: field(324).at,
    offsetSize: TYPE_SIZE[field(324).type],
    countsAt: field(325).at,
    countSize: TYPE_SIZE[field(325).type],
    scaleX: one(33550, 0),
    scaleY: one(33550, 1),
    originX: one(33922, 3),
    originY: one(33922, 4),
    nodata,
  }
}

function littleEndian(bytes: Uint8Array): number {
  let value = 0
  for (let i = bytes.length - 1; i >= 0; i--) value = value * 256 + bytes[i]
  return value
}

let liveLayout: Promise<Layout> | null = null

/**
 * The value the map holds at one coordinate. Callers pass a latitude and longitude already checked
 * as numbers in range; this only decides whether the map covers them.
 */
export async function readGfc2020(
  latitude: number,
  longitude: number,
  readRange: ReadRange = liveReadRange,
): Promise<{ value: Gfc2020Value; source: typeof GFC2020_SOURCE }> {
  const answer = (value: Gfc2020Value) => ({ value, source: GFC2020_SOURCE })
  let layoutPromise: Promise<Layout>
  if (readRange === liveReadRange) {
    liveLayout ??= readLayout(readRange).catch((error) => {
      liveLayout = null
      throw error
    })
    layoutPromise = liveLayout
  } else {
    layoutPromise = readLayout(readRange)
  }
  const layout = await layoutPromise

  const column = Math.floor((longitude - layout.originX) / layout.scaleX)
  const row = Math.floor((layout.originY - latitude) / layout.scaleY)
  if (column < 0 || row < 0 || column >= layout.width || row >= layout.height) {
    return answer(NOT_AVAILABLE)
  }

  const tilesAcross = Math.ceil(layout.width / layout.tileWidth)
  const tile =
    Math.floor(row / layout.tileHeight) * tilesAcross + Math.floor(column / layout.tileWidth)
  const [offsetBytes, countBytes] = await Promise.all([
    readRange(layout.offsetsAt + tile * layout.offsetSize, layout.offsetSize),
    readRange(layout.countsAt + tile * layout.countSize, layout.countSize),
  ])
  const offset = littleEndian(offsetBytes)
  const count = littleEndian(countBytes)

  let pixel: number
  if (count === 0) {
    /* A tile left out of the file holds the no-data value, or 0 when there is none, as GDAL reads it. */
    pixel = layout.nodata ?? 0
  } else {
    /* A damaged or replaced file could claim a huge tile; one tile is never more than its pixels
     * plus DEFLATE's few bytes of overhead, so anything larger is refused, before and after inflating. */
    const pixelCount = layout.tileWidth * layout.tileHeight
    if (count > pixelCount + 1024) throw new Error(`A forest map tile claims ${count} bytes`)
    const pixels = inflateSync(await readRange(offset, count), { maxOutputLength: pixelCount })
    pixel =
      pixels[(row % layout.tileHeight) * layout.tileWidth + (column % layout.tileWidth)]
  }

  if (pixel === layout.nodata) return answer(NOT_AVAILABLE)
  if (pixel === 1) return answer('forest')
  if (pixel === 0) return answer('not forest')
  return answer(NOT_AVAILABLE)
}
