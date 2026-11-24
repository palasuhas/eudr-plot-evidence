/**
 * PURPOSE
 *
 *   Answers one question for one spot on Earth: did the EU's own forest map, JRC's Global Forest
 *   Cover 2020, show forest there? The map is a single 38 GB file on JRC's server, so this reads
 *   only the few kilobytes that hold the spot, and names the source beside the answer.
 *
 * SUMMARY
 *
 *   - For a spot: "forest", "not forest" or "Not available", with the map's name, version, year and
 *     link. For an outline: the share of its area the map labels forest, the share it labels
 *     non-forest, and the share it does not cover, read from every tile the outline touches and
 *     no other.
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
 *     predictor. Reading it is geotiff.ts's job, shared with the Hansen reader (plan 3, task 3).
 *   What 1 means
 *     JRC's own QGIS style for version 4 labels 0 "Non-forest" and 1 "Forest":
 *     https://ies-ows.jrc.ec.europa.eu/iforce/gfc2020/download.py?version=v4&type=symbology&output=qgis
 *     (linked from https://forobs.jrc.ec.europa.eu/GFC, read 2026-11-13). This settles atlas task t07
 *     and risk r05.
 *   Reads per lookup
 *     The header once per server instance (64 KB, cached as parsed numbers). Then, for each run of
 *     neighbouring tiles under the outline, one slice of the tile offset table and one of the tile
 *     size table, and the tiles themselves. A spot reads one tile.
 *   Shares
 *     Each pixel whose centre is inside the outline counts, weighted by its latitude. A pixel off
 *     the map, or holding a value the legend does not define, is area the map does not cover.
 *   readRange
 *     Injected so the offline check in scripts/gfc2020.test.mjs can serve bytes recorded from the
 *     real file. The live one insists on 206 Partial Content: a server that ignores Range would
 *     otherwise send all 38 GB.
 *
 * → ./geotiff.ts
 * → ../../../scripts/gfc2020.test.mjs
 * → ../../../docs/plans/2-scaffold/scaffold-tasks.md
 * → ../../../docs/decisions/code.md#a-value-the-source-does-not-have-is-not-a-value
 */
import 'server-only'
import { fetchBytes, waitForSignal } from './bounded-fetch'
import { NOT_AVAILABLE } from '../wording'
import type { Outline } from '../geometry'
import { readLayout, layoutOnce, HEADER_TIMEOUT_MS, readBlocks, pixelAt, blockOf, valueIn, tally, type Layout, type ReadRange } from './geotiff'

export type { ReadRange } from './geotiff'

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

/* Shares of the outline's area, from 0 to 1, adding up to 1. */
export type Gfc2020Shares = { forest: number; notForest: number; notCovered: number }

/* Every reader of the live file, whatever deadline it carries, so they all share one layout.
   Before task 10 only the reader with no deadline did, and a shipment lookup, which carries
   one, read the header again every time (review PR29-C7). */
const live = new WeakMap<ReadRange, AbortSignal | undefined>()
export const gfcReader = (signal?: AbortSignal): ReadRange => {
  const read: ReadRange = async (start, length) => {
    const {response,bytes} = await fetchBytes(GFC2020_URL, {
      headers: { Range: `bytes=${start}-${start + length - 1}` },
      signal,
    },length)
    if (response.status !== 206) {
      throw new Error(`JRC's server answered ${response.status} to a range request`)
    }
    if (bytes.length !== length) throw new Error('Map range length mismatch')
    return new Uint8Array(bytes)
  }
  live.set(read,signal)
  return read
}

/* The live file's layout is read once per server instance, kept by the file's address; a
   recorded one every time. The shared read has a time limit of its own, not the caller's, so
   one lookup running out of time cannot fail the others waiting on it. A read that fails is
   forgotten, and the next lookup reads it again. */
export const liveReadRange = gfcReader()
const headerRead: ReadRange = (start, length) => gfcReader(AbortSignal.timeout(HEADER_TIMEOUT_MS))(start, length)
const layoutFor = (readRange: ReadRange): Promise<Layout> =>
  live.has(readRange) ? waitForSignal(layoutOnce(GFC2020_URL, headerRead),live.get(readRange)) : readLayout(readRange)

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
  const layout = await layoutFor(readRange)
  const pixel = pixelAt(layout, latitude, longitude)
  if (!pixel) return answer(NOT_AVAILABLE)
  const block = blockOf(layout, pixel.row, pixel.column)
  const blocks = await readBlocks(layout, readRange, [block])
  const value = valueIn(layout, blocks.get(block) ?? null, pixel.row, pixel.column)
  if (value === layout.nodata) return answer(NOT_AVAILABLE)
  if (value === 1) return answer('forest')
  if (value === 0) return answer('not forest')
  return answer(NOT_AVAILABLE)
}

/** What share of an outline the map labels forest and non-forest, and how much it does not cover. */
export async function readGfc2020Outline(
  outline: Outline,
  readRange: ReadRange = liveReadRange,
): Promise<{ value: Gfc2020Shares | typeof NOT_AVAILABLE; source: typeof GFC2020_SOURCE }> {
  const layout = await layoutFor(readRange)
  const { total, counts } = await tally(layout, readRange, outline.polygons)
  /* The no-data value is never forest or non-forest, even if it were 0 or 1. */
  /* Rounded to a hundredth of a percent, which also clears floating-point dust from the sums. */
  const round = (x: number) => Math.round(x * 10_000) / 10_000
  const share = (value: number) => (value === layout.nodata ? 0 : round((counts.get(value) ?? 0) / total))
  const forest = share(1)
  const notForest = share(0)
  if (forest + notForest === 0) return { value: NOT_AVAILABLE, source: GFC2020_SOURCE }
  return { value: { forest, notForest, notCovered: round(Math.max(0, 1 - forest - notForest)) }, source: GFC2020_SOURCE }
}
