/**
 * PURPOSE
 *
 *   The forest-map checks ask about the same spots offline and live, so their answers can be
 *   compared. This file holds those spots and what the map should say about each.
 *
 * SUMMARY
 *
 *   - A deep-Amazon spot reads forest, a Sahara spot not forest, a spot north of 80° N Not available.
 *   - FIXTURE is where the live script saves the bytes the offline check replays.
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

export const FIXTURE = path.join(import.meta.dirname, 'fixtures', 'gfc2020-ranges.json')

export const SPOTS = [
  { name: 'deep Amazon', latitude: -4.5, longitude: -64.0, expect: 'forest' },
  { name: 'Sahara', latitude: 24.0, longitude: 10.0, expect: 'not forest' },
  { name: 'north of the map', latitude: 85.0, longitude: 10.0, expect: 'Not available' },
]
