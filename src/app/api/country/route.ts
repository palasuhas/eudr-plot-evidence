/**
 * PURPOSE
 *
 *   The address the entry page asks when someone looks up a country. The browser sends only the
 *   name typed; the matching happens on the server, against data built from the published
 *   sources, so the browser never downloads the whole list.
 *
 * SUMMARY
 *
 *   - Answers with the EU's class and the two datasets' yearly figures, or a plain refusal.
 *   - A request bigger than a name needs (1 KB) is refused as too large.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   POST
 *     Reads the body through the geometry door's readBody, the one capped reader, then hands the
 *     name to lib/countries.ts. Nothing outside the app is called.
 *
 * → ../../../lib/countries.ts
 * → ../../../../scripts/countries.test.mjs
 */
import { readBody, POINT_BODY_BYTES } from '@/lib/geometry'
import { lookupCountry } from '@/lib/countries'

export async function POST(request: Request) {
  const read = await readBody(request, POINT_BODY_BYTES)
  if ('error' in read) return Response.json({ error: read.error }, { status: read.status })
  const body = (read.body && typeof read.body === 'object' ? read.body : {}) as { country?: unknown }
  const result = lookupCountry(body.country)
  return 'error' in result ? Response.json(result, { status: 400 }) : Response.json(result.answer)
}
