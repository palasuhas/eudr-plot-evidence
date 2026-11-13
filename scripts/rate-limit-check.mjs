/**
 * PURPOSE
 *
 *   Anyone can call the lookup, and every call makes the server ask JRC's server for map data. A
 *   limit per visitor, set in Vercel's firewall, stops one visitor from calling it thousands of
 *   times. This proves the limit is really there, without touching JRC.
 *
 * SUMMARY
 *
 *   - Run: node scripts/rate-limit-check.mjs https://<deployment>.vercel.app [limit]
 *   - Sends one more lookup than the limit (30 by default), each with a coordinate the app refuses,
 *     so not one of them reaches JRC's server.
 *   - Passes when the first answer is the app's own refusal (400) and a later one is Vercel's
 *     "too many requests" (429).
 *   - For a preview, set VERCEL_AUTOMATION_BYPASS_SECRET first; it is sent as a header, never printed.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Not in `npm test`: it needs a deployment with the firewall rule published (plan 2, task 10).
 *   The first request answering 400 is the control: it shows the requests reach the app at all,
 *   so a 429 later is the limit and not a path that never worked. Run it once; it uses up this
 *   address's allowance for the window, about a minute.
 *
 * → ../docs/plans/2-scaffold/scaffold-tasks.md
 * → ../src/lib/lookup.ts
 */
const [base, limitArg] = process.argv.slice(2)
if (!base) {
  console.error('usage: node scripts/rate-limit-check.mjs https://<deployment>.vercel.app [limit]')
  process.exit(2)
}
const limit = Number(limitArg ?? 30)
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET

const headers = { 'content-type': 'application/json' }
if (bypass) headers['x-vercel-protection-bypass'] = bypass

const statuses = []
for (let i = 0; i <= limit; i++) {
  const response = await fetch(new URL('/api/lookup', base), {
    method: 'POST',
    headers,
    body: JSON.stringify({ latitude: 'not a number', longitude: 0 }),
    redirect: 'manual',
  })
  statuses.push(response.status)
  if (response.status === 429) break
}

console.log(`statuses: ${statuses.join(' ')}`)
if (statuses[0] !== 400) {
  console.error(`FAIL: the first lookup answered ${statuses[0]}, not the app's 400, so the requests never reached the app`)
  process.exit(1)
}
if (!statuses.includes(429)) {
  console.error(`FAIL: ${statuses.length} lookups and no 429: the limit is not in place`)
  process.exit(1)
}
console.log(`ok   the app answered first, and Vercel refused lookup ${statuses.indexOf(429) + 1} with 429`)
