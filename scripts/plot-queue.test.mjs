/**
 * PURPOSE
 *
 *   Looking up a whole file must never send faster than the lookup's limit, or every visitor on
 *   the same address is turned away for a minute, and it must never lose a plot without saying so.
 *   This runs the queue on a fake clock against a stand-in lookup that answers, refuses with 429
 *   once, refuses with a reason, and hangs.
 *
 * SUMMARY
 *
 *   - Every plot ends answered, refused with its reason, or not looked up; none is dropped.
 *   - A 429 or a hang is tried once more; a second miss is "not looked up", a retry that works is answered.
 *   - Requests start at least two seconds apart, retries included, and never more than 30 in any minute.
 *   - Stop ends the run, and more than 100 plots are not all sent.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   fakeClock
 *     Time moves only when the queue sleeps. A hanging lookup runs out its own deadline by
 *     resolving the timeout the queue set for it, and moves the clock past it.
 *
 * → ../src/lib/plot-queue.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { runQueue, requestFor, GAP_MS, TIMEOUT_MS, MAX_QUEUE_PLOTS } from '@/lib/plot-queue'

function fakeClock() {
  let t = 0
  const deadlines = []
  return {
    now: () => t,
    sleep: async (ms) => {
      t += ms
    },
    timeout: () => new Promise((resolve) => deadlines.push(resolve)),
    runOutDeadline: () => {
      t += TIMEOUT_MS
      deadlines.at(-1)()
    },
  }
}

const outline = (name) => ({ type: 'Feature', properties: { name }, geometry: { type: 'Polygon', coordinates: [[[0, 0], [0, 1], [1, 1], [0, 0]]] } })
const point = () => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [-5.5, 7.5] } })

/* A stand-in lookup: each plot's name lists how it answers, attempt by attempt. */
function standIn(clock, script) {
  const starts = []
  const tries = {}
  const send = (request) => {
    starts.push(clock.now())
    const name = request.geojson?.properties.name ?? 'spot'
    tries[name] = (tries[name] ?? 0) + 1
    const step = script[name][tries[name] - 1] ?? script[name].at(-1)
    if (step === 'hang') {
      clock.runOutDeadline()
      return new Promise(() => {})
    }
    return Promise.resolve(step)
  }
  return { send, starts, tries }
}

async function run(plots, script, { stopAfter = Infinity } = {}) {
  const clock = fakeClock()
  const lookup = standIn(clock, script)
  const outcomes = []
  await runQueue({
    plots,
    send: lookup.send,
    onOutcome: (i, o) => {
      outcomes[i] = o
    },
    stopped: () => outcomes.filter(Boolean).length >= stopAfter,
    pacer: { nextStart: 0 },
    clock,
  })
  return { outcomes, ...lookup }
}

const OK = { status: 200, body: { ok: true } }
const BUSY = { status: 429, body: {} }
const TOO_BIG = { status: 400, body: { error: 'That plot stretches too far.' } }

test('every plot ends answered, refused with its reason, or not looked up', async () => {
  const { outcomes, tries } = await run(
    [
      outline('a'),
      outline('busy-once'),
      outline('busy'),
      outline('hang-once'),
      outline('hang'),
      outline('big'),
      point(),
      { type: 'Feature', geometry: { type: 'LineString', coordinates: [] } },
    ],
    { a: [OK], 'busy-once': [BUSY, OK], busy: [BUSY, BUSY], 'hang-once': ['hang', OK], hang: ['hang', 'hang'], big: [TOO_BIG], spot: [OK] },
  )
  assert.deepEqual(outcomes.map((o) => o.state), ['answered', 'answered', 'not-looked-up', 'answered', 'not-looked-up', 'refused', 'answered', 'not-sent'])
  assert.equal(outcomes[5].error, 'That plot stretches too far.')
  assert.deepEqual([tries.a, tries['busy-once'], tries.busy, tries['hang-once'], tries.hang, tries.big], [1, 2, 2, 2, 2, 1], 'one retry, and only for 429 or a hang')
})

test('requests start at least two seconds apart, and never more than 30 in a minute', async () => {
  const plots = Array.from({ length: 60 }, (_, i) => outline(i % 7 === 0 ? 'busy-once' : 'a'))
  const { starts, outcomes } = await run(plots, { a: [OK], 'busy-once': [BUSY, OK] })
  assert.equal(outcomes.length, 60)
  assert.ok(starts.length > 60, 'the retries were sent too')
  for (let i = 1; i < starts.length; i++) assert.ok(starts[i] - starts[i - 1] >= GAP_MS, `requests ${i - 1} and ${i} were ${starts[i] - starts[i - 1]} ms apart`)
  for (const start of starts) assert.ok(starts.filter((s) => s >= start && s < start + 60_000).length <= 30)
})

test('a point goes as a spot and an outline as itself', () => {
  assert.deepEqual(requestFor(point()), { latitude: 7.5, longitude: -5.5 })
  assert.ok('geojson' in requestFor(outline('o')))
  assert.equal(requestFor({ geometry: { type: 'MultiPoint', coordinates: [] } }), null)
})

test('stop ends the run, and no more than 100 plots are sent', async () => {
  const stopped = await run(Array.from({ length: 10 }, () => outline('a')), { a: [OK] }, { stopAfter: 3 })
  assert.equal(stopped.starts.length, 3)
  assert.deepEqual(stopped.outcomes.map((o) => o.state), [...Array(3).fill('answered'), ...Array(7).fill('not-looked-up')], 'the rest can be tried again')
  const many = await run(Array.from({ length: MAX_QUEUE_PLOTS + 5 }, () => outline('a')), { a: [OK] })
  assert.equal(many.starts.length, MAX_QUEUE_PLOTS)
})
