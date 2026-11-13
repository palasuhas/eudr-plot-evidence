/**
 * PURPOSE
 *
 *   A plot's outline decides which part of every map is read, so a broken or swapped outline
 *   would quietly give a wrong answer. This sends the door good outlines, circles and files
 *   beside bad ones, and shows each good one accepted next to every refusal.
 *
 * SUMMARY
 *
 *   - A drawn outline, a pasted GeoJSON text and an EU-style file are accepted.
 *   - An outline that does not close, crosses itself, has too few corners, has swapped
 *     coordinates, or is over the area cap is refused with a sentence.
 *   - A circle comes out as a closed polygon of the right area; a radius of zero or over the cap
 *     is refused.
 *   - A file with several plots comes back as a list, a bad plot in it carrying its own sentence.
 *   - Text that is not GeoJSON, and a file with no outlines, are refused.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   SQUARE is about 1 km a side near the equator, so about 100 ha, below any cap task 1 sets.
 *   Each refusal test also runs SQUARE through the same call, so a door that refused everything
 *   would fail here.
 *
 * → ../src/lib/geometry.ts
 * → ../docs/decisions/code.md#a-refusal-proves-nothing-without-the-same-operation-succeeding
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parsePlace, MAX_HECTARES, MAX_RADIUS_METRES, MAX_CORNERS } from '@/lib/geometry'

/* About 1 km by 1 km in Rondônia. */
const SQUARE = {
  type: 'Polygon',
  coordinates: [[[-63, -9.9], [-62.991, -9.9], [-62.991, -9.909], [-63, -9.909], [-63, -9.9]]],
}
const feature = (geometry, properties = {}) => ({ type: 'Feature', properties, geometry })
const accepted = (input) => {
  const place = parsePlace(input)
  assert.ok('outline' in place, `refused: ${place.error}`)
  return place.outline
}

test('a drawn outline is accepted with its area', () => {
  const outline = accepted({ geojson: SQUARE })
  assert.equal(outline.polygons.length, 1)
  assert.ok(outline.hectares > 95 && outline.hectares < 105, `area ${outline.hectares}`)
})

test('pasted text and an EU-style feature are accepted, the place name kept', () => {
  accepted({ geojson: JSON.stringify(SQUARE) })
  const outline = accepted({ geojson: { type: 'FeatureCollection', features: [feature(SQUARE, { ProductionPlace: 'Farm A' })] } })
  assert.equal(outline.name, 'Farm A')
})

test('a hole is taken off the area', () => {
  const hole = [[-62.998, -9.902], [-62.998, -9.907], [-62.993, -9.907], [-62.993, -9.902], [-62.998, -9.902]]
  const withHole = accepted({ geojson: { type: 'Polygon', coordinates: [SQUARE.coordinates[0], hole] } })
  assert.ok(withHole.hectares < accepted({ geojson: SQUARE }).hectares - 20)
})

const ring = SQUARE.coordinates[0]
const BAD = [
  ['an outline that does not close', ring.slice(0, 4), /does not close/],
  ['an outline that crosses itself', [[-63, -9.9], [-62.991, -9.909], [-62.991, -9.9], [-63, -9.909], [-63, -9.9]], /crosses itself/],
  ['an outline with two corners', [[-63, -9.9], [-62.991, -9.9], [-63, -9.9]], /three different corners/],
  ['swapped latitude and longitude', ring.map(([lon, lat]) => [lat, lon * 1.5]), /swapped/],
  ['text for a corner', [['-63', '-9.9'], ...ring.slice(1)], /pair of numbers/],
  ['too many corners', Array.from({ length: MAX_CORNERS + 2 }, (_, i) => [-63 + i * 1e-6, -9.9]), /too many corners/],
]

for (const [what, coordinates, message] of BAD) {
  test(`${what} is refused in words, beside a good outline accepted`, () => {
    const refused = parsePlace({ geojson: { type: 'Polygon', coordinates: [coordinates] } })
    assert.ok('error' in refused, `${what} was accepted`)
    assert.match(refused.error, message)
    assert.ok(refused.error.endsWith('.'), 'a refusal is a sentence')
    accepted({ geojson: SQUARE })
  })
}

test('an outline over the area cap is refused, one under it accepted', () => {
  const side = Math.sqrt(MAX_HECTARES * 1.2 * 10_000) / 111_320 // degrees of about the right size
  const big = [[0, 0], [side, 0], [side, -side], [0, -side], [0, 0]]
  const refused = parsePlace({ geojson: { type: 'Polygon', coordinates: [big] } })
  assert.match(refused.error, /hectares\.$/)
  const fits = side * Math.sqrt(0.8 / 1.2)
  accepted({ geojson: { type: 'Polygon', coordinates: [[[0, 0], [fits, 0], [fits, -fits], [0, -fits], [0, 0]]] } })
})

test('a circle becomes a closed polygon of about the right area', () => {
  const outline = accepted({ latitude: -9.9, longitude: -63, radiusMetres: 500 })
  const [corners] = outline.polygons[0]
  assert.deepEqual(corners[0], corners.at(-1))
  const expected = (Math.PI * 500 * 500) / 10_000
  assert.ok(Math.abs(outline.hectares - expected) / expected < 0.01, `area ${outline.hectares}`)
})

test('a radius of zero, or over the cap, is refused beside one that fits', () => {
  assert.match(parsePlace({ latitude: -9.9, longitude: -63, radiusMetres: 0 }).error, /above zero/)
  assert.match(parsePlace({ latitude: -9.9, longitude: -63, radiusMetres: MAX_RADIUS_METRES + 1 }).error, /too large/)
  accepted({ latitude: -9.9, longitude: -63, radiusMetres: MAX_RADIUS_METRES })
  assert.match(parsePlace({ latitude: 95, longitude: -63, radiusMetres: 100 }).error, /Latitude/)
})

test('a file with several plots comes back as a list, a bad plot with its own sentence', () => {
  const open = { type: 'Polygon', coordinates: [ring.slice(0, 4)] }
  const place = parsePlace({
    geojson: {
      type: 'FeatureCollection',
      features: [
        feature(SQUARE, { ProductionPlace: 'Farm A' }),
        feature(open, { ProductionPlace: 'Farm B' }),
        feature({ type: 'Point', coordinates: [-63, -9.9] }),
      ],
    },
  })
  assert.ok('choices' in place)
  assert.equal(place.choices.length, 2, 'a point feature is not an outline')
  assert.equal(place.choices[0].name, 'Farm A')
  assert.ok('outline' in place.choices[0])
  assert.match(place.choices[1].error, /does not close/)
})

test('a file that is not GeoJSON, or has no outlines, is refused beside one that is', () => {
  assert.match(parsePlace({ geojson: 'lat,lon\n-9.9,-63' }).error, /could not be read as GeoJSON/)
  assert.match(parsePlace({ geojson: { type: 'Topology' } }).error, /could not be read as GeoJSON/)
  assert.match(
    parsePlace({ geojson: { type: 'FeatureCollection', features: [feature({ type: 'Point', coordinates: [0, 0] })] } }).error,
    /no plot outlines/,
  )
  accepted({ geojson: { type: 'FeatureCollection', features: [feature(SQUARE)] } })
})

/* Wrap-up: the size cap could be slipped past (P3-H1, P3-H2, P3-M1). */

test('a hole outside its outline is refused, beside a hole inside accepted', () => {
  const outside = [[-62.9, -9.8], [-62.0, -9.8], [-62.0, -10.5], [-62.9, -10.5], [-62.9, -9.8]]
  const refused = parsePlace({ geojson: { type: 'Polygon', coordinates: [ring, outside] } })
  assert.match(refused.error, /hole in the outline lies outside it/)
  const hole = [[-62.998, -9.902], [-62.998, -9.907], [-62.993, -9.907], [-62.993, -9.902], [-62.998, -9.902]]
  accepted({ geojson: { type: 'Polygon', coordinates: [ring, hole] } })
})

test('a sliver across the globe is refused, though its area is small, beside a normal plot', () => {
  const sliver = [[-170, -50], [170, 50], [170, 50.00001], [-170, -49.99999], [-170, -50]]
  const refused = parsePlace({ geojson: { type: 'Polygon', coordinates: [sliver] } })
  assert.match(refused.error, /stretches too far/)
  const pieces = { type: 'MultiPolygon', coordinates: [SQUARE.coordinates, [[[10, 50], [10.001, 50], [10.001, 49.999], [10, 49.999], [10, 50]]]] }
  assert.match(parsePlace({ geojson: pieces }).error, /stretches too far/)
  accepted({ geojson: SQUARE })
})

test('the largest circle is still accepted in the far north, where a degree is narrow', () => {
  accepted({ latitude: 69, longitude: 25, radiusMetres: MAX_RADIUS_METRES })
})

test('a file with more corners than the whole-file cap is refused before any is checked', () => {
  const big = Array.from({ length: 4_001 }, (_, i) => [-63 + Math.cos(i / 637) * 0.01, -9.9 + Math.sin(i / 637) * 0.01])
  big[4_000] = big[0]
  const features = Array.from({ length: 6 }, () => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [big] } }))
  assert.match(parsePlace({ geojson: { type: 'FeatureCollection', features } }).error, /too many corners to check.*in one file/)
  accepted({ geojson: { type: 'FeatureCollection', features: [feature(SQUARE)] } })
})
