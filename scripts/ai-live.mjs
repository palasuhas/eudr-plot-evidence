/**
 * PURPOSE
 *
 *   Sends one real request to the AI, as "Explain in plain words" would, and prints its answer,
 *   whether S3 would show it, and what it cost. It is how a person sees the AI actually behave, for
 *   a few hundredths of a cent, without a browser.
 *
 * SUMMARY
 *
 *   - Run: node --conditions=react-server --import ./scripts/bundler-resolve.mjs
 *     --env-file=.env.local scripts/ai-live.mjs
 *   - Spends from the OpenRouter key in .env.local. Not part of npm test.
 *
 * → ../src/lib/ai.ts
 */
const { ask, explainMessages, refusal, MODEL } = await import('@/lib/ai')

const answered = await ask(explainMessages({ codes: ['polygon-not-closed', 'area-not-number'], fields: ['Area'] }))
if (!answered) {
  console.log('no answer: OpenRouter failed or was slow (the server log line above says why)')
  process.exit(1)
}
console.log(`model: ${MODEL}`)
console.log(`answer: ${answered.text}`)
console.log(`S3 would ${refusal(answered.text) ? `refuse it (${refusal(answered.text)})` : 'show it'}`)
console.log(`cost: ${answered.cost ?? 'Not available'} dollars`)
