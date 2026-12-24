/**
 * PURPOSE
 *
 *   The one door every location comes through on its way to the maps. Whatever a browser sends,
 *   only a body of sensible size holding a real coordinate gets past, and anything else is
 *   refused with a plain sentence saying what was wrong.
 *
 * SUMMARY
 *
 *   - A request body over its limit is refused in the app's own words, as too large: 4 MB at most,
 *     below Vercel's 4.5 MB, and far less where a request holds only a point.
 *   - A point needs a latitude from -90 to 90 and a longitude from -180 to 180, as numbers.
 *   - Takes `unknown` and trusts nothing the browser sends, following rekhas-kitchen's order.ts.
 *   - An outline, drawn or from a pasted or uploaded GeoJSON file, must close, have three corners
 *     or more, not cross itself and fit under an area cap. A point with a radius becomes a
 *     polygon here, so no map reader ever handles a circle.
 *   - A file with several plots comes back as a list to pick from, each plot with its outline or
 *     the sentence saying what is wrong with it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   readBody
 *     Refuses on the declared length first, then counts bytes as they arrive, so a body that lies
 *     about its length is still stopped at the cap without being held whole.
 *   parsePoint
 *     A number, or text that is only a plain decimal number. "12abc", "1e2", "Infinity" and an
 *     empty string are refused, where `Number()` alone would let some through.
 *   parsePlace
 *     The one entry: `{ latitude, longitude, radiusMetres }` or `{ geojson }`, the GeoJSON as an
 *     object or as text. Corners must be plain numbers here, longitude first, as GeoJSON has them.
 *   Area is the spherical-excess sum turf and d3 use, on a 6,378,137 m sphere. The self-crossing
 *   test is flat geometry on degrees, every edge against every other, so corners are capped.
 *   An outline across the 180th meridian is not handled; no growing region sits on it.
 *   The EU file rules' precision requirements arrive with the file check, read from TRACES.
 *
 * → ../../scripts/geometry.test.mjs
 * → ../../scripts/outline.test.mjs
 * → ../../docs/architecture.md
 * → ../../docs/decisions/code.md#untrusted-input-is-checked-by-the-parser-that-will-use-it
 */
export const MAX_BODY_BYTES = 4 * 1024 * 1024

/* A point's body is under 100 bytes; 1 KB leaves room for any spacing a client adds. */
export const POINT_BODY_BYTES = 1024

export type Point = { latitude: number; longitude: number }

export const tooLarge = (limit: number) =>
  `That is too much to send at once. The limit is ${limit >= 1048576 ? `${limit / 1048576} MB` : `${limit / 1024} KB`}.`
const NOT_JSON = 'The request could not be read. Please try again from the page.'

export async function readBody(
  request: Request,
  limit = MAX_BODY_BYTES,
): Promise<{ body: unknown; bytes: number } | { error: string; status: 400 | 413 }> {
  const declared = Number(request.headers.get('content-length'))
  if (declared > limit) return { error: tooLarge(limit), status: 413 }
  if (!request.body) return { error: NOT_JSON, status: 400 }

  const chunks: Uint8Array[] = []
  let size = 0
  const reader = request.body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      await reader.cancel()
      return { error: tooLarge(limit), status: 413 }
    }
    chunks.push(value)
  }
  try {
    return { body: JSON.parse(Buffer.concat(chunks).toString('utf8')), bytes: size }
  } catch {
    return { error: NOT_JSON, status: 400 }
  }
}

export const DECIMAL = /^\s*-?\d+(\.\d+)?\s*$/

function coordinate(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string' && DECIMAL.test(value)) return Number(value)
  return null
}

export function parsePoint(input: unknown): { point: Point } | { error: string } {
  const { latitude, longitude } = (input && typeof input === 'object' ? input : {}) as {
    latitude?: unknown
    longitude?: unknown
  }
  const lat = coordinate(latitude)
  const lon = coordinate(longitude)
  if (lat === null || lat < -90 || lat > 90) {
    return { error: 'Latitude must be a number from -90 to 90, such as -4.5.' }
  }
  if (lon === null || lon < -180 || lon > 180) {
    return { error: 'Longitude must be a number from -180 to 180, such as -64.0.' }
  }
  return { point: { latitude: lat, longitude: lon } }
}

/* ---------------------------------------------------------------------------------------------
 * Outlines, circles and files. Everything below turns a place into checked polygons, so the map
 * readers only ever see outlines (plan 3).
 * ------------------------------------------------------------------------------------------- */

/* GeoJSON order: longitude first. */
export type Position = [longitude: number, latitude: number]
/* Outer ring first, then any holes. Every ring is closed: its last corner repeats its first. */
export type Polygon = Position[][]
export type Outline = { name: string | null; polygons: Polygon[]; hectares: number }
export type Choice = { name: string | null } & ({ outline: Outline } | { error: string })
export type Place = { outline: Outline } | { choices: Choice[] } | { error: string }

/* The largest outline one lookup reads. Set from task 1's timing, which keeps a lookup under 10
 * seconds. A circle may be no larger than the same area. */
export const MAX_HECTARES = 10_000 // task 1: Hansen and GFC2020 took about 4 s cold at this size
/** Said by the map while a shape is drawn, and by the server when one is sent. */
export const isTooLarge = (area: number) => area > MAX_HECTARES
export const MAX_RADIUS_METRES = Math.floor(Math.sqrt((MAX_HECTARES * 10_000) / Math.PI))
/* Said by the server here and by the page before anything is sent (./read-place.ts). */
export const RADIUS_TOO_LARGE = `That circle is too large. The largest radius Deforest Lens can look up is ${MAX_RADIUS_METRES.toLocaleString('en')} metres.`

/* ponytail: the self-crossing check compares every edge with every other, so corners are capped;
 * a sweep-line check would lift the cap if detailed outlines need more. */
export const MAX_CORNERS = 5_000
/* A file may hold several plots, but all its corners together are capped before any is checked,
 * so a 4 MB file of many large rings cannot keep the server busy (wrap-up, P3-M1). */
export const MAX_FILE_CORNERS = 20_000
/* How far an outline may stretch, north to south and east to west. A 10,000 ha plot fits easily;
 * a hair-thin sliver across the globe, which the area cap alone lets through, does not (wrap-up,
 * P3-H2). In kilometres, not degrees, so a plot in the far north is not refused for its latitude.
 * It also keeps a plot within at most four Hansen files. */
export const MAX_SPAN_KM = 28

/* The circle's outline: 64 corners is within 0.2% of a true circle's area. */
const CIRCLE_CORNERS = 64
const EARTH_RADIUS_METRES = 6_378_137

const NOT_GEOJSON =
  'That file could not be read as GeoJSON. Please upload or paste a GeoJSON file with plot outlines.'
const NO_OUTLINES =
  'That file holds no plot outlines. A point can be looked up with a circle around it instead.'

const fail = (error: string) => ({ error })
const toRadians = (degrees: number) => (degrees * Math.PI) / 180
const count = (n: number) => Math.round(n).toLocaleString('en')

/* Area on the sphere of one ring, in square metres (the spherical-excess sum turf and d3 use). */
function ringSquareMetres(ring: Position[]): number {
  let sum = 0
  for (let i = 0; i < ring.length - 1; i++) {
    const [lon1, lat1] = ring[i]
    const [lon2, lat2] = ring[i + 1]
    sum += toRadians(lon2 - lon1) * (2 + Math.sin(toRadians(lat1)) + Math.sin(toRadians(lat2)))
  }
  return Math.abs((sum * EARTH_RADIUS_METRES * EARTH_RADIUS_METRES) / 2)
}

export function hectares(polygons: Polygon[]): number {
  let squareMetres = 0
  for (const [outer, ...holes] of polygons) {
    squareMetres += ringSquareMetres(outer) - holes.reduce((sum, hole) => sum + ringSquareMetres(hole), 0)
  }
  return squareMetres / 10_000
}

/* Whether segment ab and segment cd touch or cross. Flat geometry on degrees, which is exact
 * enough at plot scale. */
export function segmentsMeet(a: Position, b: Position, c: Position, d: Position): boolean {
  const turn = (p: Position, q: Position, r: Position) =>
    Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]))
  const within = (p: Position, q: Position, r: Position) =>
    Math.min(p[0], r[0]) <= q[0] && q[0] <= Math.max(p[0], r[0]) &&
    Math.min(p[1], r[1]) <= q[1] && q[1] <= Math.max(p[1], r[1])
  const d1 = turn(a, b, c), d2 = turn(a, b, d), d3 = turn(c, d, a), d4 = turn(c, d, b)
  if (d1 !== d2 && d3 !== d4) return true
  return (d1 === 0 && within(a, c, b)) || (d2 === 0 && within(a, d, b)) ||
    (d3 === 0 && within(c, a, d)) || (d4 === 0 && within(c, b, d))
}

/* ponytail: each ring is checked against itself only. A hole must lie inside its outer ring
 * (polygon below), but a hole touching or crossing its outer ring's edge is the EU file check's
 * to find, in plan 4. */
function crossesItself(ring: Position[]): boolean {
  const edges = ring.length - 1
  for (let i = 0; i < edges; i++) {
    for (let j = i + 2; j < edges; j++) {
      if (i === 0 && j === edges - 1) continue // the first and last edges share the closing corner
      if (segmentsMeet(ring[i], ring[i + 1], ring[j], ring[j + 1])) return true
    }
  }
  return false
}

/* One corner: two plain numbers, longitude first, each in range. */
function position(value: unknown): Position | string {
  if (!Array.isArray(value) || value.length < 2 || value.length > 3 ||
    !value.every((n) => typeof n === 'number' && Number.isFinite(n))) {
    return 'Each corner of an outline must be a pair of numbers, longitude first.'
  }
  const [longitude, latitude] = value as number[]
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return 'A corner lies outside the map: latitude must be from -90 to 90 and longitude from -180 to 180. GeoJSON lists longitude first, so the two may be swapped.'
  }
  return [longitude, latitude]
}

function ring(value: unknown): Position[] | string {
  if (!Array.isArray(value)) return 'An outline must be a list of corners.'
  if (value.length > MAX_CORNERS + 1) {
    return `That outline has too many corners to check. The limit is ${count(MAX_CORNERS)}.`
  }
  const corners: Position[] = []
  for (const item of value) {
    const corner = position(item)
    if (typeof corner === 'string') return corner
    const last = corners.at(-1)
    if (!last || last[0] !== corner[0] || last[1] !== corner[1]) corners.push(corner) // drop repeats
  }
  const first = corners[0]
  const last = corners.at(-1)
  if (first && last && corners.length > 1 && (first[0] !== last[0] || first[1] !== last[1])) {
    return 'The outline does not close: its last corner must be the same as its first.'
  }
  if (corners.length < 4) return 'An outline needs at least three different corners.'
  if (crossesItself(corners)) return 'The outline crosses itself. Please redraw it so its edges do not cross.'
  return corners
}

/* Whether a point lies inside a closed ring: the even-odd ray test. */
function inside([x, y]: Position, ring: Position[]): boolean {
  let within = false
  for (let i = 0, j = ring.length - 2; i < ring.length - 1; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) within = !within
  }
  return within
}

function polygon(value: unknown): Polygon | string {
  if (!Array.isArray(value) || value.length === 0) return 'An outline must be a list of corners.'
  const rings: Polygon = []
  for (const item of value) {
    const checked = ring(item)
    if (typeof checked === 'string') return checked
    rings.push(checked)
  }
  /* A hole outside its outline would make the area negative and slip past the size cap (P3-H1). */
  const [outer, ...holes] = rings
  if (holes.some((hole) => !hole.every((corner) => inside(corner, outer)))) {
    return 'A hole in the outline lies outside it. Please check the file.'
  }
  return rings
}

function outline(polygons: Polygon[], name: string | null): { outline: Outline } | { error: string } {
  if (polygons.flat().reduce((sum, r) => sum + r.length - 1, 0) > MAX_CORNERS) {
    return fail(`That plot has too many corners to check. The limit is ${count(MAX_CORNERS)}.`)
  }
  const corners = polygons.flat(2)
  const lats = corners.map(([, lat]) => lat)
  const lons = corners.map(([lon]) => lon)
  const [south, north] = [Math.min(...lats), Math.max(...lats)]
  const kmPerDegree = 111.32
  const tall = (north - south) * kmPerDegree
  /* East to west, measured at the latitude nearest the equator, where a degree is widest. */
  const nearest = south <= 0 && north >= 0 ? 0 : Math.min(Math.abs(south), Math.abs(north))
  const wide = (Math.max(...lons) - Math.min(...lons)) * kmPerDegree * Math.cos(toRadians(nearest))
  if (tall > MAX_SPAN_KM || wide > MAX_SPAN_KM) {
    return fail(`That plot stretches too far. All of it must fit within ${MAX_SPAN_KM} km from edge to edge.`)
  }
  const area = hectares(polygons)
  if (isTooLarge(area)) {
    return fail(`That plot is about ${count(area)} hectares. The largest Deforest Lens can look up at once is ${count(MAX_HECTARES)} hectares.`)
  }
  return { outline: { name, polygons, hectares: area } }
}

/* A GeoJSON geometry to polygons, or a sentence. Points and lines are not outlines: null. */
function geometry(value: unknown, name: string | null): { outline: Outline } | { error: string } | null {
  const { type, coordinates } = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const list = type === 'Polygon' ? [coordinates] : type === 'MultiPolygon' ? coordinates : null
  if (list === null) return null
  if (!Array.isArray(list) || list.length === 0) return fail('An outline must be a list of corners.')
  const polygons: Polygon[] = []
  for (const item of list) {
    const checked = polygon(item)
    if (typeof checked === 'string') return fail(checked)
    polygons.push(checked)
  }
  return outline(polygons, name)
}

/* The EU file's place name first, then a plain name, then the producer. */
export function plotName(properties: unknown): string | null {
  const p = (properties && typeof properties === 'object' ? properties : {}) as Record<string, unknown>
  const name = [p.ProductionPlace, p.name, p.ProducerName].find((v) => typeof v === 'string' && v.trim())
  return typeof name === 'string' ? name.trim().slice(0, 120) : null
}

/* Every corner in a file's outlines, counted before any is checked. Anything not a list counts
 * as nothing; the checks after refuse it. */
function cornersIn(items: unknown[]): number {
  let total = 0
  for (const item of items) {
    const { type, coordinates } = ((item as { geometry?: unknown })?.geometry ?? {}) as Record<string, unknown>
    const polygons = type === 'Polygon' ? [coordinates] : type === 'MultiPolygon' ? coordinates : []
    for (const rings of Array.isArray(polygons) ? polygons : []) {
      for (const ring of Array.isArray(rings) ? rings : []) total += Array.isArray(ring) ? ring.length : 0
    }
  }
  return total
}

/* A GeoJSON value's plots, each as { geometry, properties }: a FeatureCollection's features, one
 * Feature, or a bare geometry of one of the types given. Anything else is not GeoJSON: null. The
 * lookup and the EU file check both read a file through here (plan 4, task 11). */
export function featuresOf(value: unknown, geometryTypes: readonly string[]): unknown[] | null {
  const { type, features, geometry: shape, properties } =
    (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  if (type === 'FeatureCollection') return Array.isArray(features) ? features : null
  if (type === 'Feature') return [{ geometry: shape, properties }]
  if (typeof type === 'string' && geometryTypes.includes(type)) return [{ geometry: value }]
  return null
}

/* Pasted text, an uploaded file's text, or a drawn outline: all arrive as GeoJSON. */
export function parseGeoJson(input: unknown): Place {
  let value = input
  if (typeof input === 'string') {
    try {
      value = JSON.parse(input)
    } catch {
      return fail(NOT_GEOJSON)
    }
  }
  const items = featuresOf(value, ['Polygon', 'MultiPolygon'])
  if (!items) return fail(NOT_GEOJSON)
  if (cornersIn(items) > MAX_FILE_CORNERS) {
    return fail(`That file has too many corners to check. The limit is ${count(MAX_FILE_CORNERS)} in one file.`)
  }

  const choices: Choice[] = []
  for (const item of items) {
    const feature = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>
    const name = plotName(feature.properties)
    const result = geometry(feature.geometry, name)
    if (result) choices.push({ name, ...result })
  }
  if (choices.length === 0) return fail(NO_OUTLINES)
  if (choices.length === 1) {
    const [only] = choices
    return 'outline' in only ? { outline: only.outline } : fail(only.error)
  }
  return { choices }
}

/* A point and a radius become a 64-corner polygon, walking out from the centre on the sphere. */
export function circle(center: Point, radiusMetres: number): Polygon {
  const lat1 = toRadians(center.latitude)
  const lon1 = toRadians(center.longitude)
  const angle = radiusMetres / EARTH_RADIUS_METRES
  const corners: Position[] = []
  for (let i = 0; i < CIRCLE_CORNERS; i++) {
    const bearing = (2 * Math.PI * i) / CIRCLE_CORNERS
    const lat2 = Math.asin(Math.sin(lat1) * Math.cos(angle) + Math.cos(lat1) * Math.sin(angle) * Math.cos(bearing))
    const lon2 = lon1 + Math.atan2(
      Math.sin(bearing) * Math.sin(angle) * Math.cos(lat1),
      Math.cos(angle) - Math.sin(lat1) * Math.sin(lat2),
    )
    corners.push([((((lon2 * 180) / Math.PI) + 540) % 360) - 180, (lat2 * 180) / Math.PI])
  }
  corners.push(corners[0])
  return [corners]
}

/* The one entry for every place: { latitude, longitude, radiusMetres } or { geojson }. */
export function parsePlace(input: unknown): Place {
  const body = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  if ('geojson' in body) return parseGeoJson(body.geojson)

  const parsed = parsePoint(body)
  if ('error' in parsed) return parsed
  const radius = coordinate(body.radiusMetres)
  if (radius === null || radius <= 0) {
    return fail('The circle needs a radius in metres above zero, such as 200.')
  }
  if (radius > MAX_RADIUS_METRES) {
    return fail(RADIUS_TOO_LARGE)
  }
  return outline([circle(parsed.point, radius)], null)
}
