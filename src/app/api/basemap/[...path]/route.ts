/**
 * PURPOSE
 *
 *   The address the map asks for its background. It passes each request on to OpenFreeMap from
 *   the server, so the visitor's browser never contacts OpenFreeMap.
 *
 * SUMMARY
 *
 *   - Hands the request to the basemap relay and sends back what it answers.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   GET
 *     Reads the request, so it runs per request; the relay's Cache-Control lets Vercel's network
 *     answer repeats. The work is in lib/basemap.ts so it can be checked offline.
 *
 * → ../../../../lib/basemap.ts
 * → ../../../../../scripts/basemap.test.mjs
 */
import { basemap } from '@/lib/basemap'

export async function GET(request: Request) {
  return basemap(request)
}
