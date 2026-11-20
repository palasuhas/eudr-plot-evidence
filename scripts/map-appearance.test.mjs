/**
 * PURPOSE
 *
 *   Proves that switching the map to dark and back restores every layer's original day colour,
 *   including colours written as expressions and colours the style never set.
 *
 * SUMMARY
 *
 *   - Runs on a stand-in map object, so it needs no browser.
 *
 * → ../src/lib/map-appearance.ts
 */
import assert from 'node:assert/strict'
import test from 'node:test'
import { basemapMode } from '../src/lib/map-appearance.ts'

test('night cartography restores the original day colors, expressions and unset overrides', () => {
  const dayWater = ['interpolate', ['linear'], ['zoom'], 4, '#accddd', 10, '#b6d1dc']
  const layers = [{ id: 'lake', type: 'fill', 'source-layer': 'water' }, { id: 'name', type: 'symbol' }]
  const values = new Map([['lake:fill-color', dayWater]])
  const writes = []
  const apply = basemapMode({
    getStyle: () => ({ layers }),
    getPaintProperty: (layer, property) => values.get(layer + ':' + property),
    setPaintProperty: (layer, property, value) => {
      writes.push(property)
      values.set(layer + ':' + property, value)
    },
  })
  apply(false)
  assert.equal(writes.length, 0)
  apply(true)
  assert.equal(values.get('lake:fill-color'), '#344f61')
  assert.equal(values.get('name:text-color'), '#e4e8dc')
  const initialWrites = writes.length
  apply(true)
  assert.equal(writes.length, initialWrites)
  apply(false)
  assert.deepEqual(values.get('lake:fill-color'), dayWater)
  assert.equal(values.get('name:text-color'), undefined)
})
