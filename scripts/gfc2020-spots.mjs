/**
 * PURPOSE
 *
 *   The forest-map checks ask about the same spots offline and live, so their answers can be
 *   compared. This file holds those spots and what the map should say about each.
 *
 * SUMMARY
 *
 *   - A deep-Amazon spot reads forest, a Sahara spot not forest, a spot north of 80° N Not available.
 *   - FIXTURE is where the live script saves the bytes the offline checks replay, and `replay`
 *     serves them.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Not a test itself: `npm test` runs only *.test.mjs. Imported by gfc2020.test.mjs and
 *   gfc2020-live.mjs.
 *
 * → ./gfc2020.test.mjs
 * → ./gfc2020-live.mjs
 */
import path from 'node:path'
import { readFileSync } from 'node:fs'

export const FIXTURE = path.join(import.meta.dirname, 'fixtures', 'gfc2020-ranges.json')

/** Serves the byte ranges the live script recorded. An unrecorded range throws, which is how a
 *  reader that asks for more than it should shows up in a check. */
export async function replay(start, length) {
  replay.recorded ??= JSON.parse(readFileSync(FIXTURE, 'utf8'))
  const saved = replay.recorded[`${start}:${length}`]
  if (!saved) throw new Error(`the reader asked for an unrecorded range ${start}:${length}`)
  return new Uint8Array(Buffer.from(saved, 'base64'))
}

export const SPOTS = [
  { name: 'deep Amazon', latitude: -4.5, longitude: -64.0, expect: 'forest' },
  { name: 'Sahara', latitude: 24.0, longitude: 10.0, expect: 'not forest' },
  { name: 'north of the map', latitude: 85.0, longitude: 10.0, expect: 'Not available' },
]
