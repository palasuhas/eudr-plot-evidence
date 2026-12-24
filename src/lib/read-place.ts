/**
 * PURPOSE
 *
 *   Reads what a person pastes, types or drops on the lookup page and works out which place it
 *   names: one location, a circle around one, a plot's corners, or a GeoJSON file. It reads only
 *   what it fully understands. Anything else it hands back with a sentence saying why, so the
 *   person can fix it or ask the AI to point at the coordinates, and nothing is ever guessed.
 *
 * SUMMARY
 *
 *   - One coordinate is a single location; one with a radius is a circle; three or more are a
 *     plot's corners, closed into an outline. Two are refused.
 *   - Reads plain decimals ("-9.9, -63.0"), compass letters or words ("9.9 S, 63 W"), degrees with
 *     minutes and seconds, labelled values ("lat: -9.9 lon: -63.0"), and a table whose top row
 *     names a latitude and a longitude column.
 *   - Latitude is taken to come first unless a label, a compass letter or the numbers themselves
 *     say otherwise. The page offers a swap where both orders fit.
 *   - A GeoJSON file goes on as it is; a GeoJSON point becomes a single location.
 *   - A word it does not know stops the reading, so "9.9 south of the river" is never read as a
 *     bare 9.9.
 *   - The radius is 0 unless one is given, and 0 is the exact point (owner, 2026-12-24). The radius
 *     box's − and + buttons step it by ten metres, from 0 to the largest circle the server takes.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   readPlace runs in the browser, for validation and fallback classification, and in the checks. It shapes text
 *   into the body /api/lookup takes; the server's geometry door still checks every number
 *   (../../docs/decisions/code.md#untrusted-input-is-checked-by-the-parser-that-will-use-it).
 *   placeIn
 *     Shared with the AI's reading (./ai.ts, job "locate"), so pairs found either way become a
 *     place by the same rules, and either reading can be swapped where both orders fit (review
 *     PR36 M3).
 *   LOCATE_TEXT_LIMIT, linesToSend
 *     The most text the automatic AI extraction fallback sends, and the lines of it that are sent. Here because this file is safe in the browser and
 *     ./ai.ts is not; both the page and the server read this one number (review PR36 L3).
 *   TOKEN
 *     One coordinate: an optional compass word, a number, optional minutes and seconds under 60,
 *     an optional compass word. `(?![\w.])` stops it inside "1e5" or "12abc".
 *
 * → ../components/PlotLookup.tsx, ./geometry.ts
 * → ../../scripts/read-place.test.mjs
 */
import { MAX_RADIUS_METRES, RADIUS_TOO_LARGE } from './geometry'

/** The most text Look up sends to the AI, in characters; ./ai.ts refuses more. */
export const LOCATE_TEXT_LIMIT = 6000

/* Plan 13, task 3: the AI needs only the lines that can hold a coordinate, so a line is sent only
 * if it holds a digit, a compass word or a coordinate word, and the rest, such as a name or an
 * address on a line of its own, never leaves the server. Here, not in ./ai.ts, so the page knows
 * before Look up whether anything would be sent (review PR68-4).
 * A compass letter counts only standing alone (LONE_COMPASS), so "it's" or "John's" is not kept
 * for its "s", nor "E-mail" or "N/A" for their letter (review P13-D2); on a line with no digit, nor
 * an initial such as the "S." in "Maria S. Lopez" (review PR68-2), nor a lowercase letter that is
 * not the whole line (PR68G-3). "long" counts only as a label, before a colon, so "a
 * long drive" is not kept (review PR68-3); with a number beside it, the digit keeps the line.
 * English words only, as the direction check in ./ai.ts's readLocated knows only those.
 * Where lines are dropped between two kept ones, a line holding only GAP takes their place, so a
 * number and a direction or a minus sign that were lines apart do not come to stand side by side
 * for the AI (review P13-S1); code checks its answer against the whole text anyway (PR68-1). Every
 * kind of line break counts, so a paste with old Mac or Unicode breaks is not sent as one line
 * (P13-S2). */
/** A compass letter standing alone, in either case: not inside a word, nor after a letter and an
 *  apostrophe as in "it's", nor before a hyphen or a slash that leads into a word as in "E-Mail"
 *  or "N/A". A minutes mark or a slash between two values still lets it stand: "9°54'S",
 *  "9.91S/63.02W" (review PR68G-1, PR68G-2). One definition for the lines sent to the AI and for
 *  ./ai.ts's check of its answer against the whole paste, so the check never reads a direction the
 *  AI could not have named (review PR68F-1). Use with the i and u flags. */
const lone = (letters: string) => String.raw`(?<!\p{L}['’]?)[${letters}](?!\p{L}|[\-‐/]\p{L})`
export const LONE_COMPASS = lone('nsew')
/* For the lines sent, a capital standing alone counts anywhere, but a lowercase letter only as the
 * whole line, so the Portuguese "e" of "Boa Vista e Santa Rita" sends no name to the AI (owner,
 * 2026-12-13, review PR68G-3). A lowercase direction inside a line with no digit is then not sent,
 * and if it stands beside a number, the check reads it and refuses the answer: the safe way round. */
const COORDINATE_LINE = [
  /\d/,
  new RegExp(String.raw`${lone('NSEW')}(?!\.)`, 'u'),
  /^\s*[nsew]\s*$/,
  /\b(?:north|south|east|west|lat|lon|latitude|longitude)\b/i,
  /\blong\s*:/i,
]
const LINE_BREAK = /\r\n|[\n\r\u2028\u2029\u0085]/
export const GAP = '…'
/** The lines of a paste that can hold a coordinate, with GAP where lines were dropped between them;
 *  empty when none can. */
export function linesToSend(text: string): string {
  const kept: string[] = []
  let dropped = false
  for (const line of text.split(LINE_BREAK)) {
    if (!COORDINATE_LINE.some((pattern) => pattern.test(line))) {
      dropped = true
      continue
    }
    if (dropped && kept.length) kept.push(GAP)
    kept.push(line)
    dropped = false
  }
  return kept.join('\n')
}

/** The radius buttons' and arrow keys' step, in metres. */
export const RADIUS_STEP = 10

/** The radius one step up or down from what is typed, on the step's grid, from 0 to the
 *  largest the server takes. Text that is not a number above zero counts as nothing typed. */
export function steppedRadius(typed: string, direction: 1 | -1): string {
  const now = Number(typed.trim())
  const from = typed.trim() && Number.isFinite(now) && now > 0 ? now : 0
  const next = direction > 0
    ? Math.floor(from / RADIUS_STEP) * RADIUS_STEP + RADIUS_STEP
    : Math.ceil(from / RADIUS_STEP) * RADIUS_STEP - RADIUS_STEP
  return String(Math.min(MAX_RADIUS_METRES, Math.max(0, next)))
}

/** Latitude first, as people write a coordinate. GeoJSON's order is the other way round. */
export type Pair = [latitude: number, longitude: number]

export type Read =
  | {
      /** The body /api/lookup takes. */
      place: Record<string, unknown>
      /** GeoJSON text for the map to draw before anything is sent; "" when there is nothing to draw. */
      preview: string
      /** What was read, in a sentence for the person to check. */
      found: string
      /** Whether the other order of latitude and longitude would also be a real place. */
      swappable: boolean
    }
  | Unread

export const NOTHING_TO_READ = 'Nothing to read yet.'
export const NOT_READ =
  'Deforest Lens could not read coordinates from this. It reads pairs such as "-9.9, -63.0", one per line, or a GeoJSON file.'
export const BROKEN_JSON = 'This looks like a GeoJSON file, but it is cut off or has a mistake in it.'
export const BINARY_FILE = 'This kind of file cannot be read. Deforest Lens reads GeoJSON, CSV and plain text files.'
export const TWO_PAIRS =
  'Two coordinates were found. Give one for a single location, or three or more for the corners of a plot.'
export const OFF_THE_MAP =
  'A coordinate lies outside the map: latitude runs from -90 to 90 and longitude from -180 to 180.'
export const SAME_AXIS = 'Two values on one line are both a latitude, or both a longitude.'
export const RADIUS_ONE_ONLY = 'A radius goes with one coordinate. Remove the radius to look up these corners as a plot.'
export const BAD_RADIUS = 'The radius must be a number of metres above zero, such as 300.'
/** What an empty radius box means: 0 metres, the exact point. */
export const DEFAULT_RADIUS = 0
/* The radius as typed, with 0 read as an empty box. */
const givenRadius = (typed: string) => (/^0+(\.0+)?$/.test(typed.trim()) ? '' : typed.trim())
/* The one rule for the radius box, used before reading (so a bad radius never sends text to the
 * AI) and again when pairs become a place (review of PR #50, L1). */
const radiusFault = (metres: string): string | null =>
  !metres ? null : !/^\d+(\.\d+)?$/.test(metres) || Number(metres) <= 0 ? BAD_RADIUS : Number(metres) > MAX_RADIUS_METRES ? RADIUS_TOO_LARGE : null
export const SEVERAL_PLOTS =
  'This table has more columns than latitude and longitude, so it may list several plots. To check a file of plots, use the file check.'

type Unread = { unread: string; reason?: 'unrecognised' }
const unread = (sentence: string, reason?: Unread['reason']): Unread => reason ? { unread: sentence, reason } : { unread: sentence }
/** Only unrecognised prose is eligible; known input errors must be fixed by the person. */
export const extractionEligible = (read: Read): boolean => 'unread' in read && read.reason === 'unrecognised'

const number = (n: number) => String(Number(n.toFixed(7)))

const COMPASS = 'north|south|east|west|[nsew]'
/* A number of degrees, then minutes and seconds where a degree sign opens them. Minutes and seconds
 * run to 59: 99 is a typo, and reading it would move the place (review PR36 L2). */
const DEGREES = String.raw`([-+]?\d{1,3}(?:\.\d+)?)(?:\s*°\s*(?:([0-5]?\d(?:\.\d+)?)\s*['′’]\s*)?(?:([0-5]?\d(?:\.\d+)?)\s*(?:"|″|”|'')\s*)?)?`
/* The compass word leads ("S 9.9") or follows ("9.9 S"), never both, so "N 9.9 W 63" is two values. */
const TOKEN = new RegExp(
  String.raw`(?<![\w.])(?:(${COMPASS})\s*${DEGREES}|${DEGREES}(?:\s*(${COMPASS}))?)(?![\w.])`,
  'gi',
)
const LABEL = /\b(lat(?:itude)?|lon(?:g(?:itude)?)?|lng)\b/gi
const isLatitude = (label: string) => /^lat/i.test(label)

type Value = { value: number; axis: 'lat' | 'lon' | null }

/* Every coordinate in a stretch of text, or null when anything else is left over. */
function values(text: string): Value[] | null {
  const found: Value[] = []
  let muddled = false
  const rest = text.replace(TOKEN, (_, ...g: (string | undefined)[]) => {
    const [word, degrees, minutes, seconds] = g[0] ? g : [g[7], g[4], g[5], g[6]]
    const compass = word?.[0].toLowerCase()
    const size = Math.abs(Number(degrees)) + Number(minutes ?? 0) / 60 + Number(seconds ?? 0) / 3600
    /* A sign and a compass word together say the direction twice, perhaps two ways. */
    if (compass && /^[-+]/.test(degrees!)) muddled = true
    const negative = degrees!.startsWith('-') || compass === 's' || compass === 'w'
    found.push({ value: negative ? -size : size, axis: compass ? (compass === 'n' || compass === 's' ? 'lat' : 'lon') : null })
    return ' '
  })
  return muddled || /[^\s,;:=()[\]|/]/.test(rest.replace(LABEL, ' ')) ? null : found
}

/* Two values as [latitude, longitude] when a compass word or the order of labels says which is
 * which; otherwise in the order written, with `known` false. */
function pairOf([a, b]: Value[], labels: string[]): { pair: [number, number]; known: boolean } | string {
  if (a.axis && a.axis === b.axis) return SAME_AXIS
  const axis = a.axis ?? (b.axis ? (b.axis === 'lat' ? 'lon' : 'lat') : null)
  if (axis) return { pair: axis === 'lat' ? [a.value, b.value] : [b.value, a.value], known: true }
  if (labels.length === 2 && isLatitude(labels[0]) !== isLatitude(labels[1])) {
    return { pair: isLatitude(labels[0]) ? [a.value, b.value] : [b.value, a.value], known: true }
  }
  return { pair: [a.value, b.value], known: false }
}

const onMap = ([latitude, longitude]: [number, number]) => Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180

/* A table: a top row with no digits that names a latitude and a longitude column, and nothing
 * else. A column more, such as a name or an id, usually means one plot per row, which the file
 * check reads; here every row would become a corner of one plot (owner, 2026-11-21, review PR36 M4).
 * ponytail: cells are split on the separator alone, so a quoted cell holding one is not handled;
 * the file check's reader (./spreadsheet.ts) does that, on the server. */
function table(lines: string[]): Ordered | Unread | null {
  const [head, ...rows] = lines
  if (/\d/.test(head) || !rows.length) return null
  const separator = [',', ';', '\t'].find((s) => head.includes(s))
  if (!separator) return null
  const names = head.split(separator).map((cell) => cell.trim().replace(/^"|"$/g, '').toLowerCase())
  const column = (wanted: string[]) => names.flatMap((name, i) => (wanted.includes(name) ? [i] : []))
  const [lat, lon] = [column(['lat', 'latitude']), column(['lon', 'lng', 'long', 'longitude'])]
  if (lat.length !== 1 || lon.length !== 1) return null
  if (names.filter(Boolean).length > 2) return unread(SEVERAL_PLOTS)
  const pairs = []
  for (const row of rows) {
    const cells = row.split(separator).map((cell) => cell.trim().replace(/^"|"$/g, ''))
    const [a, b] = [values(cells[lat[0]] ?? ''), values(cells[lon[0]] ?? '')]
    if (a?.length !== 1 || b?.length !== 1) return unread(NOT_READ)
    if (a[0].axis === 'lon' || b[0].axis === 'lat') return unread(SAME_AXIS)
    pairs.push({ pair: [a[0].value, b[0].value] as [number, number], known: true })
  }
  return pairs
}

/* Coordinates from text: a table, one pair on each line, or nothing but numbers in a row. */
function pairsIn(text: string): Ordered | Unread {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
  const fromTable = table(lines)
  if (fromTable) return fromTable

  const labels = [...text.matchAll(LABEL)].map((m) => m[0])
  const byLine = lines.map(values)
  /* A top row of labels alone ("lat, lon") names the order for the lines under it. */
  const rows = byLine.filter((found) => found === null || found.length > 0)
  let groups: Value[][]
  if (rows.length && rows.every((found) => found?.length === 2)) {
    groups = rows as Value[][]
  } else {
    /* One line holding nothing but numbers is read two by two. Several lines that are not each a
     * pair are not: a column of plot numbers beside the pairs would be read as coordinates. */
    const [all] = rows
    if (rows.length !== 1 || !all || all.length % 2) return unread(NOT_READ, /\p{L}/u.test(text.replace(/\b(?:latitude|longitude|lat|lon|lng|long|north|south|east|west|[nsew])\b/gi, '')) && !text.trim().startsWith('[') ? 'unrecognised' : undefined)
    groups = Array.from({ length: all.length / 2 }, (_, i) => all.slice(i * 2, i * 2 + 2))
  }
  const order = labels.slice(0, 2)
  const pairs = []
  for (const group of groups) {
    const pair = pairOf(group, order)
    if (typeof pair === 'string') return unread(pair)
    pairs.push(pair)
  }
  return pairs
}

type Ordered = { pair: Pair; known: boolean }[]

const latLon = ([latitude, longitude]: Pair) => `latitude ${number(latitude)}, longitude ${number(longitude)}`

/** Pairs, latitude first, to the place they name. Shared by code's reading and the AI's. */
export function placeOf(pairs: Pair[], radius: string, swappable = false): Read {
  if (!pairs.length) return unread(NOT_READ)
  if (!pairs.every(onMap)) return unread(OFF_THE_MAP)
  if (pairs.length === 2) return unread(TWO_PAIRS)
  const metres = givenRadius(radius)
  if (pairs.length === 1) {
    const [[latitude, longitude]] = pairs
    const preview = JSON.stringify({ type: 'Point', coordinates: [longitude, latitude] })
    if (!metres) return { place: { latitude, longitude }, preview, found: `One location: ${latLon(pairs[0])}.`, swappable }
    const fault = radiusFault(metres)
    if (fault) return unread(fault)
    return {
      place: { latitude, longitude, radiusMetres: Number(metres) },
      preview,
      found: `A circle of ${metres} metres around ${latLon(pairs[0])}.`,
      swappable,
    }
  }
  if (metres) return unread(RADIUS_ONE_ONLY)
  const ring = pairs.map(([latitude, longitude]) => [longitude, latitude])
  const [first, last] = [ring[0], ring[ring.length - 1]]
  if (first[0] !== last[0] || first[1] !== last[1]) ring.push(first)
  const geojson = { type: 'Polygon', coordinates: [ring] }
  return {
    place: { geojson },
    preview: JSON.stringify(geojson),
    found: `A plot with ${ring.length - 1} corners, starting at ${latLon(pairs[0])}.`,
    swappable,
  }
}

/* A GeoJSON value that is one point and nothing else, as [longitude, latitude]. */
function lonePoint(value: unknown): [number, number] | null {
  const v = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  if (v.type === 'FeatureCollection') return Array.isArray(v.features) && v.features.length === 1 ? lonePoint(v.features[0]) : null
  if (v.type === 'Feature') return lonePoint(v.geometry)
  const c = v.coordinates
  return v.type === 'Point' && Array.isArray(c) && typeof c[0] === 'number' && typeof c[1] === 'number' ? [c[0], c[1]] : null
}

/** What the text names. `radius` is the radius box as typed; `swap` reads longitude first where
 *  nothing in the text says which comes first. */
export function readPlace(text: string, radius = '', swap = false): Read {
  const trimmed = text.trim()
  if (!trimmed) return unread(NOTHING_TO_READ)
  if (trimmed.includes('\0')) return unread(BINARY_FILE)
  const fault = radiusFault(givenRadius(radius))
  if (fault) return unread(fault)

  if (trimmed.startsWith('{')) {
    let value: unknown
    try {
      value = JSON.parse(trimmed)
    } catch {
      return unread(BROKEN_JSON)
    }
    const point = lonePoint(value)
    if (point) return placeOf([[point[1], point[0]]], radius)
    if (givenRadius(radius)) return unread(RADIUS_ONE_ONLY)
    /* The server's geometry door reads the file and says what is wrong with it, if anything. */
    return { place: { geojson: trimmed }, preview: trimmed, found: 'A GeoJSON file.', swappable: false }
  }

  const read = pairsIn(trimmed)
  if (!Array.isArray(read)) return read
  return placeIn(read, radius, swap, trimmed.startsWith('['))
}

/** Pairs to a place, in the order they were given where something settles it (`known`). Where
 *  nothing does, numbers that only fit one way round are read that way, and where both fit the
 *  reading may be swapped; `lonFirst` says which way round comes first then. */
export function placeIn(read: Ordered, radius: string, swap = false, lonFirst = false): Read {
  const known = read.every((p) => p.known)
  const written = read.map((p) => p.pair as Pair)
  const turned = read.map((p) => (p.known ? p.pair : [p.pair[1], p.pair[0]]) as Pair)
  /* Where both fit, latitude comes first, except in a bracketed list, which is how GeoJSON writes
   * its corners, longitude first. */
  const [fits, turnedFits] = [written.every(onMap), turned.every(onMap)]
  const swappable = !known && fits && turnedFits
  const turn = swappable ? lonFirst !== swap : !fits && turnedFits
  return placeOf(turn ? turned : written, radius, swappable)
}

/** The text with each pair's two numbers traded where they stand, everything else kept, or null
 *  when the text names an axis anywhere (a label or a compass word), since then a pair's order is
 *  not the person's to flip. Swap writes this into the box, so the box shows the order it will be
 *  read in: a swap kept apart from the text changed nothing a person could see (owner, 2026-11-23,
 *  plan 12, P12-2). Pairs are always neighbouring numbers, one pair a line or a row two by two. */
export function swapPairs(text: string): string | null {
  const found = [...text.matchAll(TOKEN)]
  if (!found.length || found.length % 2 || text.search(LABEL) >= 0 || found.some((m) => m[1] || m[8])) return null
  let swapped = ''
  let at = 0
  for (let i = 0; i < found.length; i += 2) {
    const [a, b] = [found[i], found[i + 1]]
    swapped += text.slice(at, a.index) + b[0] + text.slice(a.index + a[0].length, b.index) + a[0]
    at = b.index + b[0].length
  }
  return swapped + text.slice(at)
}
