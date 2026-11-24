/**
 * PURPOSE
 *
 *   Answers, for one plot: how much tree cover does the Hansen global loss map show lost inside
 *   it, in each year since 2021? The map is a set of 10° files on Google's storage, so this reads
 *   only the rows of pixels under the plot, and names the map beside the answer.
 *
 * SUMMARY
 *
 *   - Returns hectares of tree cover loss per year from 2021, with the map's name, version, years
 *     and link, and the share of the plot the map does not cover.
 *   - "Not available" when the map covers none of the plot.
 *   - Tree cover loss is not deforestation: the map counts any tree cover removed or dead, by
 *     felling, fire or storm, in plantations too. The wording says so.
 *   - Nothing about a plot is kept; only each file's layout, which holds no location.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The files
 *     storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/
 *     Hansen_GFC-2025-v1.13_lossyear_<00N>_<070W>.tif, named by each file's top-left corner.
 *     Classic GeoTIFF, 40,000 one-pixel-row strips of 0.00025°, LZW (task 1). Read by geotiff.ts.
 *   What a value means
 *     0 no loss; 1 to 25 loss mainly in 2001 to 2025. The provider's page says "1-20" beside
 *     "2001-2025"; value 25 is in the file, so the years decide (task 1).
 *   Several files
 *     An outline across a 10° line touches two or four files. They share one global grid, so each
 *     pixel is counted in exactly one file, and the plot's whole area comes from the grid.
 *   Hectares
 *     A year's share of the outline's pixels, times the outline's area from the geometry door, so
 *     the two always agree.
 *   A missing file
 *     Answers 404, for example over open sea: that part of the plot is not covered.
 *
 * → ./geotiff.ts
 * → ../../../scripts/hansen.test.mjs
 */
import 'server-only'
import { fetchBytes, waitForSignal } from './bounded-fetch'
import { NOT_AVAILABLE } from '../wording'
import type { Outline } from '../geometry'
import { readLayout, layoutOnce, HEADER_TIMEOUT_MS, tally, type Layout, type ReadRange } from './geotiff'

const BASE = 'https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/Hansen_GFC-2025-v1.13_lossyear_'
const FIRST_YEAR = 2021
const LAST_YEAR = 2025

export const HANSEN_SOURCE = {
  name: 'Hansen/UMD/Google/USGS/NASA Global Forest Change, tree cover loss year',
  version: 'GFC-2025-v1.13',
  date: '2001–2025',
  link: 'https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/download.html',
} as const

export type HansenLoss = { years: { year: number; hectares: number }[]; notCovered: number }

/* Reads a range of one named file; null when the file does not exist. */
export type ReadFile = (file: string) => ReadRange | null

/** A file's name from its top-left corner, as the provider names them: 10S_070W, 00N_000E. */
export function fileName(top: number, left: number) {
  const lat = `${String(Math.abs(top)).padStart(2, '0')}${top >= 0 ? 'N' : 'S'}`
  const lon = `${String(Math.abs(left)).padStart(3, '0')}${left >= 0 ? 'E' : 'W'}`
  return `${lat}_${lon}`
}

/** Every file an outline's box touches. */
export function filesFor(outline: Outline) {
  const corners = outline.polygons.flat(2)
  const lats = corners.map(([, lat]) => lat)
  const lons = corners.map(([lon]) => lon)
  /* A file covers from its top down 10°, and from its left edge east 10°. */
  const files: string[] = []
  for (let top = Math.ceil(Math.max(...lats) / 10) * 10; top >= Math.ceil(Math.min(...lats) / 10) * 10; top -= 10) {
    for (let left = Math.floor(Math.min(...lons) / 10) * 10; left <= Math.floor(Math.max(...lons) / 10) * 10; left += 10) {
      files.push(fileName(top + 0, left + 0)) // + 0 turns -0 into 0
    }
  }
  return files
}

class Missing extends Error {}

/* Every reader of the live files, whatever deadline it carries, so they all share one layout per
   file. Before task 10 a shipment lookup, which carries a deadline, read each header again
   (review PR29-C7). */
const liveReaders = new WeakMap<ReadFile, AbortSignal | undefined>()
export const hansenReader = (signal?: AbortSignal): ReadFile => {
  const readFile: ReadFile = (file) => async (start, length) => {
    const {response,bytes} = await fetchBytes(`${BASE}${file}.tif`, { signal, headers: { Range: `bytes=${start}-${start + length - 1}` } },length)
    if (response.status === 404) throw new Missing(file)
    if (response.status !== 206) throw new Error(`Google's storage answered ${response.status} to a range request`)
    if (bytes.length !== length) throw new Error('Map range length mismatch')
    return new Uint8Array(bytes)
  }
  liveReaders.set(readFile,signal)
  return readFile
}

export const liveReadFile = hansenReader()

/* Each live file's layout is read once per server instance, kept by the file's address; a file
   that does not exist is null. The shared read has a time limit of its own, not the caller's,
   so one lookup running out of time cannot fail the others waiting on it. */
const headerRead = (file: string): ReadRange => (start, length) =>
  hansenReader(AbortSignal.timeout(HEADER_TIMEOUT_MS))(file)!(start, length)
const layoutFor = (file: string, readRange: ReadRange, live: boolean): Promise<Layout | null> =>
  (live ? layoutOnce(BASE + file, headerRead(file)) : readLayout(readRange)).catch((error) => {
    if (error instanceof Missing) return null
    throw error
  })

export async function readHansenOutline(
  outline: Outline,
  readFile: ReadFile = liveReadFile,
): Promise<{ value: HansenLoss | typeof NOT_AVAILABLE; source: typeof HANSEN_SOURCE }> {
  const live = liveReaders.has(readFile)
  const counts = new Map<number, number>()
  let total = 0
  let covered = 0
  for (const file of filesFor(outline)) {
    const readRange = readFile(file)
    const layout = readRange && (await waitForSignal(layoutFor(file, readRange, live),liveReaders.get(readFile)))
    if (!readRange || !layout) continue
    const part = await tally(layout, readRange, outline.polygons)
    total = part.total // the same in every file: they share one grid
    for (const [value, weight] of part.counts) {
      if (value === layout.nodata) continue
      counts.set(value, (counts.get(value) ?? 0) + weight)
      covered += weight
    }
  }
  if (covered === 0 || total === 0) return { value: NOT_AVAILABLE, source: HANSEN_SOURCE }

  const years = []
  for (let year = FIRST_YEAR; year <= LAST_YEAR; year++) {
    const share = (counts.get(year - 2000) ?? 0) / total
    years.push({ year, hectares: Math.round(share * outline.hectares * 100) / 100 })
  }
  const notCovered = Math.round(Math.max(0, 1 - covered / total) * 10_000) / 10_000
  return { value: { years, notCovered }, source: HANSEN_SOURCE }
}
