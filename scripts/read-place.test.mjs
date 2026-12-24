/**
 * PURPOSE
 *
 *   What a person pastes on the lookup page decides which place the maps are read for, so a
 *   coordinate read wrongly would quietly give evidence for somewhere else. This shows the reader
 *   taking each way of writing a coordinate it claims to read, and refusing what it cannot be
 *   sure of, and shows that what it hands on is a place the server's own door accepts.
 *
 * SUMMARY
 *
 *   - One pair is a single location, one with a radius a circle, three or more a plot.
 *   - Compass letters and words, degrees with minutes and seconds, labels and a table with
 *     headings are read; an unknown word, a spare number or two pairs stop the reading.
 *   - The order of latitude and longitude follows labels and compass words, then the numbers
 *     themselves; only where both orders fit may it be swapped.
 *   - A GeoJSON file goes on as text, and a GeoJSON point becomes a single location.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Each refusal sits beside the same text made readable, so a reader that refused everything
 *   would fail here. The last tests pass the reader's place through geometry.ts's parsePlace and
 *   parsePoint, the parsers /api/lookup uses.
 *
 * → ../src/lib/read-place.ts, ../src/lib/geometry.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { extractionEligible, readPlace, placeOf, placeIn, steppedRadius, swapPairs, RADIUS_STEP, SEVERAL_PLOTS, TWO_PAIRS, NOT_READ, OFF_THE_MAP, RADIUS_ONE_ONLY, BAD_RADIUS, BROKEN_JSON, SAME_AXIS, BINARY_FILE } from '@/lib/read-place'
import { MAX_RADIUS_METRES, RADIUS_TOO_LARGE, parsePlace, parsePoint } from '@/lib/geometry'

const read = (...args) => {
  const result = readPlace(...args)
  assert.ok('place' in result, `not read: ${result.unread}`)
  return result
}
const refused = (text, radius) => {
  const result = readPlace(text, radius)
  assert.ok('unread' in result, `read as ${JSON.stringify(result.place)}`)
  return result.unread
}
const spot = (text) => {
  const { latitude, longitude } = read(text).place
  return [latitude, longitude]
}
const close = (actual, expected) => actual.forEach((n, i) => assert.ok(Math.abs(n - expected[i]) < 1e-6, `${n} is not ${expected[i]}`))

test('one pair is a single location, latitude first', () => {
  assert.deepEqual(spot('-9.9, -63.0'), [-9.9, -63])
  assert.deepEqual(spot('  -9.9 -63.0  '), [-9.9, -63])
  assert.deepEqual(spot('(-9.9; -63.0)'), [-9.9, -63])
  assert.equal(read('-9.9, -63.0').found, 'One location: latitude -9.9, longitude -63.')
})

test('one pair with a radius is a circle; a bad radius is refused', () => {
  assert.deepEqual(read('-9.9, -63.0', '300').place, { latitude: -9.9, longitude: -63, radiusMetres: 300 })
  assert.equal(refused('-9.9, -63.0', '-5'), BAD_RADIUS)
  assert.equal(refused('-9.9, -63.0', 'wide'), BAD_RADIUS)
  /* Too large says so, with the largest radius, not that it must be 0 or more (review of PR #50, L1). */
  assert.equal(read('-9.9, -63.0', String(MAX_RADIUS_METRES)).place.radiusMetres, MAX_RADIUS_METRES)
  assert.equal(refused('-9.9, -63.0', String(MAX_RADIUS_METRES + 1)), RADIUS_TOO_LARGE)
  /* The same rule holds for pairs the AI pointed at. */
  assert.equal(placeIn([{ pair: [-9.9, -63], known: false }], String(MAX_RADIUS_METRES + 1)).unread, RADIUS_TOO_LARGE)
})

test('three or more pairs are a plot, closed, longitude first as GeoJSON has it', () => {
  const { place, found } = read('-9.9, -63.0\n-9.9, -62.991\n-9.909, -62.991')
  assert.deepEqual(place.geojson, {
    type: 'Polygon',
    coordinates: [[[-63, -9.9], [-62.991, -9.9], [-62.991, -9.909], [-63, -9.9]]],
  })
  assert.match(found, /^A plot with 3 corners/)
  // A ring already closed is not closed twice.
  assert.equal(read('-9.9, -63.0\n-9.9, -62.991\n-9.909, -62.991\n-9.9, -63.0').place.geojson.coordinates[0].length, 4)
})

test('two pairs are refused, and a radius beside corners is refused', () => {
  assert.equal(refused('-9.9, -63.0\n-9.9, -62.991'), TWO_PAIRS)
  assert.equal(refused('-9.9, -63.0\n-9.9, -62.991\n-9.909, -62.991', '300'), RADIUS_ONE_ONLY)
})

test('compass letters and words set the sign and say which value is which', () => {
  assert.deepEqual(spot('9.9 S, 63.0 W'), [-9.9, -63])
  assert.deepEqual(spot('S 9.9 W 63.0'), [-9.9, -63])
  assert.deepEqual(spot('63.0° W, 9.9° S'), [-9.9, -63])
  assert.deepEqual(spot('9.9 south, 63 west'), [-9.9, -63])
  assert.deepEqual(spot('52.52 N 13.405 E'), [52.52, 13.405])
  assert.equal(refused('9.9 S, 63.0 S'), SAME_AXIS)
  // A sign and a compass word together say the direction twice.
  assert.equal(refused('-9.9 S, 63.0 W'), NOT_READ)
})

test('degrees with minutes and seconds become decimals', () => {
  close(spot(`9°54'00"S 63°00'00"W`), [-9.9, -63])
  close(spot(`9° 54' 36" S, 63° 1' 30" W`), [-9.91, -63.025])
  close(spot(`9°54'S 63°W`), [-9.9, -63])
  // Minutes and seconds run to 59: 99 is a typo that would move the place (review PR36 L2).
  close(spot(`9°59'59" S, 63° W`), [-(9 + 59 / 60 + 59 / 3600), -63])
  assert.equal(refused(`9°59'99" S, 63° W`), NOT_READ)
  assert.equal(refused(`9°60' S, 63° W`), NOT_READ)
})

test('labels say the order', () => {
  assert.deepEqual(spot('lat: -9.9, lon: -63.0'), [-9.9, -63])
  assert.deepEqual(spot('Longitude = -63.0 Latitude = -9.9'), [-9.9, -63])
  assert.deepEqual(read('lon, lat\n-63.0, -9.9\n-62.991, -9.9\n-62.991, -9.909').place.geojson.coordinates[0][0], [-63, -9.9])
})

test('a table with headings is read by its latitude and longitude columns', () => {
  const { place } = read('lat;lon\n-9.9;-63.0\n-9.9;-62.991\n-9.909;-62.991')
  assert.deepEqual(place.geojson.coordinates[0][1], [-62.991, -9.9])
  assert.deepEqual(spot('Longitude,Latitude\n-63.0,-9.9'), [-9.9, -63])
  assert.equal(refused('lat,lon\nabout nine,-63.0'), NOT_READ)
})

test('a table with a column more may list several plots, so it is refused, beside the same table read', () => {
  // One farm per row is not one plot's corners: the file check reads such a file (owner, 2026-11-21, review PR36 M4).
  const rows = '\n-9.9,-63.0\n-10.2,-62.1\n-8.1,-60.0'
  assert.match(read(`lat,lon${rows}`).found, /^A plot with 3 corners/)
  assert.equal(refused(`lat,lon,id${rows.replace(/\n(.+)/g, (_, row) => `\n${row},7`)}`), SEVERAL_PLOTS)
  assert.equal(refused('farm,Longitude,Latitude\n"Fazenda 3",-63.0,-9.9'), SEVERAL_PLOTS)
})

test('numbers that fit only one way round are read that way; the swap is offered only when both fit', () => {
  // 120 cannot be a latitude.
  assert.deepEqual(spot('120.5, 15.2'), [15.2, 120.5])
  assert.equal(read('120.5, 15.2').swappable, false)
  assert.equal(read('-9.9, -63.0').swappable, true)
  assert.deepEqual(read('-9.9, -63.0', '', true).place, { latitude: -63, longitude: -9.9 })
  // A compass word or a label settles it, so there is nothing to swap.
  assert.equal(read('9.9 S, 63.0 W').swappable, false)
  assert.equal(read('lat: -9.9, lon: -63.0', '', true).place.latitude, -9.9)
  assert.equal(refused('120.5, 150.2'), OFF_THE_MAP)
})

test('Swap trades each pair\'s numbers in the text itself, so the box shows the order it is read in (plan 12, P12-2)', () => {
  const corners = '-9.900, -63.000\n-9.900, -62.991\n-9.909, -62.991'
  const swapped = swapPairs(corners)
  assert.equal(swapped, '-63.000, -9.900\n-62.991, -9.900\n-62.991, -9.909', 'each line\'s two numbers trade places, spacing and figures kept')
  // Read as written, the swapped text names what the old hidden swap named.
  assert.deepEqual(readPlace(swapped).place, readPlace(corners, '', true).place)
  assert.equal(swapPairs(swapped), corners, 'a second press puts the text back')
  // A row read two by two, and GeoJSON's bracketed order, trade the same way.
  assert.equal(swapPairs('-9.9 -63.0 -9.9 -62.9 -9.8 -62.9'), '-63.0 -9.9 -62.9 -9.9 -62.9 -9.8')
  assert.deepEqual(readPlace(swapPairs('[-63.0, -9.9]')).place, readPlace('[-63.0, -9.9]', '', true).place)
  // Where a label or a compass word names an axis, the order is not the person's to flip.
  assert.equal(swapPairs('lat: -9.9, lon: -63.0'), null)
  assert.equal(swapPairs('9.9 S, 63.0 W'), null)
  assert.equal(swapPairs('-9.9, -63.0, 4'), null, 'an odd count of numbers has no pairs to trade')
})

test('a bracketed list is read longitude first, as GeoJSON writes corners', () => {
  const { place } = read('[[-63.0, -9.9], [-62.991, -9.9], [-62.991, -9.909]]')
  assert.deepEqual(place.geojson.coordinates[0][0], [-63, -9.9])
})

test('anything not fully understood stops the reading', () => {
  assert.deepEqual(spot('-9.9, -63.0'), [-9.9, -63])
  assert.equal(refused('The farm is at -9.9, -63.0'), NOT_READ)
  assert.equal(refused('9.9 south of the river, 63.0'), NOT_READ)
  assert.equal(refused('-9.9, -63.0, 300'), NOT_READ)
  assert.equal(refused('1e2, 5'), NOT_READ)
  assert.equal(refused('2020, 5'), NOT_READ)
  // A column of plot numbers beside the pairs is not read two by two.
  assert.equal(refused('1, -9.9, -63.0\n2, -9.9, -62.991\n3, -9.909, -62.991\n4, -9.909, -63.0'), NOT_READ)
  assert.equal(refused('%PDF\0binary'), BINARY_FILE)
})

test('a GeoJSON file goes on as text, a point becomes a location, broken JSON is refused', () => {
  const file = '{"type":"Polygon","coordinates":[[[-63,-9.9],[-62.991,-9.9],[-62.991,-9.909],[-63,-9.9]]]}'
  assert.deepEqual(read(file).place, { geojson: file })
  assert.equal(read(file).preview, file)
  assert.deepEqual(read('{"type":"Feature","properties":{},"geometry":{"type":"Point","coordinates":[-63,-9.9]}}').place, { latitude: -9.9, longitude: -63 })
  assert.equal(refused(file.slice(0, 40)), BROKEN_JSON)
})

test("pairs from the AI's reading follow the same rules", () => {
  assert.deepEqual(placeOf([[-9.9, -63]], '').place, { latitude: -9.9, longitude: -63 })
  // The AI's order is a claim like any other: where both orders fit it may be swapped (review PR36 M3).
  const ai = [{ pair: [-9.9, -63], known: false }]
  assert.equal(placeIn(ai, '').swappable, true)
  assert.deepEqual(placeIn(ai, '', true).place, { latitude: -63, longitude: -9.9 })
  assert.equal(placeIn([{ pair: [15.2, 120.5], known: false }], '', true).swappable, false)
  assert.equal(placeOf([[-9.9, -63], [-9.9, -62.9]], '').unread, TWO_PAIRS)
  assert.equal(placeOf([[-99, -63]], '').unread, OFF_THE_MAP)
  assert.equal(placeOf([], '').unread, NOT_READ)
})

test("what the reader hands on is a place the server's door accepts", () => {
  const plot = parsePlace(read('-9.9, -63.0\n-9.9, -62.991\n-9.909, -62.991\n-9.909, -63.0').place)
  assert.ok('outline' in plot, plot.error)
  assert.ok(plot.outline.hectares > 90 && plot.outline.hectares < 110, `${plot.outline.hectares} ha`)
  const circle = parsePlace(read('-9.9, -63.0', '300').place)
  assert.ok('outline' in circle, circle.error)
  assert.deepEqual(parsePoint(read('9.9 S, 63.0 W').place), { point: { latitude: -9.9, longitude: -63 } })
})

// The radius box's − and + buttons and arrow keys (owner, 2026-11-23): ten metres a step, on
// the step's grid, never below 0, the exact point, or past the largest circle the server takes.
// Each stepped value is one the reader takes, beside a refused one.
test('the radius steps by ten metres, from 0 to the largest circle', () => {
  assert.equal(RADIUS_STEP, 10)
  assert.equal(steppedRadius('', 1), '10', 'from nothing, up starts at one step')
  assert.equal(steppedRadius('', -1), '0', 'from nothing, down stays at 0, the exact point')
  assert.equal(steppedRadius('300', 1), '310')
  assert.equal(steppedRadius('300', -1), '290')
  assert.equal(steppedRadius('205', 1), '210', 'up lands on the grid')
  assert.equal(steppedRadius('205', -1), '200', 'down lands on the grid')
  assert.equal(steppedRadius('10', -1), '0', 'one step down is 0, the exact point')
  assert.equal(steppedRadius('abc', 1), '10', 'text that is not a number counts as nothing')
  assert.equal(steppedRadius('-50', 1), '10')
  assert.equal(steppedRadius(String(MAX_RADIUS_METRES), 1), String(MAX_RADIUS_METRES), 'never past the largest circle')
  assert.ok('place' in readPlace('-9.9, -63.0', steppedRadius('', 1)), 'a stepped radius is read as a circle')
  assert.ok('place' in readPlace('-9.9, -63.0', steppedRadius(String(MAX_RADIUS_METRES), 1)))
  for (const zero of ['0', ' 0.0 ']) assert.deepEqual(readPlace('-9.9, -63.0', zero), readPlace('-9.9, -63.0'), '0 reads as an empty box, the exact point')
  assert.deepEqual(readPlace('-9.9, -63.0', '-5'), { unread: BAD_RADIUS }, 'beside it, a radius below zero is refused')
})


test('AI fallback accepts prose but refuses known input mistakes', () => {
  assert.equal(extractionEligible(readPlace('The farm lies at 9.9 south and 63 west.')), true)
  assert.equal(extractionEligible(readPlace('农场位置 -9.9, -63.0')), true)
  assert.equal(extractionEligible(readPlace('new -9.9, -63.0')), true)
  for (const text of ['', '-9.9, -63', '{broken', '[1,2,', '999, 999', '-9.9, -63\n-9.8, -63', '-9.9 S, 63 W', '9.9, 63, 5', 'latitude,longitude\nwrong,63']) {
    assert.equal(extractionEligible(readPlace(text)), false, text)
  }
  assert.equal(extractionEligible(readPlace('The farm lies at 9.9 south and 63 west.', '-1')), false)
})

test('the bundled demonstration file is a valid single plot', () => {
 const sample = readFileSync(new URL('../src/data/sample-plot.json', import.meta.url), 'utf8').replace(/^\uFEFF/, '')
 const parsed = readPlace(sample)
 assert.ok('place' in parsed)
 assert.ok('outline' in parsePlace(parsed.place))
 assert.match(sample, /demonstration/)
})
