/**
 * PURPOSE
 *
 *   One lookup, from the request a browser sends to the answer it gets back: the checked
 *   coordinate, what JRC's 2020 forest map shows there, and the map named. A bad coordinate gets
 *   a plain sentence instead, and an unreachable map a different one.
 *
 * SUMMARY
 *
 *   - Goes through the one geometry door, then the forest map reader.
 *   - Returns a status and a body, so the route only has to send them.
 *   - Stores nothing and caches nothing about the spot.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   lookup
 *     Here and not in the route file, so scripts/lookup.test.mjs can pass recorded map bytes as
 *     `readRange` and run offline. The map's failure text goes to the server log, never to the
 *     browser.
 *
 * → ../app/api/lookup/route.ts
 * → ../../scripts/lookup.test.mjs
 */
import { readBody, parsePoint } from './geometry'
import { readGfc2020, liveReadRange, type ReadRange } from './sources/gfc2020'

export const MAP_UNREACHABLE = "JRC's forest map could not be reached just now. Please try again in a moment."

export async function lookup(request: Request, readRange: ReadRange = liveReadRange) {
  const read = await readBody(request)
  if ('error' in read) return { status: 400, body: { error: read.error } }
  const parsed = parsePoint(read.body)
  if ('error' in parsed) return { status: 400, body: { error: parsed.error } }

  const { latitude, longitude } = parsed.point
  try {
    const { value, source } = await readGfc2020(latitude, longitude, readRange)
    return { status: 200, body: { point: parsed.point, value, source } }
  } catch (error) {
    console.error('forest map read failed', error)
    return { status: 502, body: { error: MAP_UNREACHABLE } }
  }
}
