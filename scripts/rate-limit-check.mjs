/**
 * PURPOSE
 *
 *   Anyone can call Deforest Lens's costly routes, and some of them spend an outside allowance (JRC's map
 *   server, Copernicus pictures, the AI key). One limit per visitor, set in Vercel's firewall,
 *   stops one visitor from calling them thousands of times. This proves the limit is really there
 *   on every one of those routes, without spending any outside allowance.
 *
 * SUMMARY
 *
 *   - Run: node scripts/rate-limit-check.mjs https://<deployment>.vercel.app [limit]
 *   - Sends up to two more requests than the limit (40 by default), taking the limited routes in
 *     turn, each with a body the app refuses or checks on its own, so not one reaches an outside
 *     server.
 *   - Passes when every route first answers as the app (a 2xx, or a 4xx other than 401, 403 and
 *     429), and after the limit every route answers Vercel's "too many requests" (429).
 *   - For a preview, set VERCEL_AUTOMATION_BYPASS_SECRET first; it is sent as a header, never printed.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Not in `npm test`: it needs a deployment with the firewall rule published (plan 4, task 2).
 *   A Hobby project gets one rate-limit rule, so the routes share one count (owner, 2026-11-16);
 *   that is why the requests rotate through the routes and the limit is one number. The first
 *   answer from each route is the control: it shows that route reaches the app at all, so a 429
 *   later is the limit and not a path that never worked. A redirect, 401 or 403 fails it: those
 *   come from Vercel's deployment protection, not the app (owner, 2026-11-17, PR7-6). Each request
 *   carries the site's own Origin, because `/api/ai` refuses one without it with a 403 of its own
 *   ("did not come from this site"), which the check would mistake for protection (2026-11-18,
 *   seen on the plan/finish preview). Run it once; it
 *   uses up this address's allowance for the window, about a minute. `/setup-check` is a page, not
 *   a route, but it asks the database on every visit, so the rule covers it too (PR #9's review,
 *   SEC9-1); the app answers a POST to it with 405 (seen on a local build), which counts as the app.
 *
 * → ../docs/plans/4-finish/finish-tasks.md
 */
const ROUTES = ['/api/lookup', '/api/pictures', '/api/file-check', '/api/spreadsheet', '/api/ai', '/setup-check']

const [base, limitArg] = process.argv.slice(2)
if (!base) {
  console.error('usage: node scripts/rate-limit-check.mjs https://<deployment>.vercel.app [limit]')
  process.exit(2)
}
const limit = Number(limitArg ?? 40)
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET

/* The site's own address as the Origin, as Deforest Lens's page sends it: the AI and plots routes refuse a
 * request without it with their own 403, which would read as deployment protection. */
const headers = { 'content-type': 'application/json', origin: new URL(base).origin }
if (bypass) headers['x-vercel-protection-bypass'] = bypass

/* One body every route refuses or checks without help: no place, no file, no spreadsheet. */
const body = JSON.stringify({ latitude: 'not a number', longitude: 0 })
const send = route => fetch(new URL(route, base), { method: 'POST', headers, body, redirect: 'manual' }).then(r => r.status)

const first = {}
let refusedAt = 0
for (let i = 0; i <= limit + 1; i++) {
  const route = ROUTES[i % ROUTES.length]
  const status = await send(route)
  first[route] ??= status
  if (status === 429) { refusedAt = i + 1; break }
}

/* Past the limit, every route must be refused, not only the one that crossed it. */
const after = {}
for (const route of ROUTES) after[route] = await send(route)

let failed = false
for (const route of ROUTES) {
  const s = first[route]
  const fromApp = (s >= 200 && s < 300) || (s >= 400 && s < 500 && ![401, 403, 429].includes(s))
  const ok = fromApp && after[route] === 429
  if (!ok) failed = true
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${route}: first ${first[route]}, after the limit ${after[route]}`)
}
if (!refusedAt) {
  console.error(`FAIL: ${limit + 2} requests and no 429: the limit is not in place`)
  process.exit(1)
}
console.log(`Vercel refused request ${refusedAt} with 429`)
process.exit(failed ? 1 : 0)
