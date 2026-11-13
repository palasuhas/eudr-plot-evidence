/**
 * PURPOSE
 *
 *   The address the entry page asks when someone looks up a coordinate. The browser sends only
 *   the coordinate; the checking and the map read happen on the server, so untrusted input is
 *   checked in one place and the map's server never sees the visitor's address.
 *
 * SUMMARY
 *
 *   - Hands the request to the one lookup and sends back what it answers.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   POST
 *     A POST handler always runs per request. The work is in lib/lookup.ts so it can be checked
 *     offline.
 *
 * → ../../../lib/lookup.ts
 * → ../../../../scripts/lookup.test.mjs
 */
import { lookup } from '@/lib/lookup'

export async function POST(request: Request) {
  const { status, body } = await lookup(request)
  return Response.json(body, { status })
}
