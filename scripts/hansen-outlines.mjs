/**
 * PURPOSE
 *
 *   The Hansen check must run without the internet, yet on the real map's bytes. This names the
 *   test outlines and, when asked, reads them from Google's live files and saves every byte range
 *   the reader asked for, so the check can replay them later.
 *
 * SUMMARY
 *
 *   - OUTLINES: a Rondônia plot that lost tree cover after 2020, a deep-Amazon plot that did not,
 *     one across the 10° line between two files, and one in the open Atlantic.
 *   - replay: serves the saved ranges per file; an unsaved range throws, and a file saved as
 *     missing answers as missing.
 *   - Run live: `node --conditions=react-server --import ./scripts/bundler-resolve.mjs
 *     scripts/hansen-outlines.mjs`, adding `--record` to save the ranges again.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   FIXTURE
 *     One JSON object: file name -> { "start:length": base64 bytes }, or null for a file Google
 *     does not have (open sea). The Atlantic outline exists to record that null.
 *   replay
 *     Throws on any range not recorded, so a reader change that asks for new bytes fails loudly
 *     instead of passing on stale data; re-record with `--record` when that change is meant.
 *   The live run
 *     Wraps liveReadFile, so it records exactly the requests the app would make. `Missing` is
 *     matched by constructor name because hansen.ts does not export the class.
 *
 * → ./hansen.test.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

export const FIXTURE = path.join(import.meta.dirname, 'fixtures', 'hansen-ranges.json')

const square = (west, north, east, south, hectares) => ({
  name: null,
  hectares,
  polygons: [[[[west, north], [east, north], [east, south], [west, south], [west, north]]]],
})

export const OUTLINES = [
  { name: 'Rondônia, lost tree cover after 2020', outline: square(-63.0, -9.9, -62.995, -9.905, 30.5) },
  { name: 'deep Amazon, no loss since 2020', outline: square(-64.0, -4.5, -63.995, -4.505, 30.9) },
  { name: 'across the 10° line', outline: square(-63.0, -9.998, -62.998, -10.002, 9.8) },
  { name: 'open Atlantic', outline: square(-30.0, 0.5, -29.995, 0.495, 31.0) },
]

export const replay = (file) => {
  replay.recorded ??= JSON.parse(readFileSync(FIXTURE, 'utf8'))
  const saved = replay.recorded[file]
  if (saved === undefined) throw new Error(`no ranges were saved for file ${file}`)
  if (saved === null) return null
  return async (start, length) => {
    const bytes = saved[`${start}:${length}`]
    if (!bytes) throw new Error(`the reader asked for an unrecorded range ${file} ${start}:${length}`)
    return new Uint8Array(Buffer.from(bytes, 'base64'))
  }
}

if (import.meta.main) {
  const { readHansenOutline, liveReadFile } = await import('../src/lib/sources/hansen.ts')
  const recorded = {}
  const readFile = (file) => async (start, length) => {
    try {
      const bytes = await liveReadFile(file)(start, length)
      recorded[file] ??= {}
      recorded[file][`${start}:${length}`] = Buffer.from(bytes).toString('base64')
      return bytes
    } catch (error) {
      if (error.constructor.name === 'Missing') recorded[file] = null
      throw error
    }
  }
  for (const { name, outline } of OUTLINES) {
    const began = performance.now()
    const { value } = await readHansenOutline(outline, readFile)
    console.log(`${name}: ${JSON.stringify(value)} (${Math.round(performance.now() - began)} ms)`)
  }
  if (process.argv.includes('--record')) {
    writeFileSync(FIXTURE, JSON.stringify(recorded))
    console.log(`saved ${Object.keys(recorded).length} files to ${FIXTURE}`)
  }
}
