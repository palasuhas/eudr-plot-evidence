/**
 * PURPOSE
 *
 *   One lookup, from the request a browser sends to the answer it gets back. For a plot, drawn,
 *   uploaded or a circle around a point, it asks every map reader and returns one result, each line
 *   naming its map and labelled evidence for this plot. A single spot still gets plan 2's answer.
 *   A bad place gets a plain sentence, and a map that cannot be reached shows Not available while
 *   the others still show.
 *
 * SUMMARY
 *
 *   - Goes through the one geometry door, then the map readers, side by side.
 *   - A file with several plots comes back as the list to pick from; one plot per lookup.
 *   - A spot (a point with no radius) answers as before, and its request may be at most 1 KB.
 *   - Returns a status and a body, so the route only has to send them.
 *   - Stamps each answer with the server's own time, so an evidence sheet's date does not depend
 *     on the clock of the person's computer (review RV4-10).
 *   - Stores nothing and caches nothing about the place; saving a plot is ./plots.ts's job.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   lookup
 *     Here and not in the route file, so scripts/lookup.test.mjs can pass recorded map bytes as
 *     `readRange` (GFC2020) and `readFile` (Hansen) and run offline. A reader's failure text goes
 *     to the server log, never to the browser.
 *   The 1 KB spot limit
 *     A plot's file may be up to 4 MB, so the body is read up to that, then a spot request over
 *     1 KB is refused as plan 2 refused it. The rate limit on this path covers both.
 *   JRC TMF
 *     Not asked yet: its download cannot be read in pieces, and the owner chooses how it is read
 *     (plan 3, Q4).
 *
 * → ../app/api/lookup/route.ts
 * → ../../scripts/lookup.test.mjs
 */
import 'server-only'
import { readBody, parsePoint, parsePlace, tooLarge, POINT_BODY_BYTES, type Point, type Polygon } from './geometry'
import {
  readGfc2020,
  readGfc2020Outline,
  gfcReader,
  GFC2020_SOURCE,
  type ReadRange,
  type Gfc2020Value,
  type Gfc2020Source,
  type Gfc2020Shares,
} from './sources/gfc2020'
import { readHansenOutline, hansenReader, HANSEN_SOURCE, type ReadFile, type HansenLoss } from './sources/hansen'
import { EVIDENCE_LABEL, NOT_AVAILABLE, mapUnreachable } from './wording'

/* One message for every map failure on a spot, a broken file included: the real cause goes to the
 * server log, and a person can only try again either way (owner, 2026-11-13, finding D4). */
export const MAP_UNREACHABLE = mapUnreachable("JRC's forest map")

/* What the browser receives for a good spot lookup. SpotResult.tsx imports it as a type only. */
export type LookupAnswer = { point: Point; value: Gfc2020Value; source: Gfc2020Source; at: string }

/* One line of a plot's result: one map, its answer or Not available, and its label. */
type Line<Value, Source> = {
  label: typeof EVIDENCE_LABEL
  value: Value | typeof NOT_AVAILABLE
  /* True when the map could not be reached, so the page can say so rather than "no value". */
  unreachable: boolean
  source: Source
}
export type PlotAnswer = {
  /* When the server read the maps, as an ISO date and time. */
  at: string
  /* The outline comes back so the evidence sheet can draw it without asking again (plan 4, task 14). */
  plot: { name: string | null; hectares: number; polygons: Polygon[] }
  gfc2020: Line<Gfc2020Shares, Gfc2020Source>
  hansen: Line<HansenLoss, typeof HANSEN_SOURCE>
}
export type PlotChoices = {
  choices: { name: string | null; hectares?: number; polygons?: Polygon[]; error?: string }[]
}

/* A reader's answer as a line; its failure as Not available, logged on the server only. */
async function line<Value, Source>(
  name: string,
  source: Source,
  read: () => Promise<{ value: Value | typeof NOT_AVAILABLE }>,
): Promise<Line<Value, Source>> {
  try {
    const { value } = await read()
    return { label: EVIDENCE_LABEL, value, unreachable: false, source }
  } catch (error) {
    // The kind of failure only: a message can hold a map address near a supplier's place (PR29-C10).
    console.error(`${name} read failed`, (error as Error)?.name)
    return { label: EVIDENCE_LABEL, value: NOT_AVAILABLE, unreachable: true, source }
  }
}

/* A spot is a point with no radius and no file. */
const isSpot = (body: unknown) =>
  !!body && typeof body === 'object' && !Array.isArray(body) && !('geojson' in body) && !('radiusMetres' in body)

export async function lookup(request: Request, readRange?: ReadRange, readFile?: ReadFile) {
  const read = await readBody(request)
  if ('error' in read) return { status: read.status, body: { error: read.error } }
  return lookupBody(read.body, read.bytes, readRange, readFile)
}

/* The lookup of a body already read, so saving a plot (plots.ts) runs the very same lookup. */
export async function lookupBody(body: unknown, bytes: number, readRange?: ReadRange, readFile?: ReadFile) {
  const deadline = AbortSignal.timeout(25_000)
  readRange ??= gfcReader(deadline)
  readFile ??= hansenReader(deadline)
  if (isSpot(body) || !body || typeof body !== 'object') {
    if (bytes > POINT_BODY_BYTES) return { status: 413, body: { error: tooLarge(POINT_BODY_BYTES) } }
    const parsed = parsePoint(body)
    if ('error' in parsed) return { status: 400, body: { error: parsed.error } }
    const { latitude, longitude } = parsed.point
    try {
      const { value, source } = await readGfc2020(latitude, longitude, readRange)
      const answer: LookupAnswer = { point: parsed.point, value, source, at: new Date().toISOString() }
      return { status: 200, body: answer }
    } catch (error) {
      console.error('forest map read failed', (error as Error)?.name)
      return { status: 502, body: { error: MAP_UNREACHABLE } }
    }
  }

  const place = parsePlace(body)
  if ('error' in place) return { status: 400, body: { error: place.error } }
  if ('choices' in place) {
    const choices: PlotChoices = {
      choices: place.choices.map((c) =>
        'outline' in c ? { name: c.name, hectares: c.outline.hectares, polygons: c.outline.polygons } : c,
      ),
    }
    return { status: 200, body: choices }
  }

  const { outline } = place
  const [gfc2020, hansen] = await Promise.all([
    line('GFC2020', GFC2020_SOURCE, () => readGfc2020Outline(outline, readRange)),
    line('Hansen', HANSEN_SOURCE, () => readHansenOutline(outline, readFile)),
  ])
  const answer: PlotAnswer = {
    at: new Date().toISOString(),
    plot: { name: outline.name, hectares: outline.hectares, polygons: outline.polygons },
    gfc2020,
    hansen,
  }
  return { status: 200, body: answer }
}
