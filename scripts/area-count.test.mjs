/**
 * PURPOSE
 *
 *   The hectares a person sees while drawing must be the hectares the server holds the plot to. If
 *   the two disagreed, the map would call a shape fine and the lookup would then refuse it.
 *
 * SUMMARY
 *
 *   - One square just under the limit and one just over: the page's test and the server's answer
 *     agree on both, so a check that always refuses, or never does, fails.
 *   - The count names the area and the limit.
 *
 * → ../src/components/AreaCount.tsx, ../src/lib/geometry.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hectares, isTooLarge, MAX_HECTARES, parsePlace } from '@/lib/geometry'
import { AREA_LIMIT, areaOfLimit } from '@/lib/wording'

const square = (side) => [[[-63, -9.9], [-63 + side, -9.9], [-63 + side, -9.9 + side], [-63, -9.9 + side], [-63, -9.9]]]

test('the page and the server agree on both sides of the limit', () => {
  /* The side of a 10,000 ha square here, from one small enough that its area grows evenly. */
  const side = 0.01 * Math.sqrt(MAX_HECTARES / hectares([square(0.01)]))
  for (const [scale, over] of [[0.998, false], [1.002, true]]) {
    const coordinates = square(side * scale)
    assert.equal(isTooLarge(hectares([coordinates])), over)
    assert.equal('error' in parsePlace({ geojson: { type: 'Polygon', coordinates } }), over)
  }
})

test('the count names the area and the limit', () => {
  assert.equal(AREA_LIMIT, 'Up to 10,000 hectares')
  assert.equal(areaOfLimit(2431.52), '2,431.5 of 10,000 hectares')
  assert.equal(areaOfLimit(0.034), '0.034 of 10,000 hectares', 'a small plot reads as nothing')
  assert.equal(areaOfLimit(0), '0 of 10,000 hectares')
})
