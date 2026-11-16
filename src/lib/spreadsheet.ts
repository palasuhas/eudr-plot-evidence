/**
 * PURPOSE
 *
 *   Many people start from a supplier's spreadsheet, not a map file. This reads a spreadsheet
 *   saved as CSV, says what each column's values look like, and once the person has said which
 *   column holds what, builds a plot file of points from it for the EU file check. A value that
 *   cannot be a plot's location or area is listed by its row, never quietly dropped.
 *
 * SUMMARY
 *
 *   - Reads commas or semicolons, quoted fields, and decimal commas as German spreadsheets write.
 *   - Describes each column by code: whether its values could be latitudes, longitudes, areas in
 *     hectares, or are text.
 *   - The person picks the columns. Nothing is built from a guess.
 *   - Every row that cannot become a plot is listed with its row number and the reason.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   readCsv
 *     Stops with 'too-big' the moment a cap is passed, so a file of millions of line breaks is
 *     never held whole (review P4S-M1), and with 'unclosed-quote' when a quotation mark never
 *     closes, since every row after it would be one cell (review RV4-9).
 *     A few lines of the project's own, not a package (plan 4, task 13). The delimiter is whichever
 *     of comma or semicolon appears more often outside quotes in the first line. A quoted field
 *     may hold either, a doubled quote, or a line break; it stays one row, so row numbers match
 *     the spreadsheet's own.
 *   ColumnDescription
 *     Holds no cell value, so the AI's column suggestion (task 17) can be sent it as it is. The
 *     range shown to the person is kept apart, in `range`.
 *   buildPlots
 *     A row with any problem is left out of the file and listed; a blank row is listed too, so the
 *     count of rows in equals plots built plus rows listed.
 *
 * → ../../scripts/spreadsheet.test.mjs
 * → file-check.ts, ../app/api/spreadsheet/route.ts
 * → ../../docs/plans/4-finish/finish-tasks.md#13-the-spreadsheet-reader
 */
import 'server-only'
import { EU_POINT_MIN_HECTARES } from './eu-file-rules'

export type Kind = 'latitude' | 'longitude' | 'hectares' | 'text'
export type ColumnDescription = { heading: string; looksLike: Kind[]; blank: number }
export type Column = ColumnDescription & { range: { min: number; max: number } | null }
/* Row numbers count the heading as row 1, as a spreadsheet does. */
export type RowProblem = { row: number; reason: 'blank' | 'latitude' | 'longitude' | 'area' }
export type Choice = { latitude: number; longitude: number; area?: number | null; name?: number | null }
export type Sheet = { headings: string[]; rows: { row: number; cells: string[] }[] }

/* A spreadsheet past these is refused before any column is described, so a crafted file cannot keep
 * the server busy, and the built file and its check stay well under Vercel's 4.5 MB reply (wrap-up,
 * FIN-SEC-H1 and M3: about 170 bytes a point, so 10,000 points is under 2 MB). */
export const MAX_CSV_COLUMNS = 100
export const MAX_CSV_ROWS = 10_000

const NUMBER = /^\s*-?\d+([.,]\d+)?\s*$/
/* Finite only: hundreds of digits parse as Infinity, which a file would save as null (FIN-SEC-L4). */
export const toNumber = (cell: string): number | null => {
  const n = NUMBER.test(cell) ? Number(cell.trim().replace(',', '.')) : NaN
  return Number.isFinite(n) ? n : null
}
const isBlank = (cells: string[]) => cells.every((c) => !c.trim())

function delimiter(text: string): ',' | ';' {
  let commas = 0
  let semicolons = 0
  let quoted = false
  for (const ch of text) {
    if (ch === '"') quoted = !quoted
    else if (!quoted && (ch === '\n' || ch === '\r')) break
    else if (!quoted && ch === ',') commas++
    else if (!quoted && ch === ';') semicolons++
  }
  return semicolons > commas ? ';' : ','
}

export function readCsv(text: string): Sheet | 'too-big' | 'unclosed-quote' {
  const sep = delimiter(text)
  const records: string[][] = []
  let cells: string[] = []
  let cell = ''
  let quoted = false
  const endCell = () => {
    cells.push(cell)
    cell = ''
  }
  const endRow = () => {
    endCell()
    records.push(cells)
    cells = []
  }
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted && ch === '"' && text[i + 1] === '"') {
      cell += '"'
      i++
    } else if (ch === '"') quoted = !quoted
    else if (quoted) cell += ch
    else if (ch === sep) {
      endCell()
      if (cells.length >= MAX_CSV_COLUMNS) return 'too-big' // a separator means one more cell follows
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      endRow()
      if (records.length > MAX_CSV_ROWS + 1) return 'too-big' // the heading is a record too
    } else cell += ch
  }
  if (quoted) return 'unclosed-quote'
  if (cell || cells.length) endRow()
  if (records.length > MAX_CSV_ROWS + 1) return 'too-big'
  const [headings = [], ...rest] = records
  return { headings: headings.map((h) => h.trim()), rows: rest.map((cells, i) => ({ row: i + 2, cells })) }
}

export function describe(sheet: Sheet): Column[] {
  const filled = sheet.rows.filter((r) => !isBlank(r.cells)) // once, not once per column (FIN-SEC-H1)
  return sheet.headings.map((heading, c) => {
    const values = filled.map((r) => r.cells[c] ?? '').filter((v) => v.trim())
    const numbers = values.map(toNumber)
    const blank = filled.length - values.length
    if (values.length === 0 || numbers.some((n) => n === null)) return { heading, looksLike: ['text'], blank, range: null }
    const [min, max] = [Math.min(...(numbers as number[])), Math.max(...(numbers as number[]))]
    const looksLike: Kind[] = []
    if (min >= -90 && max <= 90) looksLike.push('latitude')
    if (min >= -180 && max <= 180) looksLike.push('longitude')
    if (min >= EU_POINT_MIN_HECTARES) looksLike.push('hectares')
    return { heading, looksLike, blank, range: { min, max } }
  })
}

/* A plot file of points from the person's chosen columns, and every row that could not be one. */
export function buildPlots(sheet: Sheet, choice: Choice) {
  const problems: RowProblem[] = []
  const features: unknown[] = []
  const has = (c: number | null | undefined): c is number => typeof c === 'number' && c >= 0
  for (const { row, cells } of sheet.rows) {
    if (isBlank(cells)) {
      problems.push({ row, reason: 'blank' })
      continue
    }
    const latitude = toNumber(cells[choice.latitude] ?? '')
    const longitude = toNumber(cells[choice.longitude] ?? '')
    const area = has(choice.area) ? toNumber(cells[choice.area] ?? '') : null
    const name = has(choice.name) ? (cells[choice.name] ?? '').trim() : ''
    if (latitude === null || latitude < -90 || latitude > 90) problems.push({ row, reason: 'latitude' })
    else if (longitude === null || longitude < -180 || longitude > 180) problems.push({ row, reason: 'longitude' })
    else if (has(choice.area) && (area === null || area < EU_POINT_MIN_HECTARES)) problems.push({ row, reason: 'area' })
    else {
      const properties: Record<string, unknown> = {}
      if (name) properties.ProductionPlace = name
      if (area !== null) properties.Area = area
      features.push({ type: 'Feature', properties, geometry: { type: 'Point', coordinates: [longitude, latitude] } })
    }
  }
  return { file: { type: 'FeatureCollection', features }, problems }
}

/* The person's choice, checked against the sheet before anything is built: null, or why not. */
export function choiceError(sheet: Sheet, choice: unknown): 'pick-both' | 'same-column' | null {
  const c = (choice && typeof choice === 'object' ? choice : {}) as Record<string, unknown>
  const column = (v: unknown) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < sheet.headings.length
  const optional = (v: unknown) => v === null || v === undefined || column(v)
  if (!column(c.latitude) || !column(c.longitude) || !optional(c.area) || !optional(c.name)) return 'pick-both'
  if (c.latitude === c.longitude) return 'same-column'
  return null
}
