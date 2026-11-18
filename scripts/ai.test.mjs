/**
 * PURPOSE
 *
 *   Proves S3's AI door keeps its promises without spending anything: it sends only what each job
 *   allows and never a coordinate, it refuses an answer with a digit, a number word or a verdict
 *   word, it answers only a signed-in person within the daily limit, and every answer it shows is
 *   labelled AI-generated.
 *
 * SUMMARY
 *
 *   - Offline: the AI is a stand-in that replays recorded answers, and the daily count is a
 *     stand-in, so no key is spent and no database is reached.
 *   - Each refusal is shown beside the same request accepted (code.md: a refusal proves nothing
 *     without the same operation succeeding).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   OPENROUTER_API_KEY is set to a dummy for this process; the stand-in never sends it anywhere.
 *   One live request, with its cost, is recorded in the task's row, not here.
 *
 * → ../src/lib/ai.ts, ../src/app/api/ai/route.ts
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'

process.env.OPENROUTER_API_KEY = 'test-only'
const { aiRoute, refusal, explainInput, DAILY_LIMIT, MODEL } = await import('@/lib/ai')

const ORIGIN = 'http://127.0.0.1:3000'
const request = (body, { origin = ORIGIN } = {}) =>
  new Request(`${ORIGIN}/api/ai`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', host: '127.0.0.1:3000', ...(origin ? { origin } : {}) },
    body: JSON.stringify(body),
  })

/* A stand-in OpenRouter that answers with `text` and records what it was sent. */
function recorded(text) {
  const sent = []
  const post = async (url, init) => {
    sent.push({ url, body: JSON.parse(init.body) })
    return Response.json({ choices: [{ message: { content: text } }], usage: { cost: 0.00004 } })
  }
  return { post, sent }
}
const signedIn = async () => true
const PLAIN = 'Your file has a plot whose outline does not end where it starts. Close the outline by repeating its starting corner at the end.'
const EXPLAIN = { job: 'explain', input: { codes: ['polygon-not-closed', 'area-not-number'], fields: ['Area'] } }

test('an accepted answer is shown, labelled AI-generated, from the pinned model', async () => {
  const { post, sent } = recorded(PLAIN)
  const reply = await aiRoute(request(EXPLAIN), { post, count: signedIn })
  assert.equal(reply.status, 200)
  assert.deepEqual(reply.body, { text: PLAIN, label: 'AI-generated' })
  assert.equal(sent[0].body.model, MODEL)
  assert.equal(sent[0].body.provider.data_collection, 'deny')
})

test('the request holds the codes, their sentences and field names, and no coordinate or plot name', async () => {
  const { post, sent } = recorded(PLAIN)
  const withPlace = { job: 'explain', input: { ...EXPLAIN.input, coordinates: [[-63.0, -9.9]], name: 'Fazenda Boa Vista' } }
  await aiRoute(request(withPlace), { post, count: signedIn })
  const text = JSON.stringify(sent[0].body.messages)
  assert.ok(text.includes('polygon-not-closed') && text.includes('Area'), 'the codes and field names are sent')
  assert.ok(!text.includes('-63') && !text.includes('-9.9') && !text.includes('Fazenda'), 'no coordinate or plot name is sent')
})

test('each refusal rule refuses its answer, beside a plain one accepted', async () => {
  assert.equal(refusal(PLAIN), null, 'the control')
  for (const [text, why] of [
    ['The file is over 25 MB.', 'digit'],
    ['Two of the corners repeat.', 'number word'],
    ['When fixed, the file is compliant.', 'verdict word'],
    ['After this change the plot will pass.', 'verdict word'],
    ['This plot looks low risk.', 'verdict word'],
    ['The outline is now deforestation-free.', 'verdict word'],
    ['   ', 'empty'],
  ]) assert.equal(refusal(text), why, text)
})

test('a refused answer shows none of its text', async () => {
  const { post } = recorded('Your file is approved once you close the outline.')
  const reply = await aiRoute(request(EXPLAIN), { post, count: signedIn })
  assert.equal(reply.status, 502)
  assert.ok(!JSON.stringify(reply.body).includes('approved'))
})

test('signed out is refused, beside signed in accepted, and the AI is not asked', async () => {
  const { post, sent } = recorded(PLAIN)
  assert.equal((await aiRoute(request(EXPLAIN), { post, count: async () => null })).status, 401)
  assert.equal(sent.length, 0, 'nothing was sent signed out')
  assert.equal((await aiRoute(request(EXPLAIN), { post, count: signedIn })).status, 200)
})

test(`past the daily limit of ${DAILY_LIMIT} a request is refused, and the AI is not asked`, async () => {
  let calls = 0
  const count = async () => ++calls <= DAILY_LIMIT
  const { post, sent } = recorded(PLAIN)
  const statuses = []
  for (let i = 0; i <= DAILY_LIMIT; i++) statuses.push((await aiRoute(request(EXPLAIN), { post, count })).status)
  assert.deepEqual(statuses.slice(0, DAILY_LIMIT), Array(DAILY_LIMIT).fill(200))
  assert.equal(statuses[DAILY_LIMIT], 429)
  assert.equal(sent.length, DAILY_LIMIT)
})

test('another site, an unknown job, an unknown code or field are refused before anything is counted', async () => {
  let counted = 0
  const count = async () => (counted++, true)
  const { post } = recorded(PLAIN)
  assert.equal((await aiRoute(request(EXPLAIN, { origin: 'https://elsewhere.example' }), { post, count })).status, 403)
  assert.equal((await aiRoute(request({ job: 'poem', input: {} }), { post, count })).status, 400)
  assert.equal((await aiRoute(request({ job: 'explain', input: { codes: ['made-up'], fields: [] } }), { post, count })).status, 400)
  assert.equal((await aiRoute(request({ job: 'explain', input: { codes: ['polygon-not-closed'], fields: ['FarmerSecret'] } }), { post, count })).status, 400)
  assert.equal(counted, 0)
  assert.equal(explainInput(EXPLAIN.input)?.codes.length, 2, 'the control input is accepted')
})

test('an AI that fails or answers nothing shows a sentence, not an error page', async () => {
  const failing = async () => new Response('busy', { status: 503 })
  assert.equal((await aiRoute(request(EXPLAIN), { post: failing, count: signedIn })).status, 502)
  const empty = async () => Response.json({ choices: [] })
  assert.equal((await aiRoute(request(EXPLAIN), { post: empty, count: signedIn })).status, 502)
})
