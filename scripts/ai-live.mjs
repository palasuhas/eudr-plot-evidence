/**
 * PURPOSE
 *
 *   Sends one real request to the AI, as one of Deforest Lens's AI buttons would, and prints its answer,
 *   whether Deforest Lens would show it, and what it cost. It is how a person sees the AI actually behave, for
 *   a few hundredths of a cent, without a browser.
 *
 * SUMMARY
 *
 *   - Run: node --conditions=react-server --import ./scripts/bundler-resolve.mjs
 *     --env-file=.env.local scripts/ai-live.mjs [explain | columns]
 *   - explain (the default): a file with an open outline and an area written as text (task 16).
 *   - columns: task 13's messy German spreadsheet, described by code (task 17).
 *   - Spends from the OpenRouter key in .env.local. Not part of npm test.
 *
 * → ../src/lib/ai.ts
 */
const { ask, explainMessages, columnsMessages, readSuggestion, refusal } = await import('@/lib/ai')
const { MODELS } = await import('@/lib/ai-models')
const { readCsv, describe } = await import('@/lib/spreadsheet')

const job = process.argv[2] ?? 'explain'
const MESSY = 'Längengrad;Breitengrad;Fläche (ha);Betrieb\n-4,123456;5,123456;2,5;"Hof; Nord"\n-5,1;6,2;1;Hof Süd\n;;;\n-5,4;6,4;3;"Hof ""West"""'
const columnsInput = { columns: describe(readCsv(MESSY)).map(({ heading, looksLike, blank }) => ({ heading, looksLike, blank })) }
const messages = job === 'columns'
  ? columnsMessages(columnsInput)
  : explainMessages({ codes: ['polygon-not-closed', 'area-not-number'], fields: ['Area'] })

const answered = await ask(messages)
if (!answered) {
  console.log('no answer: OpenRouter failed or was slow (the server log line above says why)')
  process.exit(1)
}
console.log(`model: ${MODELS[0].id}`)
console.log(`answer: ${answered.text}`)
const why = refusal(answered.text)
console.log(`Deforest Lens would ${why ? `refuse it (${why})` : 'show it'}`)
if (job === 'columns' && !why) console.log(`read as columns: ${JSON.stringify(readSuggestion(answered.text, columnsInput))}`)
console.log(`cost: ${answered.cost ?? 'Not available'} dollars`)
