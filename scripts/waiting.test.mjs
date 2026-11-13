/**
 * PURPOSE
 *
 *   A wait must never flash a working state for a quick answer, and must always say something
 *   for a slow one. This pins the two moments the app's waits change at.
 *
 * SUMMARY
 *
 *   - Nothing before 0.4 s, words from 0.4 s, the seconds from 3 s.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   phaseAt is pure, so this needs no clock.
 *
 * → ../src/lib/waiting.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { phaseAt } from '@/lib/waiting'

test('a wait is quiet, then working, then long, at 0.4 s and 3 s', () => {
  assert.equal(phaseAt(null), 'idle')
  assert.equal(phaseAt(0), 'quiet')
  assert.equal(phaseAt(399), 'quiet')
  assert.equal(phaseAt(400), 'working')
  assert.equal(phaseAt(2999), 'working')
  assert.equal(phaseAt(3000), 'long')
})
