/**
 * PURPOSE
 *
 *   The one door every location comes through on its way to the maps. Whatever a browser sends,
 *   only a body of sensible size holding a real coordinate gets past, and anything else is
 *   refused with a plain sentence saying what was wrong.
 *
 * SUMMARY
 *
 *   - A request body over 4 MB is refused in the app's own words, before Vercel's 4.5 MB limit
 *     would refuse it in Vercel's.
 *   - A point needs a latitude from -90 to 90 and a longitude from -180 to 180, as numbers.
 *   - Takes `unknown` and trusts nothing the browser sends, following rekhas-kitchen's order.ts.
 *   - Outlines and uploaded files join this door in the next plan.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   readBody
 *     Refuses on the declared length first, then counts bytes as they arrive, so a body that lies
 *     about its length is still stopped at the cap without being held whole.
 *   parsePoint
 *     A number, or text that is only a plain decimal number. "12abc", "1e2", "Infinity" and an
 *     empty string are refused, where `Number()` alone would let some through.
 *   The EU file rules' precision requirements arrive with the file check, read from TRACES.
 *
 * → ../../scripts/geometry.test.mjs
 * → ../../docs/architecture.md
 * → ../../docs/decisions/code.md#untrusted-input-is-checked-by-the-parser-that-will-use-it
 */
export const MAX_BODY_BYTES = 4 * 1024 * 1024

export type Point = { latitude: number; longitude: number }

const TOO_LARGE = 'That is too much to send at once. The limit is 4 MB.'
const NOT_JSON = 'The request could not be read. Please try again from the page.'

export async function readBody(request: Request): Promise<{ body: unknown } | { error: string }> {
  const declared = Number(request.headers.get('content-length'))
  if (declared > MAX_BODY_BYTES) return { error: TOO_LARGE }
  if (!request.body) return { error: NOT_JSON }

  const chunks: Uint8Array[] = []
  let size = 0
  const reader = request.body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > MAX_BODY_BYTES) {
      await reader.cancel()
      return { error: TOO_LARGE }
    }
    chunks.push(value)
  }
  try {
    return { body: JSON.parse(Buffer.concat(chunks).toString('utf8')) }
  } catch {
    return { error: NOT_JSON }
  }
}

const DECIMAL = /^\s*-?\d+(\.\d+)?\s*$/

function coordinate(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string' && DECIMAL.test(value)) return Number(value)
  return null
}

export function parsePoint(input: unknown): { point: Point } | { error: string } {
  const { latitude, longitude } = (input && typeof input === 'object' ? input : {}) as {
    latitude?: unknown
    longitude?: unknown
  }
  const lat = coordinate(latitude)
  const lon = coordinate(longitude)
  if (lat === null || lat < -90 || lat > 90) {
    return { error: 'Latitude must be a number from -90 to 90, such as -4.5.' }
  }
  if (lon === null || lon < -180 || lon > 180) {
    return { error: 'Longitude must be a number from -180 to 180, such as -64.0.' }
  }
  return { point: { latitude: lat, longitude: lon } }
}
