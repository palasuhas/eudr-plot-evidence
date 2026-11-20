/**
 * PURPOSE
 *
 *   The optional forest layer on the map: the EU's 2020 forest map, drawn around a looked-up plot so
 *   a person can see the forest cover the figures describe. The visitor's browser never asks JRC;
 *   this server does, so JRC sees roughly where, never who.
 *
 * SUMMARY
 *
 *   - Takes only an ordinary map-tile address at zoom 8 to 15, and asks JRC for that one square
 *     picture. The plot's outline is never sent.
 *   - Passes on only a complete 256-pixel PNG of at most 512 KB, and lets Vercel's network keep a
 *     good tile for a month. A failure is never cached, so Retry can work.
 *   - Anyone can ask for tiles, signed in or not. A rate limit for /api/basemap/* belongs in the
 *     Vercel Firewall (review DEP-L1).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   PATH
 *     The whole path or nothing, and any query string is refused, so a visitor cannot vary the
 *     cache key or steer the request.
 *   completeTile
 *     Walks the PNG's chunks to the end: a cut-off image would otherwise sit in the cache for a
 *     month as a grey hole in the map.
 *   LAYERS
 *     Built from ./sources/gfc2020.ts's version, so the overlay and the plot's figures read the
 *     same edition of the map (review R33-S4).
 *   fetcher
 *     Injected, so ../../scripts/basemap.test.mjs runs offline.
 *
 * → ./basemap.ts, ../components/PlotMap.tsx, ./sources/gfc2020.ts
 * → ../../scripts/basemap.test.mjs, ../../scripts/forest-baseline-browser.mjs
 */
import 'server-only'
import { GFC2020_SOURCE } from './sources/gfc2020'

const PATH = /^\/api\/basemap\/forest-2020\/([1-9]\d?)\/(0|[1-9]\d{0,4})\/(0|[1-9]\d{0,4})\.png$/
const HALF_WORLD = 20037508.342789244
const MAX_BYTES = 512 * 1024
const PNG = [137, 80, 78, 71, 13, 10, 26, 10]
const refuse = (status: number) => new Response(null, { status, headers: { 'cache-control': 'no-store' } })

function completeTile(bytes: Buffer) {
  if (bytes.length < 45 || !PNG.every((byte, i) => bytes[i] === byte) ||
      bytes.readUInt32BE(8) !== 13 || bytes.toString('ascii', 12, 16) !== 'IHDR' ||
      bytes.readUInt32BE(16) !== 256 || bytes.readUInt32BE(20) !== 256) return false
  let hasPixels = false
  for (let offset = 33; offset + 12 <= bytes.length;) {
    const length = bytes.readUInt32BE(offset)
    const next = offset + 12 + length
    if (next > bytes.length) return false
    const type = bytes.toString('ascii', offset + 4, offset + 8)
    if (type === 'IHDR') return false
    if (type === 'IDAT' && length > 0) hasPixels = true
    if (type === 'IEND') return length === 0 && hasPixels && next === bytes.length
    offset = next
  }
  return false
}

/** Only ordinary XYZ map tiles leave this server. A tile never includes the submitted plot outline. */
export async function forestBaselineTile(request: Request, fetcher: typeof fetch = fetch) {
  const url = new URL(request.url)
  const tile = PATH.exec(url.pathname)
  if (url.search || !tile) return refuse(404)
  const [z, x, y] = tile.slice(1).map(Number)
  if (z < 8 || z > 15 || x >= 2 ** z || y >= 2 ** z) return refuse(404)
  const span = 2 * HALF_WORLD / 2 ** z
  const bounds = [x * span - HALF_WORLD, HALF_WORLD - (y + 1) * span, (x + 1) * span - HALF_WORLD, HALF_WORLD - y * span]
  const upstream = new URL('https://ies-ows.jrc.ec.europa.eu/iforce/gfc2020/wms.py')
  upstream.search = new URLSearchParams({
    SERVICE: 'WMS', VERSION: '1.3.0', REQUEST: 'GetMap', LAYERS: `gfc2020_v${GFC2020_SOURCE.version}`, STYLES: '',
    CRS: 'EPSG:3857', BBOX: bounds.join(','), WIDTH: '256', HEIGHT: '256', FORMAT: 'image/png', TRANSPARENT: 'TRUE',
  }).toString()
  try {
    const source = await fetcher(upstream, {
      redirect: 'error', credentials: 'omit',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(12_000)]),
    })
    if (source.status !== 200 || source.headers.get('content-type')?.split(';')[0] !== 'image/png' ||
        Number(source.headers.get('content-length')) > MAX_BYTES || !source.body) {
      await source.body?.cancel()
      return refuse(502)
    }
    const chunks: Uint8Array[] = []
    const reader = source.body.getReader()
    let size = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_BYTES) { await reader.cancel(); return refuse(502) }
      chunks.push(value)
    }
    const bytes = Buffer.concat(chunks)
    if (!completeTile(bytes)) return refuse(502)
    return new Response(bytes, { headers: {
      'content-type': 'image/png', 'cache-control': 'public, max-age=86400, s-maxage=2592000', 'x-content-type-options': 'nosniff',
    } })
  } catch { return refuse(502) }
}
