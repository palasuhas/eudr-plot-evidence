/**
 * PURPOSE
 *
 *   Proves the intro tour opens for a newcomer and for nobody else, and that its card always
 *   stands where it can be read.
 *
 * SUMMARY
 *
 *   - A browser that has never seen it gets the first stop; one that closed or finished it does
 *     not; "Take a tour" opens it again.
 *   - A browser that refuses storage is not shown a tour it could never remember closing.
 *   - The card stays inside the window, beside what it points at and not over it where there is room.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The tour's state is one value per page load, so each case imports the module afresh.
 *
 * → ../src/lib/tour.ts, ./tour-browser.mjs
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'

let load = 0
/** A page load in a browser whose storage holds `kept`, or refuses to be read. */
async function visit(kept, { refuses = false } = {}) {
  const store = new Map(kept ? [['eudr:toured', kept]] : [])
  const refuse = () => { throw new Error('Storage is disabled') }
  globalThis.localStorage = refuses
    ? { getItem: refuse, setItem: refuse }
    : { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) }
  return { tour: await import(`../src/lib/tour.ts?load=${++load}`), store }
}

test('a first visit opens at the first stop, and a browser that has seen it does not', async () => {
  assert.equal((await visit()).tour.tourState(), 0)
  assert.equal((await visit('skipped')).tour.tourState(), 'skipped')
  assert.equal((await visit('done')).tour.tourState(), 'done')
  assert.equal((await visit('something else')).tour.tourState(), 0)
})

test('closing is remembered, and Take a tour still opens it', async () => {
  const { tour, store } = await visit()
  tour.tourState()
  tour.endTour('skipped')
  assert.equal(tour.tourState(), 'skipped')
  assert.equal(store.get('eudr:toured'), 'skipped')
  tour.showStop(0)
  assert.equal(tour.tourState(), 0)
})

test('leaving the page mid-tour shuts it for this visit only, and leaves a finished one as it was', async () => {
  const { tour, store } = await visit()
  tour.tourState()
  tour.leaveTour()
  assert.equal(tour.tourState(), 'skipped')
  assert.equal(store.size, 0)
  tour.endTour('done')
  tour.leaveTour()
  assert.equal(tour.tourState(), 'done')
})

test('a browser that refuses storage gets no tour by itself, and can still take one', async () => {
  const { tour } = await visit(null, { refuses: true })
  assert.equal(tour.tourState(), 'done')
  tour.showStop(0)
  assert.equal(tour.tourState(), 0)
  tour.endTour('done')
  assert.equal(tour.tourState(), 'done')
})

test('the card stands beside, under or over what it points at, and always inside the window', async () => {
  const { standAt, GAP, EDGE } = (await visit()).tour
  const card = { width: 320, height: 160 }
  const desktop = { width: 1440, height: 900 }, phone = { width: 375, height: 667 }
  const link = { left: 12, top: 100, width: 184, height: 32 }

  assert.deepEqual(standAt(null, card, desktop), { left: 560, top: 370 }, 'the middle, with nothing to point at')
  assert.deepEqual(standAt(link, card, desktop, 'right'), { left: 196 + GAP, top: 100 }, 'beside a sidebar link')
  assert.equal(standAt(link, card, phone, 'right').top, 132 + GAP, 'under it when there is no room beside')
  const form = { left: 500, top: 300, width: 600, height: 200 }
  assert.deepEqual(standAt(form, card, desktop), { left: 640, top: 500 + GAP }, 'under, centred')
  const low = { ...form, top: 600 }
  assert.equal(standAt(low, card, desktop).top, 600 - GAP - card.height, 'over it near the foot')

  for (const room of [desktop, phone]) {
    for (const left of [-50, 0, room.width - 20]) {
      for (const top of [-50, 0, room.height - 20]) {
        for (const height of [20, room.height]) {
          for (const side of [undefined, 'right']) {
            const at = standAt({ left, top, width: 40, height }, card, room, side)
            assert.ok(at.left >= EDGE && at.left + card.width <= room.width - EDGE, `sideways at ${left}, ${top}`)
            assert.ok(at.top >= EDGE && at.top + card.height <= room.height - EDGE, `up and down at ${left}, ${top}`)
          }
        }
      }
    }
  }
})
