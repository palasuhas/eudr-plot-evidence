/**
 * PURPOSE
 *
 *   Plan 8 lets a person pick which AI model answers Deforest Lens's AI buttons. A model may only go on that
 *   menu if it keeps Deforest Lens's rules: no digit, no number word, no verdict word. This script tries every
 *   cheap model the organisation's key allows on all three AI jobs, five times each, and records
 *   what each one did, so the owner picks the menu from evidence rather than from a maker's name.
 *
 * SUMMARY
 *
 *   - Run: node --conditions=react-server --import ./scripts/bundler-resolve.mjs
 *     --env-file=.env.local scripts/model-trial.mjs
 *   - Asks OpenRouter which models the key allows and their listed prices, keeps the cheap text
 *     models, and asks them all at once, each one explain, columns and summary five times; the
 *     budget is checked before each answer, so it is not the dearest model that a short budget skips.
 *   - Every request is built and judged by Deforest Lens's own code: the same message builders, the same ask()
 *     and the same refusal(). Nothing about what Deforest Lens sends is changed for the trial.
 *   - Stops asking before the trial could pass one dollar in all.
 *   - Writes every answer to docs/plans/8-model-menu/trial-output.json and the table into
 *     docs/plans/8-model-menu/trial.md, between its two table markers. Nothing is typed by hand.
 *   - Spends from the OpenRouter key in .env.local; the key is never printed. Not part of npm test.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Which models are candidates
 *     /api/v1/models/user lists only what the key's guardrail allows, with prices. A candidate is a
 *     text model with a pinned id (no "~...-latest" alias, since the menu pins ids) whose listed
 *     output price is at most CEILING per million tokens: ten times GPT-6 Luna's, so the owner can
 *     still choose a ceiling above Luna's price. Audio and image models do another job and are out.
 *   post(), a wrapper around fetch
 *     ask() hands back only the text and its cost. The wrapper reads a copy of each reply for what
 *     ask() drops: OpenRouter's error message (only its message, since the reply also names the
 *     organisation's account), why the model stopped, and the cost of a reply with no text. ask()
 *     itself is untouched. A candidate the guardrail refuses is listed as blocked.
 *   No text
 *     An answer with no text is told apart from a slow one: past TIMEOUT seconds it was too slow;
 *     sooner, the model stopped without writing (a "length" stop means it spent its whole allowance
 *     of tokens before writing, as a model that reasons first can).
 *   The budget
 *     Before each request, its worst case (WORST_IN tokens in, WORST_OUT out at the model's price)
 *     is reserved; the request is skipped if spent plus reserved would pass BUDGET. A reply with no
 *     cost counts at its worst case. A run starts from what earlier runs spent, read from the saved
 *     output, so the budget is for the whole trial, not one run.
 *   The columns job
 *     Refused as the route refuses it: by refusal(), then when readSuggestion() cannot read it.
 *
 * → ../src/lib/ai.ts, ./ai-live.mjs, ./ai-repeat-live.mjs
 * → ../docs/plans/8-model-menu/model-menu-tasks.md
 */
import { readFile, writeFile } from 'node:fs/promises'

const { ask, refusal, explainMessages, columnsMessages, readSuggestion, summaryMessages } = await import('@/lib/ai')
const { readCsv, describe } = await import('@/lib/spreadsheet')

/* The yardstick: the one model Deforest Lens used before plan 8's menu. */
const BASELINE = 'openai/gpt-6-luna'
const RUNS = 5
const BUDGET = 1.0
const CEILING = 5 // dollars per million output tokens
const WORST_IN = 1500
const WORST_OUT = 1000
const TIMEOUT = 20 // seconds; ask()'s TIMEOUT_MS in src/lib/ai.ts
const OUT_JSON = 'docs/plans/8-model-menu/trial-output.json'
const OUT_MD = 'docs/plans/8-model-menu/trial.md'
const START = '<!-- trial table: written by scripts/model-trial.mjs -->'
const END = '<!-- end of trial table -->'

/* The inputs ai-live.mjs and ai-repeat-live.mjs use: an open outline with an area written as text,
 * task 13's messy German spreadsheet as code describes it, and a plot the maps call forest in 2020
 * with loss since. */
const MESSY = 'Längengrad;Breitengrad;Fläche (ha);Betrieb\n-4,123456;5,123456;2,5;"Hof; Nord"\n-5,1;6,2;1;Hof Süd\n;;;\n-5,4;6,4;3;"Hof ""West"""'
const columns = { columns: describe(readCsv(MESSY)).map(({ heading, looksLike, blank }) => ({ heading, looksLike, blank })) }
const JOBS = {
  explain: { messages: explainMessages({ codes: ['polygon-not-closed', 'area-not-number'], fields: ['Area'] }) },
  columns: { messages: columnsMessages(columns), shape: text => readSuggestion(text, columns) },
  summary: { messages: summaryMessages({ gfc2020: 'forest', hansen: 'loss' }) },
}

const key = process.env.OPENROUTER_API_KEY
if (!key) throw new Error('OPENROUTER_API_KEY is not set in .env.local')
const read = new Date().toISOString().slice(0, 10)
const listed = await fetch('https://openrouter.ai/api/v1/models/user', { headers: { authorization: `Bearer ${key}` } })
if (!listed.ok) throw new Error(`OpenRouter's model list answered ${listed.status}`)
const allowed = (await listed.json()).data
const perMillion = p => Number(p) * 1e6
const candidates = allowed
  .filter(m => !m.id.startsWith('~'))
  .filter(m => m.architecture?.input_modalities?.includes('text') && m.architecture?.output_modalities?.join() === 'text')
  .filter(m => perMillion(m.pricing.completion) <= CEILING || m.id === BASELINE)
  .sort((a, b) => perMillion(a.pricing.completion) - perMillion(b.pricing.completion) || perMillion(a.pricing.prompt) - perMillion(b.pricing.prompt))
const left = allowed.filter(m => !candidates.includes(m)).map(m => m.id)

const earlier = await readFile(OUT_JSON, 'utf8').then(JSON.parse, () => null)
const spentBefore = earlier ? (earlier.spentAllRuns ?? earlier.spent) : 0
let spent = 0
let reserved = 0
const models = await Promise.all(candidates.map(async m => {
  const price = { in: perMillion(m.pricing.prompt), out: perMillion(m.pricing.completion) }
  const worst = (WORST_IN * price.in + WORST_OUT * price.out) / 1e6
  const model = { id: m.id, maker: m.id.split('/')[0], name: m.name, price, answers: [] }
  for (const [job, { messages, shape }] of Object.entries(JOBS))
    for (let run = 1; run <= RUNS; run++) {
      if (model.blocked) break
      if (spentBefore + spent + reserved + worst > BUDGET) {
        model.answers.push({ job, run, skipped: 'budget' })
        continue
      }
      reserved += worst
      let error = null
      let reply = null
      const post = async (url, init) => {
        const response = await fetch(url, init)
        const body = await response.clone().json().catch(() => null)
        if (!response.ok) error = { status: response.status, text: String(body?.error?.message ?? 'no message').slice(0, 300) }
        else reply = { stopped: body?.choices?.[0]?.finish_reason ?? null, cost: typeof body?.usage?.cost === 'number' ? body.usage.cost : null }
        return response
      }
      const started = performance.now()
      const answered = await ask(messages, post, m.id)
      const seconds = (performance.now() - started) / 1000
      reserved -= worst
      const cost = answered?.cost ?? reply?.cost ?? null
      spent += cost ?? (error ? 0 : worst)
      if (error && /guardrail|not allowed|blocked/i.test(error.text)) {
        model.blocked = error
        break
      }
      const silent = seconds >= TIMEOUT ? 'too slow' : `no text (stopped: ${reply?.stopped ?? 'no reply'})`
      const why = !answered ? (error ? `OpenRouter error ${error.status}` : silent) : refusal(answered.text) ?? (shape && !shape(answered.text) ? 'not the JSON asked for' : null)
      model.answers.push({ job, run, seconds, cost, stopped: reply?.stopped ?? null, refused: why, text: answered?.text ?? null, error })
    }
  return model
}))

await writeFile(OUT_JSON, JSON.stringify({ read, runs: RUNS, budget: BUDGET, ceiling: CEILING, baseline: BASELINE, spent, spentAllRuns: spentBefore + spent, notCandidates: left, models }, null, 2) + '\n')

const money = n => (n === null ? 'Not available' : `$${n.toFixed(6)}`)
const rows = models.map(m => {
  const head = `| \`${m.id}\`${m.id === BASELINE ? ' (the baseline)' : ''} | ${m.maker} | $${m.price.in.toFixed(2)} in, $${m.price.out.toFixed(2)} out (read ${read})`
  if (m.blocked) return `${head} | blocked | blocked | OpenRouter answered ${m.blocked.status}: ${m.blocked.text.replace(/\|/g, '\\|').replace(/\s+/g, ' ')} | — | — |`
  const asked = m.answers.filter(a => !a.skipped)
  const perJob = Object.keys(JOBS).map(job => `${job} ${asked.filter(a => a.job === job).length}`).join(', ')
  const refused = asked.filter(a => a.refused)
  const errors = [...new Set(refused.filter(a => a.error).map(a => `OpenRouter's error: ${a.error.text}`))]
  const reasons = Object.entries(Object.groupBy(refused, a => `${a.job}: ${a.refused}`))
    .map(([why, list]) => `${list.length} × ${why}`)
    .concat(errors)
    .join('; ')
    .replace(/\|/g, '\\|')
  const costs = asked.map(a => a.cost).filter(c => c !== null)
  const average = costs.length ? costs.reduce((a, b) => a + b, 0) / costs.length : null
  const slowest = asked.length ? `${Math.max(...asked.map(a => a.seconds)).toFixed(1)} s` : '—'
  const skipped = m.answers.length - asked.length
  return `${head} | ${perJob}${skipped ? ` (${skipped} skipped for the budget)` : ''} | ${refused.length}${reasons ? ` (${reasons})` : ''} | ${money(average)} | ${slowest} |`
})
const table = [
  '| Model (exact id) | Maker | OpenRouter\'s listed price, per million tokens | Answers per job | Refused, and why | Average cost per answer | Slowest answer |',
  '| --- | --- | --- | --- | --- | --- | --- |',
  ...rows,
  '',
  `**Total spent by the trial:** ${money(spentBefore + spent)} of a $${BUDGET.toFixed(2)} budget, all runs together; this run, ${money(spent)}.`,
  '',
  `**Allowed by the key but not tried:** ${left.map(id => `\`${id}\``).join(', ')}.`,
].join('\n')
const doc = await readFile(OUT_MD, 'utf8')
const at = doc.indexOf(START)
const end = doc.indexOf(END)
if (at < 0 || end < at) throw new Error(`${OUT_MD} has no table markers`)
await writeFile(OUT_MD, doc.slice(0, at + START.length) + '\n\n' + table + '\n\n' + doc.slice(end))
console.log(table)
