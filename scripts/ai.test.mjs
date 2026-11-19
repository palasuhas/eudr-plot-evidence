/**
 * PURPOSE
 *
 *   Proves Deforest Lens's AI door keeps its promises without spending anything: it sends only what each job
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

test('without the AI key a request is not counted and shows a sentence, beside the key counting it (RVF-W4)', async () => {
  const { post } = recorded(PLAIN)
  let counted = 0
  const count = async () => { counted++; return true }
  delete process.env.OPENROUTER_API_KEY
  try {
    const reply = await aiRoute(request(EXPLAIN), { post, count })
    assert.equal(reply.status, 502)
    assert.equal(typeof reply.body.error, 'string')
    assert.equal(counted, 0, 'nothing counted without the key')
  } finally {
    process.env.OPENROUTER_API_KEY = 'test-only'
  }
  assert.equal((await aiRoute(request(EXPLAIN), { post, count })).status, 200)
  assert.equal(counted, 1, 'counted once with the key')
})

/* s12, task 17: task 13's messy German CSV, described by code, with recorded suggestions. */
const { readCsv, describe } = await import('@/lib/spreadsheet')
const MESSY = [
  'Längengrad;Breitengrad;Fläche (ha);Betrieb',
  '-4,123456;5,123456;2,5;"Hof; Nord"',
  '-5,1;6,2;1;Hof Süd',
  ';;;',
  '-5,4;6,4;3;"Hof ""West"""',
].join('\n')
const columns = describe(readCsv(MESSY))
const COLUMNS = { job: 'columns', input: { columns } }

test('a column suggestion pre-fills the choices, and the request holds no cell value', async () => {
  const { post, sent } = recorded('{"latitude": "B", "longitude": "A", "area": "C", "name": "D"}')
  const reply = await aiRoute(request(COLUMNS), { post, count: signedIn })
  assert.equal(reply.status, 200)
  assert.deepEqual(reply.body, { suggestion: { latitude: 1, longitude: 0, area: 2, name: 3 }, label: 'AI-generated' })
  const text = JSON.stringify(sent[0].body.messages)
  assert.ok(text.includes('Breitengrad') && text.includes('Betrieb'), 'the headings are sent')
  for (const cell of ['4,123456', '5,123456', '2,5', 'Hof', '120', '6,2']) assert.ok(!text.includes(cell), `no cell value: ${cell}`)
})

test('a suggestion naming no column, or a column wrong for its role, is dropped; the rest stays', async () => {
  // E names no column; D (farm names, text) cannot hold latitudes.
  const { post } = recorded('{"latitude": "D", "longitude": "A", "area": "E", "name": "D"}')
  const reply = await aiRoute(request(COLUMNS), { post, count: signedIn })
  assert.equal(reply.status, 200)
  assert.deepEqual(reply.body.suggestion, { latitude: null, longitude: 0, area: null, name: 3 })
})

test('an answer that is not the JSON asked for is refused, beside the same request accepted', async () => {
  const { post } = recorded('The latitude is probably in column B.')
  assert.equal((await aiRoute(request(COLUMNS), { post, count: signedIn })).status, 502)
  const { post: good } = recorded('```json\n{"latitude": "B", "longitude": "A", "area": null, "name": null}\n```')
  assert.equal((await aiRoute(request(COLUMNS), { post: good, count: signedIn })).status, 200)
})

test('a column description with anything but heading, kinds and a blank count is rebuilt without it', async () => {
  const { post, sent } = recorded('{"latitude": "B", "longitude": "A", "area": null, "name": null}')
  const leaky = { job: 'columns', input: { columns: columns.map((c) => ({ ...c, range: { min: 5.123456, max: 120 } })) } }
  assert.equal((await aiRoute(request(leaky), { post, count: signedIn })).status, 200)
  assert.ok(!JSON.stringify(sent[0].body.messages).includes('5.123456'), 'the range, made of cell values, is not sent')
})

/* s13, task 18: code's categories and its disagreement rule, then the summary job. */
const wording = await import('@/lib/wording')
const { plotCategories, mapsDisagree } = wording
const line = (value) => ({ value })
const AGREE = { gfc2020: line({ forest: 0.62, notForest: 0.38, notCovered: 0 }), hansen: line({ years: [{ year: 2023, hectares: 1.2 }], notCovered: 0 }) }
const DISAGREE = { gfc2020: line({ forest: 0, notForest: 1, notCovered: 0 }), hansen: line({ years: [{ year: 2022, hectares: 0.4 }], notCovered: 0 }) }

test('code sorts each map\'s answer into a category and finds disagreement by its written rule', () => {
  assert.deepEqual(plotCategories(AGREE), { gfc2020: 'forest', hansen: 'loss' })
  assert.equal(mapsDisagree(plotCategories(AGREE)), false, 'forest then loss: the maps agree (the control)')
  assert.deepEqual(plotCategories(DISAGREE), { gfc2020: 'no-forest', hansen: 'loss' })
  assert.equal(mapsDisagree(plotCategories(DISAGREE)), true, 'no forest yet loss recorded: the maps disagree')
  assert.deepEqual(plotCategories({ gfc2020: line('Not available'), hansen: line({ years: [], notCovered: 1 }) }), { gfc2020: 'not-available', hansen: 'not-covered' })

})

test('a map covering only part of the plot says "none" only of that part, and is no disagreement (DR3-2)', () => {
  const PART = { gfc2020: line({ forest: 0, notForest: 0.6, notCovered: 0.4 }), hansen: line({ years: [{ year: 2022, hectares: 0.4 }], notCovered: 0 }) }
  assert.deepEqual(plotCategories(PART), { gfc2020: 'part-no-forest', hansen: 'loss' })
  assert.equal(mapsDisagree(plotCategories(PART)), false, 'the loss may lie in the part the forest map does not cover')
  const partLoss = { gfc2020: line({ forest: 0.5, notForest: 0.5, notCovered: 0 }), hansen: line({ years: [{ year: 2022, hectares: 0 }], notCovered: 0.3 }) }
  assert.deepEqual(plotCategories(partLoss), { gfc2020: 'forest', hansen: 'part-no-loss' })
  // The controls: forest or loss seen in the covered part keeps its plain category.
  const partForest = { gfc2020: line({ forest: 0.2, notForest: 0.4, notCovered: 0.4 }), hansen: line({ years: [{ year: 2022, hectares: 0.4 }], notCovered: 0.3 }) }
  assert.deepEqual(plotCategories(partForest), { gfc2020: 'forest', hansen: 'loss' })
  const { GFC2020_CATEGORIES, HANSEN_CATEGORIES } = wording
  for (const words of [...Object.values(GFC2020_CATEGORIES), ...Object.values(HANSEN_CATEGORIES)]) assert.ok(!/\d/.test(words), words)
})

test('a summary request holds only the map names, code\'s categories and the agreement, nothing of the plot', async () => {
  for (const [answer, says] of [[AGREE, 'found no disagreement'], [DISAGREE, 'found that these two maps disagree']]) {
    const { post, sent } = recorded('The forest map shows forest on part of the plot, and the loss map records tree cover lost there since.')
    const leaky = { job: 'summary', input: { ...plotCategories(answer), coordinates: [[-63, -9.9]], hectares: 30.2, country: 'BR', year: 2022 } }
    const reply = await aiRoute(request(leaky), { post, count: signedIn })
    assert.equal(reply.status, 200)
    assert.equal(reply.body.label, 'AI-generated')
    const text = JSON.stringify(sent[0].body.messages)
    assert.ok(text.includes('JRC Global Forest Cover') && text.includes('Global Forest Change') && text.includes(says), says)
    // The user message names the maps without a digit, so an answer repeating a name is not refused (CR10-1).
    assert.ok(!/\d/.test(sent[0].body.messages[1].content), 'the summary request holds no digit')
    for (const leak of ['-63', '-9.9', '30.2', 'BR', '2022', '0.62', '0.4']) assert.ok(!text.includes(leak), `nothing of the plot: ${leak}`)
  }
})

test('a summary with a verdict word is refused, beside a plain one shown', async () => {
  const plain = recorded('The forest map shows no forest on the plot, while the loss map records tree cover lost there, so the maps disagree.')
  assert.equal((await aiRoute(request({ job: 'summary', input: plotCategories(DISAGREE) }), { post: plain.post, count: signedIn })).status, 200)
  const verdict = recorded('The maps disagree, but the plot looks deforestation-free.')
  const reply = await aiRoute(request({ job: 'summary', input: plotCategories(DISAGREE) }), { post: verdict.post, count: signedIn })
  assert.equal(reply.status, 502)
  assert.ok(!JSON.stringify(reply.body).includes('deforestation-free'))
  assert.equal((await aiRoute(request({ job: 'summary', input: { gfc2020: 'forest', hansen: 'made-up' } }), { post: plain.post, count: signedIn })).status, 400)
})

test('a sheet with no heading row sends none of its top row, beside real headings kept (SEC3-1, SEC10-1)', async () => {
  const noHeadings = describe(readCsv(['-4.123456;5.123456;Hof Nord', '-5.1;6.2;Hof Süd'].join('\n')))
  const { post, sent } = recorded('{"latitude": null, "longitude": null, "area": null, "name": null}')
  assert.equal((await aiRoute(request({ job: 'columns', input: { columns: noHeadings } }), { post, count: signedIn })).status, 200)
  const text = JSON.stringify(sent[0].body.messages)
  assert.ok(!text.includes('4.123456') && !text.includes('5.123456'), "the top row's coordinates are not sent")
  assert.ok(!text.includes('Hof Nord'), "the top row's plot name is not sent either (SEC10-1)")
  // Locations written in degrees, and a sheet with no number column, send no heading either.
  for (const rows of [['5°07\'24"N;1°15\'W;Hof Nord', '5°08\'00"N;1°16\'W;Hof Süd'], ['Hof Nord;Kumasi', 'Hof Süd;Obuasi']]) {
    const blanked = recorded('{"latitude": null, "longitude": null, "area": null, "name": null}')
    await aiRoute(request({ job: 'columns', input: { columns: describe(readCsv(rows.join('\n'))) } }), { post: blanked.post, count: signedIn })
    assert.ok(!JSON.stringify(blanked.sent[0].body.messages).includes('Hof Nord'), `no top-row value sent for ${rows[0]}`)
  }
  const kept = recorded('{"latitude": "B", "longitude": "A", "area": null, "name": null}')
  await aiRoute(request(COLUMNS), { post: kept.post, count: signedIn })
  assert.ok(JSON.stringify(kept.sent[0].body.messages).includes('Breitengrad'), 'real headings are still sent (the control)')
})
