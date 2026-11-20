/**
 * PURPOSE
 *
 *   The map's icon sheet only loads from a full web address. This pins that the short address
 *   the app's map server gives is completed, and that a full one is left alone.
 *
 * SUMMARY
 *
 *   - A short address gains this site's address; MapLibre's own check then accepts it.
 *   - A full address and a missing sheet come back unchanged.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   `new URL(url)` with no base is the check MapLibre 6 runs in normalizeSpriteURL, so the test
 *   shows the short path refused by it and the completed one accepted.
 *
 * → ../src/lib/sprite.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { absoluteSprite } from '@/lib/sprite'

const ORIGIN = 'https://eudr-plot-evidence.vercel.app'
const PATH = '/api/basemap/sprites/ofm_f384/ofm'

test('a short icon-sheet address gains the site, beside MapLibre refusing it short', () => {
  assert.throws(() => new URL(PATH))
  const full = absoluteSprite(PATH, ORIGIN)
  assert.equal(full, ORIGIN + PATH)
  assert.doesNotThrow(() => new URL(full))
  assert.deepEqual(absoluteSprite([{ id: 'ofm', url: PATH }], ORIGIN), [{ id: 'ofm', url: ORIGIN + PATH }])
})

test('a full address, or no icon sheet, is left as it is', () => {
  assert.equal(absoluteSprite('https://tiles.example/sprite', ORIGIN), 'https://tiles.example/sprite')
  assert.equal(absoluteSprite(undefined, ORIGIN), undefined)
})
