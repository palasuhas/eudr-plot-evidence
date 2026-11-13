/**
 * PURPOSE
 *
 *   The address the page asks when someone presses "Show satellite pictures". The browser sends
 *   only the place; the Copernicus key and the requests made with it stay on the server.
 *
 * SUMMARY
 *
 *   - Hands the request to the one picture request and sends back what it answers.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   POST
 *     A POST handler always runs per request. The work is in lib/pictures.ts so it can be
 *     checked offline.
 *
 * → ../../../lib/pictures.ts
 * → ../../../../scripts/sentinel2.test.mjs
 */
import { pictures } from '@/lib/pictures'

export async function POST(request: Request) {
  const { status, body } = await pictures(request)
  return Response.json(body, { status })
}
