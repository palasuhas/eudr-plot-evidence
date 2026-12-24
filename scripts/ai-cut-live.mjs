/**
 * PURPOSE
 *
 *   An AI answer that runs out of room stops mid-sentence, and Deforest Lens now refuses it rather
 *   than show half an answer. That is only worth doing if cut answers are rare once each model is
 *   sent its own settings. This asks every AI job on every model on the menu the same thing five
 *   times, through this checkout's own AI route, and counts how many answers were cut.
 *
 * SUMMARY
 *
 *   - Run: node --conditions=react-server --import ./scripts/bundler-resolve.mjs
 *     --env-file=.env.local scripts/ai-cut-live.mjs
 *   - Paid: spends from the OpenRouter key in .env.local, about 50 requests, and stops before
 *     BUDGET dollars. Run only after the owner's go. The key is never printed. Not part of npm test.
 *   - No site, no account and no database: the route runs in this process with a stand-in for the
 *     daily count, so it tests this branch's code, not the live site's (owner, 2026-11-27, plan 13
 *     task 2, in place of ai-repeat-live.mjs, which signs up on the live site).
 *   - Prints one line per answer, then a table per job and model: shown, cut, refused, failed.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   post(), a wrapper around fetch
 *     The route hands back only its reply. The wrapper reads a copy of each OpenRouter reply for
 *     what the route does not pass on: why the model stopped (finish_reason) and the cost.
 *   The inputs
 *     The ones scripts/ai.test.mjs uses: two chat notes, the open outline with an area written as
 *     text, task 13's messy German spreadsheet as code describes it, a plot the maps call forest in
 *     2020 with loss since, and a pasted note with two pairs of coordinates.
 *
 * → ../src/lib/ai.ts, ../src/lib/ai-models.ts, ./ai.test.mjs, ./model-trial.mjs
 * → ../docs/plans/13-ai-and-checks/ai-and-checks-tasks.md
 */
const { aiRoute, providerConfigured } = await import('@/lib/ai')
const { MODELS } = await import('@/lib/ai-models')
const { readCsv, describe } = await import('@/lib/spreadsheet')

const RUNS = 5
const BUDGET = 0.25
/* A reply that names no cost is counted at this, far above any answer's real cost on the menu, so
 * the budget still stops the run (review P13-D8). */
const UNPRICED = 0.01
const ORIGIN = 'http://127.0.0.1:3000'

const MESSY = [
  'Längengrad;Breitengrad;Fläche (ha);Betrieb',
  '-4,123456;5,123456;2,5;"Hof; Nord"',
  '-5,1;6,2;1;Hof Süd',
  ';;;',
  '-5,4;6,4;3;"Hof ""West"""',
].join('\n')
const INPUTS = {
  'plot-chat': ['loss', 'partial_loss'],
  explain: { codes: ['polygon-not-closed', 'area-not-number'], fields: ['Area'] },
  summary: { gfc2020: 'forest', hansen: 'loss' },
  columns: { columns: describe(readCsv(MESSY)) },
  locate: { text: 'Hi, the new farm lies at 9.91 south and 63.02 west, near plot 99. The old one was at -9.95, -63.10.' },
}

/* Asked of ai.ts, the key's one reader, so this script never names the key (secrets.test.mjs). */
if (!providerConfigured()) {
  console.error('The OpenRouter key is not set: run with --env-file=.env.local')
  process.exit(1)
}

let spent = 0
let last = { finish: null, cost: null }
const post = async (url, init) => {
  const response = await fetch(url, init)
  const body = await response.clone().json().catch(() => null)
  last = { finish: body?.choices?.[0]?.finish_reason ?? null, cost: typeof body?.usage?.cost === 'number' ? body.usage.cost : null }
  spent += last.cost ?? UNPRICED
  return response
}
const request = (body) =>
  new Request(`${ORIGIN}/api/ai`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', host: '127.0.0.1:3000', origin: ORIGIN },
    body: JSON.stringify(body),
  })

const tally = {}
outer: for (const model of MODELS)
  for (const [job, input] of Object.entries(INPUTS))
    for (let run = 1; run <= RUNS; run++) {
      if (spent >= BUDGET) {
        console.log(`stopped: ${spent.toFixed(5)} dollars spent, the budget is ${BUDGET}`)
        break outer
      }
      last = { finish: null, cost: null }
      const reply = await aiRoute(request({ job, input, model: model.id }), { post, count: async () => true })
      const outcome = reply.status === 200 ? 'shown' : last.finish === 'length' ? 'cut' : last.finish ? 'refused' : 'failed'
      const row = (tally[`${job} | ${model.name}`] ??= { shown: 0, cut: 0, refused: 0, failed: 0 })
      row[outcome]++
      const said = reply.status === 200 ? (reply.body.text ?? JSON.stringify(reply.body.suggestion ?? reply.body.pairs)) : reply.body.error
      console.log(JSON.stringify({ job, model: model.id, run, outcome, finish: last.finish, cost: last.cost, said }))
    }

console.log('\n| Job | Model | Shown | Cut | Refused | Failed |\n| --- | --- | --- | --- | --- | --- |')
for (const [key, { shown, cut, refused, failed }] of Object.entries(tally)) console.log(`| ${key} | ${shown} | ${cut} | ${refused} | ${failed} |`)
console.log(`\nspent: ${spent.toFixed(5)} dollars (OpenRouter's reported cost)`)
