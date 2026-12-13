/**
 * PURPOSE
 *
 *   The map's background, its roads, rivers and place names, comes from OpenFreeMap. The visitor's
 *   browser never asks OpenFreeMap for it: Deforest Lens's own server does, and passes the answer on. So
 *   OpenFreeMap learns which areas were looked at, but never who looked. The optional 2020 forest
 *   layer over a looked-up plot reaches JRC the same way, through ./forest-baseline-tile.ts.
 *
 * SUMMARY
 *
 *   - Asks one fixed host, tiles.openfreemap.org, and only for the few kinds of file the map needs:
 *     its one style, the tile index, the tiles, the icons and the fonts. Paths under `forest-2020/`
 *     go to JRC's forest map instead. Anything else is refused.
 *   - Rewrites every OpenFreeMap address inside the style and the tile index to point back here.
 *   - Sends nothing of the visitor's upstream: no address, no cookie, none of their headers.
 *   - Marks tiles, icons and fonts as cacheable for a long time, so Vercel's network serves a
 *     repeat without asking OpenFreeMap or this server again.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   ALLOWED
 *     One pattern per kind of file, matched against the whole decoded path. No pattern admits a
 *     `..` or a second host. The planet's dated folder changes weekly, so its tile index is cached
 *     for an hour and the tiles under it, which never change, for a month. OpenFreeMap's style names
 *     the planet `planet` or, at times, `backup_planet`; both are let through, since refusing one
 *     leaves the map with no streets, no place names and an empty credit (plan 13, task 4).
 *   rewrite
 *     To a path, not an address: the page adds its own origin in MapLibre's `transformRequest`, so
 *     a page served under any host asks that host, and the page's connect-src stays 'self'. The
 *     tiles are fetched by MapLibre's worker, which loads from /_next/static and so carries no
 *     policy of its own: the page's CSP does not bind it. What keeps it on this host is that only
 *     these rewritten paths ever reach it (review DEP-L2).
 *   fetcher
 *     Injected, so scripts/basemap.test.mjs runs offline.
 *
 * → ../app/api/basemap/[...path]/route.ts, ../components/PlotMap.tsx
 * → ../../scripts/basemap.test.mjs
 * → https://openfreemap.org/tos/
 */
import 'server-only'
import { forestBaselineTile } from './forest-baseline-tile'
import { BASEMAP_UNREACHABLE, BASEMAP_REFUSED } from './wording'

const UPSTREAM = 'https://tiles.openfreemap.org/'
export const BASEMAP_PATH = '/api/basemap/'

const HOUR = 'public, max-age=300, s-maxage=3600'
const MONTH = 'public, max-age=86400, s-maxage=2592000'

const ALLOWED: { pattern: RegExp; type: string; cache: string; rewrite?: true }[] = [
  { pattern: /^styles\/liberty$/, type: 'application/json', cache: HOUR, rewrite: true },
  { pattern: /^(?:backup_)?planet$/, type: 'application/json', cache: HOUR, rewrite: true },
  { pattern: /^(?:backup_)?planet\/\d{8}_\d{6}_pt\/\d{1,2}\/\d{1,5}\/\d{1,5}\.pbf$/, type: 'application/x-protobuf', cache: MONTH },
  { pattern: /^natural_earth\/ne2sr\/\d{1,2}\/\d{1,5}\/\d{1,5}\.png$/, type: 'image/png', cache: MONTH },
  { pattern: /^sprites\/ofm_f384\/ofm(@2x)?\.json$/, type: 'application/json', cache: MONTH },
  { pattern: /^sprites\/ofm_f384\/ofm(@2x)?\.png$/, type: 'image/png', cache: MONTH },
  { pattern: /^fonts\/[A-Za-z ,]{1,100}\/\d{1,5}-\d{1,5}\.pbf$/, type: 'application/x-protobuf', cache: MONTH },
]

/** The path after /api/basemap/, decoded, or null if it is not one the map needs. */
function allowed(pathname: string) {
  if (!pathname.startsWith(BASEMAP_PATH)) return null
  let path: string
  try {
    path = decodeURIComponent(pathname.slice(BASEMAP_PATH.length))
  } catch {
    return null
  }
  const rule = ALLOWED.find(({ pattern }) => pattern.test(path))
  return rule ? { path, ...rule } : null
}

const plain = (status: number, text: string) =>
  new Response(text, { status, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } })

export async function basemap(request: Request, fetcher: typeof fetch = fetch) {
  const pathname = new URL(request.url).pathname
  if (pathname.startsWith(BASEMAP_PATH + 'forest-2020/')) return forestBaselineTile(request, fetcher)
  const rule = allowed(pathname)
  if (!rule) return plain(404, BASEMAP_REFUSED)

  let upstream: Response
  try {
    /* Only our own fixed headers: nothing of the visitor's request goes upstream. */
    upstream = await fetcher(UPSTREAM + rule.path.split('/').map(encodeURIComponent).join('/'), {
      headers: { 'user-agent': 'DeforestLens-basemap-relay' },
      redirect: 'error',
    })
  } catch {
    return plain(502, BASEMAP_UNREACHABLE)
  }
  if (!upstream.ok) return plain(502, BASEMAP_UNREACHABLE)

  const body = rule.rewrite
    ? (await upstream.text()).replaceAll(UPSTREAM, BASEMAP_PATH)
    : await upstream.arrayBuffer()
  return new Response(body, { headers: { 'content-type': rule.type, 'cache-control': rule.cache } })
}
