/**
 * PURPOSE
 *
 *   The outline check must run without the internet, yet on the real map's bytes. This names
 *   three test outlines and, when asked, reads them from JRC's live file and saves every byte
 *   range the reader asked for, so the check can replay them later.
 *
 * SUMMARY
 *
 *   - OUTLINES: one inside a single tile, one across a tile edge, one half past the map's southern
 *     edge at 60° S.
 *   - replay: serves the saved ranges, plan 2's spot ranges included; an unsaved range throws.
 *   - Run live: `node --conditions=react-server --import ./scripts/bundler-resolve.mjs
 *     scripts/gfc2020-outlines.mjs`, adding `--record` to save the ranges again.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Tile edges, from the live header on 2026-11-13: tiles are 1024 pixels of 1/12,000 of a degree,
 *   from -180° and 80°, so one edge runs along longitude -64.032.
 *
 * → ./gfc2020.test.mjs
 * → ./gfc2020-spots.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { replay as replaySpots } from './gfc2020-spots.mjs'

export const FIXTURE = path.join(import.meta.dirname, 'fixtures', 'gfc2020-outline-ranges.json')

const square = (west, north, east, south) => ({
  name: null,
  hectares: 0,
  polygons: [[[[west, north], [east, north], [east, south], [west, south], [west, north]]]],
})

export const OUTLINES = [
  { name: 'inside one tile, in the Amazon', outline: square(-64.0, -4.5, -63.99, -4.51) },
  { name: 'across a tile edge', outline: square(-64.04, -4.5, -64.024, -4.51) },
  { name: 'half past the map, at 60° S', outline: square(-64.0, -59.995, -63.99, -60.005) },
]

export async function replay(start, length) {
  replay.recorded ??= JSON.parse(readFileSync(FIXTURE, 'utf8'))
  const saved = replay.recorded[`${start}:${length}`]
  return saved ? new Uint8Array(Buffer.from(saved, 'base64')) : replaySpots(start, length)
}

if (import.meta.main) {
  const { readGfc2020Outline, liveReadRange } = await import('../src/lib/sources/gfc2020.ts')
  const recorded = {}
  const readRange = async (start, length) => {
    const bytes = await liveReadRange(start, length)
    recorded[`${start}:${length}`] = Buffer.from(bytes).toString('base64')
    return bytes
  }
  for (const { name, outline } of OUTLINES) {
    const began = performance.now()
    const { value } = await readGfc2020Outline(outline, readRange)
    console.log(`${name}: ${JSON.stringify(value)} (${Math.round(performance.now() - began)} ms)`)
  }
  if (process.argv.includes('--record')) {
    writeFileSync(FIXTURE, JSON.stringify(recorded))
    console.log(`saved ${Object.keys(recorded).length} ranges to ${FIXTURE}`)
  }
}
