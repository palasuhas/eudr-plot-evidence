/**
 * PURPOSE
 *
 *   Asks Copernicus for two satellite pictures of a plot's surroundings: one from late 2020, when
 *   the EU's cut-off date falls, and one from the last three months. A person compares them with
 *   their own eyes; the app draws no conclusion from them.
 *
 * SUMMARY
 *
 *   - The only code that reads the Copernicus key. The key never leaves the server.
 *   - Picks, in each window, the Sentinel-2 scene Copernicus reports as least cloudy, then asks
 *     for a small true-colour picture of the plot's box on exactly that day.
 *   - Each picture carries its date and the cloud cover Copernicus reports for it.
 *   - Each picture fails on its own: if Copernicus cannot answer, or has no scene, that picture
 *     reads "Not available" and the other one stays.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   token
 *     OAuth client credentials against CDSE's identity server. The promise is kept until a minute
 *     before the token expires, so two pictures asked at once share one sign-in. Never logged.
 *   pickScene
 *     Catalog API, collection sentinel-2-l2a, limit 100: a 92-day window holds about 40 scenes
 *     here, so one page is enough. Lowest `eo:cloud_cover` wins, the later scene on a tie.
 *     The cloud cover is the whole Sentinel-2 tile's, as Copernicus reports it, not the box's.
 *   picture
 *     Process API, `leastCC` mosaicking over that one UTC day, true colour (B04, B03, B02 × 2.5,
 *     the CDSE example), JPEG, 512 px on the long side. The box's width is corrected by the
 *     cosine of its latitude so a square plot comes out square.
 *   `fetch` is a parameter so scripts/sentinel2.test.mjs can replay recorded answers offline.
 *   Request shapes from documentation.dataspace.copernicus.eu (APIs › Sentinel Hub › Catalog,
 *   Process › Examples › S2L2A), checked 2026-11-13.
 *
 * → ../../app/api/pictures/route.ts
 * → ../../../scripts/sentinel2.test.mjs
 * → ../../../scripts/secrets.test.mjs
 */
import 'server-only'
import { fetchBytes } from './bounded-fetch'
import { NOT_AVAILABLE } from '../wording'
import type { Polygon } from '../geometry'
import type { Picture, Pictures } from '@/components/SatellitePictures'

const TOKEN_URL = 'https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token'
const CATALOG_URL = 'https://sh.dataspace.copernicus.eu/catalog/v1/search'
const PROCESS_URL = 'https://sh.dataspace.copernicus.eu/process/v1'

export const SENTINEL2_SOURCE = {
  name: 'Copernicus Sentinel-2, level 2A',
  link: 'https://dataspace.copernicus.eu/',
  licence: 'Contains modified Copernicus Sentinel data, under the Copernicus Data Space Ecosystem terms',
  terms: 'https://dataspace.copernicus.eu/terms-and-conditions',
} as const

/* The EU cut-off is 31 December 2020; the last quarter of 2020 is the nearest "before". */
export const BEFORE_WINDOW = { from: '2020-10-01', to: '2020-12-31' }
export const RECENT_DAYS = 90

const MAX_SIDE = 512

const EVALSCRIPT = `//VERSION=3
function setup() {
  return { input: ["B02", "B03", "B04"], output: { bands: 3 } };
}
function evaluatePixel(sample) {
  return [2.5 * sample.B04, 2.5 * sample.B03, 2.5 * sample.B02];
}`

type Box = [west: number, south: number, east: number, north: number]

let token: { value: Promise<string>; until: number } | null = null

function signIn(fetcher: typeof fetch): Promise<string> {
  if (token && Date.now() < token.until) return token.value
  const value = (async () => {
    const {response,bytes} = await fetchBytes(TOKEN_URL, {
      method: 'POST',
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: process.env.CDSE_CLIENT_ID ?? '',
        client_secret: process.env.CDSE_CLIENT_SECRET ?? '',
      }),
    },64*1024,fetcher)
    if (!response.ok) throw new Error(`Copernicus sign-in answered ${response.status}`)
    const body = JSON.parse(bytes.toString('utf8'))
    /* A missing lifetime would make `until` NaN and every request sign in again (review CR-4).
     * Without one, the token is kept for the same first minute as while signing in, no longer,
     * since how long it really lasts is unknown. */
    const lifetime = Number(body.expires_in)
    if (token && Number.isFinite(lifetime)) token.until = Date.now() + (lifetime - 60) * 1000
    return String(body.access_token)
  })()
  token = { value, until: Date.now() + 60_000 }
  // A failed sign-in is forgotten at once, so the next request tries again.
  value.catch(() => (token = null))
  return value
}

export function box(polygons: Polygon[]): Box {
  const corners = polygons.flat(2)
  const lons = corners.map(([lon]) => lon)
  const lats = corners.map(([, lat]) => lat)
  return [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)]
}

async function pickScene(fetcher: typeof fetch, auth: string, bbox: Box, from: string, to: string, signal: AbortSignal) {
  const {response,bytes} = await fetchBytes(CATALOG_URL, {
    signal,
    method: 'POST',
    headers: { authorization: `Bearer ${auth}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      bbox,
      datetime: `${from}T00:00:00Z/${to}T23:59:59Z`,
      collections: ['sentinel-2-l2a'],
      limit: 100,
      fields: {
        include: ['properties.datetime', 'properties.eo:cloud_cover'],
        exclude: ['geometry', 'bbox', 'links', 'assets', 'id', 'type'],
      },
    }),
  },1024*1024,fetcher)
  if (!response.ok) throw new Error(`Copernicus catalog answered ${response.status}`)
  const { features } = JSON.parse(bytes.toString('utf8'))
  const scenes = (features as { properties: { datetime: string; 'eo:cloud_cover': number } }[])
    .map(({ properties: p }) => ({ date: p.datetime.slice(0, 10), cloudCover: p['eo:cloud_cover'] }))
    .filter((s) => typeof s.cloudCover === 'number')
    .sort((a, b) => a.cloudCover - b.cloudCover || b.date.localeCompare(a.date))
  return scenes[0] ?? null
}

async function picture(fetcher: typeof fetch, bbox: Box, from: string, to: string): Promise<Picture> {
  const signal = AbortSignal.timeout(25_000)
  const auth = await signIn(fetcher)
  const scene = await pickScene(fetcher, auth, bbox, from, to, signal)
  if (!scene) return NOT_AVAILABLE

  const [west, south, east, north] = bbox
  const wide = (east - west) * Math.cos((((south + north) / 2) * Math.PI) / 180)
  const tall = north - south
  const scale = MAX_SIDE / Math.max(wide, tall)
  const {response,bytes} = await fetchBytes(PROCESS_URL, {
    signal,
    method: 'POST',
    headers: { authorization: `Bearer ${auth}`, 'content-type': 'application/json', accept: 'image/jpeg' },
    body: JSON.stringify({
      input: {
        bounds: { bbox, properties: { crs: 'http://www.opengis.net/def/crs/OGC/1.3/CRS84' } },
        data: [
          {
            type: 'sentinel-2-l2a',
            dataFilter: {
              timeRange: { from: `${scene.date}T00:00:00Z`, to: `${scene.date}T23:59:59Z` },
              mosaickingOrder: 'leastCC',
            },
          },
        ],
      },
      output: {
        width: Math.max(1, Math.round(wide * scale)),
        height: Math.max(1, Math.round(tall * scale)),
        responses: [{ identifier: 'default', format: { type: 'image/jpeg' } }],
      },
      evalscript: EVALSCRIPT,
    }),
  },4*1024*1024,fetcher)
  if (!response.ok) throw new Error(`Copernicus process answered ${response.status}`)
  return { image: `data:image/jpeg;base64,${bytes.toString('base64')}`, ...scene }
}

const daysBefore = (now: Date, days: number) => new Date(now.getTime() - days * 86_400_000).toISOString().slice(0, 10)

/* Each picture is caught on its own, so one failing never takes the other with it. */
export async function readSentinel2(polygons: Polygon[], fetcher: typeof fetch = fetch, now = new Date()): Promise<Pictures> {
  const bbox = box(polygons)
  const safely = (name: string, from: string, to: string): Promise<Picture> =>
    picture(fetcher, bbox, from, to).catch((error) => {
      console.error(`Copernicus ${name} picture failed`, error)
      return NOT_AVAILABLE
    })
  const [before, recent] = await Promise.all([
    safely('late-2020', BEFORE_WINDOW.from, BEFORE_WINDOW.to),
    safely('recent', daysBefore(now, RECENT_DAYS), now.toISOString().slice(0, 10)),
  ])
  return { before, recent, source: SENTINEL2_SOURCE }
}
