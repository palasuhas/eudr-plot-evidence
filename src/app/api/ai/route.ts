/**
 * PURPOSE
 *
 *   Where the AI buttons send their requests. It answers only a signed-in person, within their daily
 *   limit, with text the AI wrote from what Deforest Lens's code already found, labelled AI-generated, or with
 *   a plain sentence saying why there is none.
 *
 * SUMMARY
 *
 *   - POST { job, input }. Signed out: 401. From another site: 403. Past the day's limit: 429.
 *     An input that does not fit its job: 400. An answer refused by the number and verdict checks,
 *     or an AI that failed or was slow: 502, and nothing of its text.
 *   - Rate-limited by the firewall's costly-routes rule, which names /api/ai.
 *   - GET: { used, limit }, today's AI requests for the signed-in person, for the chat's usage
 *     ring (owner, 2026-11-23). Signed out: 401. It reads the count and spends nothing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The work is in lib/ai.ts's answer(), so scripts/ai.test.mjs can run it offline with recorded
 *   answers and a stand-in for the database count.
 *
 * → ../../../lib/ai.ts
 * → ../../../../scripts/ai.test.mjs
 */
import { aiRoute, usageRoute } from '@/lib/ai'

export async function POST(request: Request) {
  const { status, body } = await aiRoute(request)
  return Response.json(body, { status })
}

export async function GET(request: Request) {
  const { status, body } = await usageRoute(request.headers)
  /* One person's own count: never kept by a cache. */
  return Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } })
}
