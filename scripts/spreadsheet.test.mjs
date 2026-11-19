/**
 * PURPOSE
 *
 *   A plot built from the wrong column, or a row quietly lost, would put a supplier's farm in the
 *   wrong place or leave it out of the file. This reads a clean spreadsheet and a messy German one
 *   and checks that each builds the plots it should, that every row left out is named, and that a
 *   bad choice of columns is refused beside a good one.
 *
 * SUMMARY
 *
 *   - A clean comma CSV builds its plots, which then show no fault in the EU file check.
 *   - A messy CSV (German headings, semicolons, decimal commas, longitude before latitude, a
 *     quoted name holding a semicolon, a blank row, a latitude of 120) builds the good rows and
 *     names the blank row and the bad latitude by row number.
 *   - Picking one column for both latitude and longitude, or none for longitude, is refused, beside
 *     the same file built with a good choice.
 *   - A column's description holds no cell value, so the AI suggestion (task 17) can be sent it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The route is called as the page calls it, so the size limit, the CSV reader, the build and the
 *   check are tested together.
 *
 * → ../src/lib/spreadsheet.ts
 * → ../src/app/api/spreadsheet/route.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readCsv, describe, buildPlots, toNumber, MAX_CSV_COLUMNS, MAX_CSV_ROWS } from '@/lib/spreadsheet'
import { POST } from '@/app/api/spreadsheet/route'
import * as wording from '@/lib/wording'
import { decodeText } from '@/lib/file-text'

const CLEAN = 'name,latitude,longitude,area_ha\nFarm A,5.123456,-4.123456,2.5\nFarm B,6.2,-5.1,1\n'
const MESSY = [
  'Längengrad;Breitengrad;Fläche (ha);Betrieb',
  '-4,123456;5,123456;2,5;"Hof; Nord"',
  '-5,1;6,2;1;Hof Süd',
  ';;;',
  '-5,3;120;1;Hof Ost',
  '-5,4;6,4;3;"Hof ""West"""',
].join('\r\n')

const post = async (body) => {
  const response = await POST(new Request('http://deforestlens.test/api/spreadsheet', { method: 'POST', body: JSON.stringify(body) }))
  return { status: response.status, body: await response.json() }
}

test('a clean CSV builds its plots, and they show no fault in the file check', async () => {
  const { status, body } = await post({ csv: CLEAN, choice: { name: 0, latitude: 1, longitude: 2, area: 3 } })
  assert.equal(status, 200)
  assert.deepEqual(body.problems, [])
  assert.deepEqual(body.file.features.map((f) => [f.properties.ProductionPlace, f.properties.Area, f.geometry.coordinates]), [
    ['Farm A', 2.5, [-4.123456, 5.123456]],
    ['Farm B', 1, [-5.1, 6.2]],
  ])
  assert.ok(body.check.plots.every((p) => p.faults.length === 0))
})

test('a messy German CSV builds the good rows and names each row left out', () => {
  const sheet = readCsv(MESSY)
  assert.deepEqual(sheet.headings, ['Längengrad', 'Breitengrad', 'Fläche (ha)', 'Betrieb'])
  const { file, problems } = buildPlots(sheet, { longitude: 0, latitude: 1, area: 2, name: 3 })
  assert.deepEqual(file.features.map((f) => [f.properties.ProductionPlace, f.geometry.coordinates]), [
    ['Hof; Nord', [-4.123456, 5.123456]],
    ['Hof Süd', [-5.1, 6.2]],
    ['Hof "West"', [-5.4, 6.4]],
  ])
  assert.deepEqual(problems, [{ row: 4, reason: 'blank' }, { row: 5, reason: 'latitude' }])
  assert.equal(sheet.rows.length, file.features.length + problems.length, 'every row is a plot or a named problem')
  assert.equal(wording.rowProblem(problems[1]), 'Row 5 has no latitude from -90 to 90, so no plot was built from it.')
})

test('columns are described by code, and no description holds a cell value', () => {
  const columns = describe(readCsv(MESSY))
  assert.deepEqual(columns.map((c) => c.looksLike), [
    ['latitude', 'longitude'],
    ['longitude', 'hectares'], // 120 is no latitude
    ['latitude', 'longitude', 'hectares'],
    ['text'],
  ])
  assert.deepEqual(columns[0].range, { min: -5.4, max: -4.123456 })
  for (const column of columns) {
    assert.deepEqual(Object.keys(column).filter((k) => k !== 'range').sort(), ['blank', 'heading', 'looksLike'])
  }
})

test('a bad choice of columns is refused, beside the same file built with a good one', async () => {
  assert.equal((await post({ csv: MESSY, choice: { longitude: 0, latitude: 1 } })).status, 200)
  assert.deepEqual(await post({ csv: MESSY, choice: { longitude: 1, latitude: 1 } }), { status: 400, body: { error: wording.CSV_SAME_COLUMN } })
  assert.deepEqual(await post({ csv: MESSY, choice: { latitude: 1 } }), { status: 400, body: { error: wording.CSV_PICK_BOTH } })
  assert.deepEqual(await post({ csv: MESSY, choice: { latitude: 1, longitude: 9 } }), { status: 400, body: { error: wording.CSV_PICK_BOTH } })
})

test('a sheet past the column or row cap is refused before it is described, beside one at the caps', async () => {
  const sheet = (columns, rows) => [Array(columns).fill('h').join(','), ...Array(rows).fill(Array(columns).fill('1').join(','))].join('\n')
  assert.equal((await post({ csv: sheet(MAX_CSV_COLUMNS, 2) })).status, 200)
  assert.equal((await post({ csv: sheet(2, MAX_CSV_ROWS) })).status, 200)
  const tooBig = { status: 413, body: { error: wording.csvTooBig(MAX_CSV_COLUMNS, MAX_CSV_ROWS) } }
  assert.deepEqual(await post({ csv: sheet(MAX_CSV_COLUMNS + 1, 2) }), tooBig)
  assert.deepEqual(await post({ csv: sheet(2, MAX_CSV_ROWS + 1) }), tooBig)
  /* Refused while reading, never held whole (review P4S-M1), and when the reply would outgrow Vercel's limit (VDEP-L2). */
  assert.equal(readCsv('h\n' + '\n'.repeat(2_000_000)), 'too-big')
  assert.equal(readCsv(','.repeat(2_000_000)), 'too-big')
  const longNames = ['name,lat,lon', ...Array(MAX_CSV_ROWS).fill(`${'n'.repeat(300)},5.1,-4.1`)].join('\n')
  assert.deepEqual(await post({ csv: longNames, choice: { name: 0, latitude: 1, longitude: 2 } }), tooBig)
})

test('a quotation mark never closed is said, beside the same sheet with it closed', async () => {
  assert.equal((await post({ csv: 'name,lat\n"Farm A",5\n' })).status, 200)
  assert.deepEqual(await post({ csv: 'name,lat\n"Farm A,5\nFarm B,6\n' }), { status: 400, body: { error: wording.CSV_UNCLOSED_QUOTE } })
})

test('a number too long to hold is no number, beside a plain one', () => {
  assert.equal(toNumber('2,5'), 2.5)
  assert.equal(toNumber('9'.repeat(400)), null)
})

test('without a choice the route only describes, and an empty sheet is refused', async () => {
  const { status, body } = await post({ csv: CLEAN })
  assert.equal(status, 200)
  assert.deepEqual(Object.keys(body), ['columns'])
  assert.deepEqual(await post({ csv: 'name,latitude\n' }), { status: 400, body: { error: wording.CSV_EMPTY } })
  assert.deepEqual(await post({ csv: 7 }), { status: 400, body: { error: wording.CSV_UNREADABLE } })
})

test("a CSV in Excel's own encoding keeps its umlauts, beside the same text in UTF-8", () => {
  const text = 'Betrieb;Breitengrad\nHof Süd;5,1\n'
  assert.equal(decodeText(new TextEncoder().encode(text)), text)
  assert.equal(decodeText(new TextEncoder().encode('\uFEFF' + text)), text, 'a byte-order mark is dropped')
  assert.equal(decodeText(Uint8Array.from(text, (ch) => ch.charCodeAt(0))), text, 'Windows-1252 bytes')
})
