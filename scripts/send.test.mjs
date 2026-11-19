/**
 * PURPOSE
 *   Every lookup on the page, the whole-file lookup included, sends its request through one helper
 *   (plan 4, P4R-6), so a fix to how a request is sent or a failure reads reaches all of them. This
 *   check holds that helper to what each caller relies on.
 * SUMMARY
 *   - post: the answer's status and JSON come back, a page that is not JSON comes back as no body,
 *     the queue's deadline signal reaches the request, and a request that never left throws.
 *   - send: an answer comes back as the answer (the control), a refusal in the server's own
 *     words, a page that is not JSON as the server not answering, and a request that never left
 *     says so.
 *   - No lookup component sends a request of its own.
 * THE DETAIL, FOR DEVELOPERS
 *   fetch is swapped for a stand-in on globalThis for each test, so nothing leaves the machine.
 * → ../src/lib/send.ts, ../src/components/PlotQueue.tsx
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { post, send } from '@/lib/send'
import { LOOKUP_NOT_SENT, SERVER_DID_NOT_ANSWER } from '@/lib/wording'

const realFetch = globalThis.fetch
const answering = (status, text) => async (url, init) => {
  answering.last = { url, init }
  return new Response(text, { status, headers: { 'content-type': 'application/json' } })
}
const offline = async () => {
  throw new TypeError('Failed to fetch')
}
const withFetch = async (fake, work) => {
  globalThis.fetch = fake
  try {
    return await work()
  } finally {
    globalThis.fetch = realFetch
  }
}

test('post returns the status and body, carries the signal, and throws when nothing left', async () => {
  const signal = new AbortController().signal
  const reply = await withFetch(answering(429, '{"error":"Slow down."}'), () => post('/api/lookup', { a: 1 }, signal))
  assert.deepEqual(reply, { ok: false, status: 429, body: { error: 'Slow down.' } })
  assert.equal(answering.last.init.signal, signal)
  assert.equal(answering.last.init.method, 'POST')
  assert.equal(answering.last.init.body, '{"a":1}')
  assert.deepEqual(await withFetch(answering(504, 'An error occurred'), () => post('/api/lookup', {})), { ok: false, status: 504, body: null })
  await assert.rejects(withFetch(offline, () => post('/api/lookup', {})))
})

test('send gives the answer, the refusal in its own words, or one sentence saying why not', async () => {
  assert.deepEqual(await withFetch(answering(200, '{"gfc2020":1}'), () => send('/api/lookup', {})), { answer: { gfc2020: 1 } })
  assert.deepEqual(await withFetch(answering(400, '{"error":"No plot."}'), () => send('/api/lookup', {})), { error: 'No plot.' })
  assert.deepEqual(await withFetch(answering(504, 'An error occurred'), () => send('/api/lookup', {})), { error: SERVER_DID_NOT_ANSWER })
  assert.deepEqual(await withFetch(offline, () => send('/api/lookup', {})), { error: LOOKUP_NOT_SENT })
})

test('no lookup component sends a request of its own (P4R-6)', () => {
  const queue = readFileSync(new URL('../src/components/PlotQueue.tsx', import.meta.url), 'utf8')
  assert.match(queue, /await post\("\/api\/lookup", request, signal\)/, 'the control: the queue uses the helper')
  for (const name of readdirSync(new URL('../src/components/', import.meta.url))) {
    const text = readFileSync(new URL(`../src/components/${name}`, import.meta.url), 'utf8')
    assert.doesNotMatch(text, /fetch\(\s*["'`]\/api\/lookup/, name)
  }
})
