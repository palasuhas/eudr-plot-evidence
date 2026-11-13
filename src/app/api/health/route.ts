/**
 * PURPOSE
 *
 *   An uptime check needs an address that says "the app is up" and does nothing else, so checking
 *   every few minutes never wakes a map server, spends an allowance or touches stored data.
 *
 * SUMMARY
 *
 *   - Answers `{ "ok": true }` with status 200.
 *   - Imports nothing at all, so it cannot reach anything outside the app.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   No imports
 *     scripts/health.test.mjs fails on any import in this file. That is stricter than "nothing that
 *     reaches outside", and simpler to keep true.
 *
 * → ../../../../scripts/health.test.mjs
 * → ../../../../docs/plans/2-scaffold/scaffold.md
 */
export function GET() {
  return Response.json({ ok: true })
}
