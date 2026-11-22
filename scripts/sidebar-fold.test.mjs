/**
 * PURPOSE
 *
 *   Proves the result's Expand gives the sidebar back the way the person left it (plan 10, P10D-5):
 *   open if it was open, folded if they had folded it, and open if they opened it while expanded.
 *
 * SUMMARY
 *
 *   - Each case sits beside its opposite: an open sidebar comes back open, a folded one stays folded.
 *   - Shrinking twice, or without an Expand, changes nothing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The store is one module-level value, so each test starts by setting it.
 *
 * → ../src/lib/sidebar-fold.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { foldForRoom, giveRoomBack, isFolded, setFolded } from '@/lib/sidebar-fold'


test('an open sidebar folds for room and opens again on shrink', () => {
  setFolded(false)
  foldForRoom()
  assert.equal(isFolded(), true)
  giveRoomBack()
  assert.equal(isFolded(), false)
})

test('a sidebar the person folded stays folded after shrink', () => {
  setFolded(true)
  foldForRoom()
  giveRoomBack()
  assert.equal(isFolded(), true)
})

test('a sidebar the person opened while expanded stays open, and a second shrink changes nothing', () => {
  setFolded(false)
  foldForRoom()
  setFolded(false)
  giveRoomBack()
  assert.equal(isFolded(), false)
  setFolded(true)
  giveRoomBack()
  assert.equal(isFolded(), true, 'a shrink with no Expand before it leaves the fold alone')
})

/* Review code-review: a fold the person makes while expanded is theirs, and Shrink leaves it. */
test('a sidebar the person folded again while expanded stays folded after shrink', () => {
  setFolded(false)
  foldForRoom()
  setFolded(false)
  setFolded(true)
  giveRoomBack()
  assert.equal(isFolded(), true)
})
