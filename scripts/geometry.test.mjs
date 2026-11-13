/**
 * PURPOSE
 *
 *   The maps must only ever be asked about a real place, and a person who types something wrong
 *   must be told what, in plain words. This sends the door a good point and a set of bad ones and
 *   shows the good one accepted beside every refusal.
 *
 * SUMMARY
 *
 *   - A valid point is accepted, as numbers and as typed text.
 *   - Out-of-range, non-numeric and missing coordinates are refused with a sentence.
 *   - A body over 4 MB is refused, whether or not it declares its size, and one just under passes.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Each refusal sits beside the same operation succeeding, so a door that refused everything
 *   would fail here. The requests go through readBody then parsePoint, the order the route uses.
 *
 * → ../src/lib/geometry.ts
 * → ../docs/decisions/code.md#a-refusal-proves-nothing-without-the-same-operation-succeeding
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readBody, parsePoint, MAX_BODY_BYTES } from '@/lib/geometry'

const post = (body, headers = {}) =>
  new Request('http://localhost/api/lookup', { method: 'POST', body, headers, duplex: 'half' })

async function intake(request) {
  const read = await readBody(request)
  return 'error' in read ? read : parsePoint(read.body)
}

const VALID = { latitude: -4.5, longitude: -64 }

test('a valid point is accepted, as numbers and as typed text', async () => {
  assert.deepEqual(await intake(post(JSON.stringify(VALID))), { point: VALID })
  assert.deepEqual(parsePoint({ latitude: ' -4.5 ', longitude: '-64' }), { point: VALID })
  assert.deepEqual(parsePoint({ latitude: 90, longitude: -180 }), { point: { latitude: 90, longitude: -180 } })
})

const BAD = [
  ['latitude above 90', { latitude: 90.1, longitude: 0 }, /Latitude/],
  ['latitude below -90', { latitude: -91, longitude: 0 }, /Latitude/],
  ['longitude above 180', { latitude: 0, longitude: 180.5 }, /Longitude/],
  ['longitude below -180', { latitude: 0, longitude: -200 }, /Longitude/],
  ['text for a latitude', { latitude: 'north', longitude: 0 }, /Latitude/],
  ['a number with text after it', { latitude: '12abc', longitude: 0 }, /Latitude/],
  ['exponent notation', { latitude: '1e2', longitude: 0 }, /Latitude/],
  ['an empty longitude', { latitude: 0, longitude: '' }, /Longitude/],
  ['infinity', { latitude: 0, longitude: Infinity }, /Longitude/],
  ['a missing longitude', { latitude: 0 }, /Longitude/],
  ['an array', [1, 2], /Latitude/],
  ['nothing', null, /Latitude/],
]

for (const [what, input, message] of BAD) {
  test(`${what} is refused in words, beside a valid point accepted`, () => {
    const refused = parsePoint(input)
    assert.ok('error' in refused, `${what} was accepted`)
    assert.match(refused.error, message)
    assert.ok(refused.error.endsWith('.'), 'a refusal is a sentence')
    assert.deepEqual(parsePoint(VALID), { point: VALID })
  })
}

test('a body that is not JSON is refused in words', async () => {
  const refused = await intake(post('latitude=-4.5'))
  assert.match(refused.error, /could not be read/)
})

test('a body over 4 MB is refused by its declared size, and by its real size', async () => {
  const big = JSON.stringify({ ...VALID, padding: 'x'.repeat(MAX_BODY_BYTES) })
  const declared = await intake(post(big, { 'content-length': String(big.length) }))
  assert.equal(declared.error, 'That is too much to send at once. The limit is 4 MB.')
  assert.equal(declared.status, 413)

  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(big))
      controller.close()
    },
  })
  const undeclared = await intake(post(stream))
  assert.match(undeclared.error, /too much to send at once/)
  assert.equal(undeclared.status, 413)
})

test('a body just under 4 MB is read', async () => {
  const fits = JSON.stringify({ ...VALID, padding: 'x'.repeat(MAX_BODY_BYTES - 100) })
  assert.ok(fits.length <= MAX_BODY_BYTES)
  assert.deepEqual(await intake(post(fits)), { point: VALID })
})
