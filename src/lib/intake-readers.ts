/**
 * PURPOSE
 *
 *   Reads a file or pasted text a person adds to a shipment, splits it into passages they can
 *   check (paragraphs, spreadsheet rows or map features) and suggests the places found in it.
 *   Nothing it suggests counts until the person confirms it.
 *
 * SUMMARY
 *
 *   - Each passage remembers where in the source it came from, so it can be cited.
 *   - Size limits stop an oversized or deeply nested file before it is stored.
 *   - Suggestions come only from values that pass the app's own place checks, and stay
 *     unconfirmed.
 *   - Anything unclear is marked for the person to review, never guessed.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   extractShipment
 *     Picks the reader: JSON or GeoJSON by a leading bracket or the extension, CSV by the
 *     extension or a coordinate heading, plain text for pastes and .txt. PDFs and binary files
 *     give unsupported_format.
 *   Budgets
 *     MAX_PARTS caps passages, rows, features and suggestions; MAX_TEXT caps a note. A nesting
 *     depth limit and a ring-size budget stop a deep or huge GeoJSON early (geometry_budget).
 *   note
 *     Country names come from Intl.DisplayNames over every valid ISO code. A point counts only
 *     as an explicit lat/lon pair; a bare number pair is flagged confirm_coordinates. The pair
 *     pattern is written to avoid slow backtracking (review PR29-S1).
 *   locator
 *     Each fragment keeps its paragraph, row or feature number for citations.
 *
 * → ./intake-storage.ts
 * → ../../scripts/intake-readers.test.mjs
 */
import { MAX_BODY_BYTES, parseGeoJson, parsePoint, plotName } from './geometry'
import { readCsv, toNumber } from './spreadsheet'
import { decodeText } from './file-text'
import { isIso2 } from './file-check'

type Candidate =
  | { kind: 'visit_point'; latitude: number; longitude: number; farm?: string }
  | { kind: 'boundary'; geometry: object; farm?: string }
  | { kind: 'country_mention'; code: string }
type Fragment = { locator: object; text: string; candidates: Candidate[]; reason?: string }
const MAX_PARTS = 200
const MAX_TEXT = 64 * 1024
const review = (reason: string, fragments: Fragment[] = []) =>
  ({ state: 'needs_review' as const, reason, fragments })
const finish = (fragments: Fragment[]) => {
  if (!fragments.length) return review('empty_input')
  if (fragments.reduce((sum, f) => sum + f.candidates.length, 0) > MAX_PARTS) return review('too_many_candidates')
  return fragments.some(f => f.reason) ? review('review_fragments', fragments) :
    { state: 'ready' as const, fragments, reason: undefined }
}

const countryCodes = new Map<string, string>()
const names = new Intl.DisplayNames('en', { type: 'region' })
for (let i = 65; i <= 90; i++) {
  for (let j = 65; j <= 90; j++) {
    const code = String.fromCharCode(i, j)
    if (isIso2(code)) countryCodes.set(names.of(code)!.toLowerCase(), code)
  }
}
const alternatives = [...countryCodes.keys()].sort((a,b) => b.length - a.length)
  .map(name => name.replace(/[.*+?^$()|[\]\\]/g, '\\$&')).join('|')
const countries = new RegExp('(?<![\\p{L}\\p{N}])(' + alternatives + ')(?![\\p{L}\\p{N}])', 'giu')

function pointCandidate(lat: unknown, lon: unknown, farm?: string): Candidate[] {
  const checked = parsePoint({ latitude: lat, longitude: lon })
  return 'point' in checked ? [{ kind: 'visit_point', ...checked.point, farm }] : []
}

function note(text: string) {
  if (text.length > MAX_TEXT) return review('text_budget')
  const paragraphs = text.trim().split(/\r?\n\s*\r?\n/, MAX_PARTS + 1)
  if (paragraphs.length > MAX_PARTS) return review('too_many_passages')
  return finish(paragraphs.map((passage, i) => {
    const codes = new Set(Array.from(passage.matchAll(countries), m => countryCodes.get(m[0].toLowerCase())!))
    const candidates: Candidate[] = Array.from(codes, code => ({ kind: 'country_mention', code }))
    // Each run of spaces has one owner: `\s*[,; ]+\s*` let three runs share the same spaces, and a
    // long run of them took minutes (review PR29-S1).
    const pair = /\blat(?:itude)?\s*[:=]\s*(-?\d+(?:\.\d+)?)\s*(?:[,;]\s*)?lon(?:gitude)?\s*[:=]\s*(-?\d+(?:\.\d+)?)(?![\w.])/gi
    let invalid = false
    const remainder = passage.replace(pair, '')
    const ambiguousCoordinates = /(?:^|[^\w.])-?\d{1,3}(?:\.\d+)?\s*[,;]\s*-?\d{1,3}(?:\.\d+)?(?![\w.])/.test(remainder)
      || /\b(?:lat(?:itude)?|lon(?:gitude)?)\s*[:=]/i.test(remainder)
    for (const match of passage.matchAll(pair)) {
      const points = pointCandidate(match[1], match[2])
      if (!points.length) invalid = true
      candidates.push(...points)
    }
    const reason = codes.size > 1 ? 'confirm_country' :
      invalid || ambiguousCoordinates
        ? 'confirm_coordinates' : candidates.length ? undefined : 'no_recognised_place'
    return { locator: { paragraph: i + 1 }, text: passage, candidates, reason }
  }))
}

function spreadsheet(text: string) {
  const sheet = readCsv(text)
  if (typeof sheet === 'string') return review(sheet)
  if (sheet.rows.length > MAX_PARTS) return review('too_many_rows')
  const headings = sheet.headings.map(h => h.trim().toLowerCase())
  const lat = headings.flatMap((h,i) => ['latitude','lat'].includes(h) ? [i] : [])
  const lon = headings.flatMap((h,i) => ['longitude','lon','lng'].includes(h) ? [i] : [])
  const farm = headings.findIndex(h => ['farm','name'].includes(h))
  const clear = lat.length === 1 && lon.length === 1
  return finish(sheet.rows.map(({ row, cells }) => {
    const candidates = clear && cells.length === headings.length
      ? pointCandidate(toNumber(cells[lat[0]]), toNumber(cells[lon[0]]), cells[farm]?.slice(0,120)) : []
    return { locator: { row }, text: JSON.stringify(cells), candidates,
      reason: candidates.length ? undefined : clear ? 'confirm_coordinates' : 'confirm_columns' }
  }))
}

function geojson(text: string) {
  let root
  try {
    root = JSON.parse(text, (key, value) => {
      if (key.includes('\0') || !key.isWellFormed() ||
        typeof value === 'string' && (value.includes('\0') || !value.isWellFormed())) {
        throw new Error('invalid Unicode')
      }
      return value
    })
  } catch { return review('invalid_geojson') }
  const features = root?.type === 'FeatureCollection' ? root.features : [root]
  if (!Array.isArray(features) || features.length > MAX_PARTS) return review('invalid_feature_list')
  const fragments: Fragment[] = []
  let budget = 0
  for (const [i, feature] of features.entries()) {
    const geometry = feature?.type === 'Feature' ? feature.geometry : feature
    const properties = feature?.properties
    const farm = typeof properties?.farm === 'string' ? properties.farm.slice(0,120) : plotName(properties) ?? undefined
    const locator = { feature: i + 1, featureId: typeof feature?.id === 'string' && feature.id.length <= 128 || typeof feature?.id === 'number' ? feature.id : undefined }
    let candidates: Candidate[] = []
    if (geometry?.type === 'Point' && Array.isArray(geometry.coordinates)) {
      candidates = pointCandidate(geometry.coordinates[1], geometry.coordinates[0], farm)
    } else if (['Polygon','MultiPolygon'].includes(geometry?.type)) {
      const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
      for (const polygon of Array.isArray(polygons) ? polygons : []) {
        if (!Array.isArray(polygon)) continue
        for (const ring of polygon) if (Array.isArray(ring)) budget += ring.length ** 2
      }
      if (budget > 8_000_000) return review('geometry_budget')
      if ('outline' in parseGeoJson(geometry)) candidates = [{ kind: 'boundary', geometry, farm }]
    }
    fragments.push({ locator, text: JSON.stringify(feature), candidates,
      reason: candidates.length ? undefined : 'invalid_geometry' })
  }
  return finish(fragments)
}

export function extractShipment(bytes: Buffer, name: string, inputKind: 'file' | 'paste') {
  if (bytes.length > MAX_BODY_BYTES) return review('too_large')
  if (!bytes.length) return review('empty_input')
  const extension = name.split('.').at(-1)?.toLowerCase()
  if (bytes.subarray(0,5).equals(Buffer.from('%PDF-')) || bytes.includes(0)) return review('unsupported_format')
  const text = decodeText(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) as ArrayBuffer)
  const trimmed = text.trimStart()
  if (!trimmed.length) return review('empty_input')
  if (/^[{[]/.test(trimmed) || extension === 'geojson' || extension === 'json') {
    // The shape has bounded nesting before the reader serializes individual features.
    let depth = 0, quoted = false, escaped = false
    for (const ch of text) {
      if (escaped) { escaped = false; continue }
      if (quoted && ch === '\\') { escaped = true; continue }
      if (ch === '"') quoted = !quoted
      if (quoted) continue
      if (ch === '{' || ch === '[') depth++
      if (ch === '}' || ch === ']') depth--
      if (depth > 64) return review('geometry_budget')
    }
    return geojson(text)
  }
  const header = trimmed.split(/\r?\n/, 1)[0].split(/[,;]/, 101)
  if (extension === 'csv' || header.length > 1 && header.some(cell => /^"?(latitude|longitude|lat|lon|lng)"?$/i.test(cell.trim()))) {
    return spreadsheet(text)
  }
  if (inputKind === 'paste' || extension === 'txt') return note(text)
  return review('unsupported_format')
}
