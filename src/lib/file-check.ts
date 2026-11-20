/**
 * PURPOSE
 *
 *   Before sending a plot file to the EU, a person needs every reason the EU's system could turn
 *   it away, not just the first. This reads a whole file and checks every plot against every rule
 *   the EU's pages state, listing what each plot breaks and where. A file that breaks none is said
 *   to break no rule on the named page, never to be valid or accepted.
 *
 * SUMMARY
 *
 *   - Every plot is checked against every rule in lib/eu-file-rules.ts, and the check never
 *     stops at the first fault.
 *   - Each fault names its rule's code, the corner or property it concerns, and how many more
 *     times the same fault occurs in that plot.
 *   - When a file holds more outline than Deforest Lens can test for crossings in time, the outlines past
 *     that point are checked for every other rule, and say their crossings were not checked.
 *   - Plots without a ProducerCountry are counted, not called faults: the EU needs one only when a
 *     file is imported at commodity level, which a file does not show.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   checkFile
 *     Takes the file as text or as parsed JSON, as parseGeoJson does, and reads its plots through
 *     the same featuresOf. Runs on the server, behind app/api/file-check, and in tests.
 *   Corners are compared as the EU stores them
 *     Cut to six decimals, then held as whole millionths, so "the same corner" and "on one line"
 *     are exact integer tests, not float tests with a tolerance.
 *   MAX_EDGE_PAIRS
 *     The crossing test sweeps each ring's edges west to east and compares only those whose spans
 *     overlap, which is quick for real plots. A ring drawn to defeat that (every edge spanning the
 *     same width) still costs every pair, so the whole file shares one budget of comparisons, set
 *     from task 11's timing to stay well under 10 seconds.
 *   ISO country codes
 *     The 249 codes ISO 3166-1 assigns, written out. The runtime's own region list also names
 *     retired and reserved codes (SU, YU, DD, AC), and differs between server and browser, so it
 *     is not used (review CR4-2). ponytail: Kosovo's XK is not ISO's; add it if the EU uses it.
 *
 * → ../../scripts/file-check.test.mjs
 * → eu-file-rules.ts, geometry.ts
 * → ../../docs/plans/4-finish/finish-tasks.md#11-the-file-check
 */
import { featuresOf, plotName, segmentsMeet, type Position } from './geometry'
import {
  EU_DECIMALS,
  EU_POINT_DEFAULT_HECTARES,
  EU_POINT_MIN_HECTARES,
  EU_PROPERTIES,
  type EuRuleCode,
} from './eu-file-rules'

/* How many pairs of edges one file may compare for crossings, from task 11's timing: real 4 MB
 * files took 0.2 s, and a file built to cost every pair took 2.7 s at this budget.
 * ponytail: timed on the dev machine only; Vercel's CPU may be slower. */
export const MAX_EDGE_PAIRS = 30_000_000

export const GEOMETRY_TYPES = ['Point', 'MultiPoint', 'Polygon', 'MultiPolygon', 'GeometryCollection'] as const
const LINE_TYPES = ['LineString', 'MultiLineString']

/* The most plots one file may hold, refused before any is checked, so a file of millions of empty
 * plots cannot build a reply too large to send or hold (wrap-up, FIN-SEC-M1). */
export const MAX_CHECK_PLOTS = 10_000

/* One fault: its rule, where it first occurs in the plot, and how many times in all. */
export type Fault = { code: EuRuleCode; where: string | null; count: number }
export type PlotCheck = {
  name: string | null
  country: string | null
  geometryType: string | null
  faults: Fault[]
  crossingsUnchecked: boolean
}
export type FileCheck =
  | { fileFault: EuRuleCode }
  | { plots: PlotCheck[]; withoutCountry: number }

/* Every place the check's page asks the person to look at: each fault and its repeats, each plot
 * whose crossings were left unchecked, and each spreadsheet row that could not become a plot
 * (review P5D-1). Plots with no ProducerCountry are not counted: a Type I file may leave it out. */
/* One plot's places to fix: each fault's count, and its unchecked crossings as one more. */
export const plotPlaces = (p: PlotCheck): number => Number(p.crossingsUnchecked) + p.faults.reduce((n, f) => n + f.count, 0)

export const placesToFix = (check: FileCheck, unusableRows = 0): number =>
  'fileFault' in check ? 1 : check.plots.reduce((sum, p) => sum + plotPlaces(p), unusableRows)

/* A coordinate as the EU stores it, in whole millionths. Rounding to nine places first absorbs
 * float noise, so 49.00683 is never cut to 49.006829. */
export const millionths = (n: number) => Math.trunc(Math.round(n * 1e9) / 10 ** (9 - EU_DECIMALS))

class Plot {
  faults = new Map<EuRuleCode, Fault>()
  crossingsUnchecked = false
  budget: { left: number }
  constructor(budget: { left: number }) {
    this.budget = budget
  }
  add(code: EuRuleCode, where: string | null = null) {
    const seen = this.faults.get(code)
    if (seen) seen.count++
    else this.faults.set(code, { code, where, count: 1 })
  }
}

const isNumber = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)

/* One corner. Returns it as whole millionths, or null after noting why not. */
function position(plot: Plot, value: unknown, where: string): Position | null {
  if (!Array.isArray(value) || value.length < 2 || !value.every(isNumber)) {
    plot.add('position-not-numbers', where)
    return null
  }
  const [longitude, latitude] = value as number[]
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    plot.add('coordinate-out-of-range', where)
    return null
  }
  return [millionths(longitude), millionths(latitude)]
}

/* Twice the signed area of triangle pqr: zero when the three lie on one line. */
const turn = (p: Position, q: Position, r: Position) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])

/* Collinear segments ab and cd share more than a single point. */
function overlap(a: Position, b: Position, c: Position, d: Position): boolean {
  const axis = a[0] !== b[0] ? 0 : 1
  const [lo1, hi1] = [Math.min(a[axis], b[axis]), Math.max(a[axis], b[axis])]
  const [lo2, hi2] = [Math.min(c[axis], d[axis]), Math.max(c[axis], d[axis])]
  return Math.min(hi1, hi2) > Math.max(lo1, lo2)
}

/* Crossings and folds in one ring of distinct, closed corners. `index` maps each back to its
 * corner number in the file, so a fault names the corner the person sees. Edges are swept in
 * order of their west end, so only edges whose east-west spans overlap are compared, and each
 * comparison is paid from the file's budget. */
function shape(plot: Plot, ring: Position[], index: number[], where: string) {
  const edges = ring.length - 1
  if (ring.every((corner) => turn(ring[0], ring[1], corner) === 0)) {
    plot.add('polygon-straight-line', where)
    return
  }
  const west = (i: number) => Math.min(ring[i][0], ring[i + 1][0])
  const east = (i: number) => Math.max(ring[i][0], ring[i + 1][0])
  const order = Array.from({ length: edges }, (_, i) => i).sort((p, q) => west(p) - west(q))
  for (let k = 0; k < edges; k++) {
    for (let m = k + 1; m < edges && west(order[m]) <= east(order[k]); m++) {
      if (--plot.budget.left < 0) {
        plot.crossingsUnchecked = true
        return
      }
      const [i, j] = order[k] < order[m] ? [order[k], order[m]] : [order[m], order[k]]
      const [a, b, c, d] = [ring[i], ring[i + 1], ring[j], ring[j + 1]]
      const adjacent = j === i + 1 || (i === 0 && j === edges - 1)
      const collinear = turn(a, b, c) === 0 && turn(a, b, d) === 0
      if (collinear && overlap(a, b, c, d)) plot.add('polygon-overlapping-sides', `${where}, corner ${index[j]}`)
      else if (!adjacent && segmentsMeet(a, b, c, d)) plot.add('polygon-crosses-itself', `${where}, corner ${index[j]}`)
    }
  }
}

function ring(plot: Plot, value: unknown, where: string) {
  if (!Array.isArray(value)) return plot.add('position-not-numbers', where)
  const corners: Position[] = []
  value.forEach((item, i) => {
    const corner = position(plot, item, `${where}, corner ${i + 1}`)
    if (corner) corners.push(corner)
  })
  if (corners.length !== value.length) return // a broken corner makes the shape tests meaningless
  if (corners.length < 4) return plot.add('polygon-too-few-corners', where)

  const [first, last] = [value[0] as number[], value.at(-1) as number[]]
  if (first[0] !== last[0] || first[1] !== last[1]) return plot.add('polygon-not-closed', where)

  const distinct: Position[] = [corners[0]]
  const index = [1]
  for (let i = 1; i < corners.length; i++) {
    const prev = distinct.at(-1)!
    if (prev[0] === corners[i][0] && prev[1] === corners[i][1]) plot.add('duplicate-after-truncation', `${where}, corner ${i + 1}`)
    else {
      distinct.push(corners[i])
      index.push(i + 1)
    }
  }
  if (distinct.length >= 4) shape(plot, distinct, index, where)
}

function polygon(plot: Plot, value: unknown, where: string) {
  if (!Array.isArray(value) || value.length === 0) return plot.add('position-not-numbers', where)
  if (value.length > 1) plot.add('polygon-has-hole', where)
  value.forEach((rings, i) => ring(plot, rings, value.length > 1 ? `${where}, ring ${i + 1}` : where))
}

/* Checks one geometry and returns its type, so the properties can be read against it. */
function geometry(plot: Plot, value: unknown, where: string): string | null {
  const { type, coordinates, geometries } = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const here = where || null
  if (typeof type !== 'string') {
    plot.add('missing-geometry', here)
    return null
  }
  if (LINE_TYPES.includes(type)) plot.add('line-geometry', here)
  else if (!(GEOMETRY_TYPES as readonly string[]).includes(type)) plot.add('unknown-geometry-type', here)
  else if (type === 'GeometryCollection' ? !Array.isArray(geometries) : !Array.isArray(coordinates)) plot.add('missing-coordinates', here)
  else members(plot, type, (type === 'GeometryCollection' ? geometries : coordinates) as unknown[], where)
  return type
}

/* A geometry's parts: a point's corner, an outline's rings, or a collection's members. */
function members(plot: Plot, type: string, list: unknown[], where: string) {
  const at = (label: string) => (where ? `${where}, ${label}` : label)
  if ((type === 'GeometryCollection' || type.startsWith('Multi')) && list.length < 2) plot.add('too-few-members', where || null)
  if (type === 'GeometryCollection') list.forEach((g, i) => geometry(plot, g, at(`part ${i + 1}`)))
  if (type === 'Point') position(plot, list, at('point'))
  if (type === 'MultiPoint') list.forEach((p, i) => position(plot, p, at(`point ${i + 1}`)))
  if (type === 'Polygon') polygon(plot, list, at('outline'))
  if (type === 'MultiPolygon') list.forEach((p, i) => polygon(plot, p, at(`outline ${i + 1}`)))
}

const LOWER = new Map(EU_PROPERTIES.map((name) => [name.toLowerCase(), name]))
const ISO2 = new Set(
  ('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ ' +
    'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR ' +
    'GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP ' +
    'KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT ' +
    'MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW ' +
    'SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ ' +
    'UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW').split(' '),
)

export const isIso2 = (code: unknown): boolean => typeof code === 'string' && ISO2.has(code)

/* Returns whether the plot has a ProducerCountry. */
function properties(plot: Plot, value: unknown, type: string | null): boolean {
  const props = (value && typeof value === 'object' && !Array.isArray(value) ? value : {}) as Record<string, unknown>
  for (const key of Object.keys(props)) {
    const eu = LOWER.get(key.toLowerCase())
    if (eu && eu !== key) plot.add('property-name-case', `property ${key}`)
    if (key === 'geometry') plot.add('property-named-geometry', `property ${key}`)
  }
  const { Area: area, ProducerCountry: country } = props
  if (typeof area === 'string') plot.add('area-not-number', 'property Area')
  if (isNumber(area) && (type === 'Point' || type === 'MultiPoint')) {
    if (area > EU_POINT_DEFAULT_HECTARES) plot.add('point-area-over-4ha', 'property Area')
    if (area < EU_POINT_MIN_HECTARES) plot.add('point-area-too-small', 'property Area')
  }
  if (country === undefined) return false
  if (!isIso2(country)) plot.add('producer-country-not-iso2', 'property ProducerCountry')
  return true
}

export function checkFile(input: unknown): FileCheck | { tooMany: number } {
  let value = input
  if (typeof input === 'string') {
    try {
      value = JSON.parse(input)
    } catch {
      return { fileFault: 'not-json' }
    }
  }
  const items = featuresOf(value, [...GEOMETRY_TYPES, ...LINE_TYPES])
  if (!items) return { fileFault: 'not-geojson' }
  if (items.length === 0) return { fileFault: 'no-features' }
  if (items.length > MAX_CHECK_PLOTS) return { tooMany: items.length }

  let withoutCountry = 0
  const budget = { left: MAX_EDGE_PAIRS }
  const plots = items.map((item) => {
    const feature = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>
    const plot = new Plot(budget)
    const type = geometry(plot, feature.geometry, '')
    if (!properties(plot, feature.properties, type)) withoutCountry++
    const country = (feature.properties as { ProducerCountry?: unknown } | null)?.ProducerCountry
    return {
      name: plotName(feature.properties),
      country: typeof country === 'string' && country.trim() ? country : null,
      geometryType: type,
      faults: [...plot.faults.values()],
      crossingsUnchecked: plot.crossingsUnchecked,
    }
  })
  return { plots, withoutCountry }
}
