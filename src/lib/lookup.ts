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
 *   - A request bigger than a point needs (1 KB) is refused as too large.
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
import 'server-only'
import { readBody, parsePoint, POINT_BODY_BYTES, type Point } from './geometry'
import {
  readGfc2020,
  liveReadRange,
  type ReadRange,
  type Gfc2020Value,
  type Gfc2020Source,
} from './sources/gfc2020'

/* One message for every map failure, a broken file included: the real cause goes to the server
 * log, and a person can only try again either way (owner, 2026-11-13, finding D4). */
export const MAP_UNREACHABLE = "JRC's forest map could not be reached just now. Please try again in a moment."

/* What the browser receives for a good lookup. PointLookup.tsx imports it as a type only. */
export type LookupAnswer = { point: Point; value: Gfc2020Value; source: Gfc2020Source }

export async function lookup(request: Request, readRange: ReadRange = liveReadRange) {
  const read = await readBody(request, POINT_BODY_BYTES)
  if ('error' in read) return { status: read.status, body: { error: read.error } }
  const parsed = parsePoint(read.body)
  if ('error' in parsed) return { status: 400, body: { error: parsed.error } }

  const { latitude, longitude } = parsed.point
  try {
    const { value, source } = await readGfc2020(latitude, longitude, readRange)
    const answer: LookupAnswer = { point: parsed.point, value, source }
    return { status: 200, body: answer }
  } catch (error) {
    console.error('forest map read failed', error)
    return { status: 502, body: { error: MAP_UNREACHABLE } }
  }
}
