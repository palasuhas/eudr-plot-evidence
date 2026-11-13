/**
 * PURPOSE
 *
 *   The one door every location comes through on its way to the maps. Whatever a browser sends,
 *   only a body of sensible size holding a real coordinate gets past, and anything else is
 *   refused with a plain sentence saying what was wrong.
 *
 * SUMMARY
 *
 *   - A request body over its limit is refused in the app's own words, as too large: 4 MB at most,
 *     below Vercel's 4.5 MB, and far less where a request holds only a point.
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

/* A point's body is under 100 bytes; 1 KB leaves room for any spacing a client adds. */
export const POINT_BODY_BYTES = 1024

export type Point = { latitude: number; longitude: number }

const tooLarge = (limit: number) =>
  `That is too much to send at once. The limit is ${limit >= 1048576 ? `${limit / 1048576} MB` : `${limit / 1024} KB`}.`
const NOT_JSON = 'The request could not be read. Please try again from the page.'

export async function readBody(
  request: Request,
  limit = MAX_BODY_BYTES,
): Promise<{ body: unknown } | { error: string; status: 400 | 413 }> {
  const declared = Number(request.headers.get('content-length'))
  if (declared > limit) return { error: tooLarge(limit), status: 413 }
  if (!request.body) return { error: NOT_JSON, status: 400 }

  const chunks: Uint8Array[] = []
  let size = 0
  const reader = request.body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      await reader.cancel()
      return { error: tooLarge(limit), status: 413 }
    }
    chunks.push(value)
  }
  try {
    return { body: JSON.parse(Buffer.concat(chunks).toString('utf8')) }
  } catch {
    return { error: NOT_JSON, status: 400 }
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
