/**
 * PURPOSE
 *
 *   One request for satellite pictures, from what the browser sends to what it gets back. The
 *   place goes through the same checks as every lookup, and only a single plot gets pictures.
 *
 * SUMMARY
 *
 *   - Takes a drawn or uploaded outline, or a point with a radius, through the one geometry door.
 *   - A file with several plots is refused: one plot per lookup.
 *   - Copernicus failing is not an error here: each picture comes back as "Not available" and the
 *     answer is still 200, so the rest of a result on the page stays.
 *   - Stores nothing and caches nothing about the place.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   pictures
 *     Here and not in the route file, so scripts/sentinel2.test.mjs can pass a recorded `fetch`
 *     and run offline. Same shape as lib/lookup.ts.
 *
 * → ../app/api/pictures/route.ts
 * → ./sources/sentinel2.ts
 * → ../../scripts/sentinel2.test.mjs
 */
import 'server-only'
import { readBody, parsePlace } from './geometry'
import { readSentinel2 } from './sources/sentinel2'
import { ONE_PLOT_PER_LOOKUP } from './wording'

export async function pictures(request: Request, fetcher: typeof fetch = fetch, now = new Date()) {
  const read = await readBody(request)
  if ('error' in read) return { status: read.status, body: { error: read.error } }
  const place = parsePlace(read.body)
  if ('error' in place) return { status: 400, body: { error: place.error } }
  if ('choices' in place) return { status: 400, body: { error: ONE_PLOT_PER_LOOKUP } }
  return { status: 200, body: await readSentinel2(place.outline.polygons, fetcher, now) }
}
