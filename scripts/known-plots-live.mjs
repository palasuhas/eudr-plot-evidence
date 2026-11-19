/**
 * PURPOSE
 *
 *   Deforest Lens is only worth trusting if what it says about a plot matches what the map makers' own viewers
 *   show for the same ground. This looks up ten made-up plots with known answers on the live site,
 *   reads the same boxes from the layers the JRC and Hansen viewers draw, and prints both side by
 *   side, so any difference is seen rather than assumed away (plan 4, task 24).
 *
 * SUMMARY
 *
 *   - Run: node scripts/known-plots-live.mjs [https://eudr-plot-evidence.vercel.app]
 *   - The plots are in scripts/fixtures/known-plots.json: standing forest, plots cleared in 2021,
 *     2023 and 2025, farmland, sea, a plot north of 80° N and one on a corner where four Hansen files meet.
 *   - Each plot is sent to the live site's own lookup route, as the page sends a GeoJSON file.
 *   - Prints a markdown table for docs/evaluation.md and a JSON line per plot. Exits 1 when Deforest Lens and a
 *     viewer disagree on a plot's headline: forest or not in 2020 (within 10 points), loss since
 *     2021 or not, and its main year.
 *   - Not in npm test: it needs the live site, JRC's server and Google's storage.
 *   - Bot Protection challenges scripts on the live site, so run it with the bypass secret:
 *     node --env-file=.env.local scripts/known-plots-live.mjs (the secret is sent, never printed).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   JRC
 *     GetMap on the GFC2020 v4 WMS layer over the box, 100 × 100 pixels, in EPSG:4326. The layer
 *     draws forest as rgb(77,146,33) and leaves everything else clear, so it cannot tell non-forest
 *     from "not covered"; coverage comes from the provider's stated extent instead.
 *   Hansen
 *     The v1.13 loss-year tiles at zoom 12, the highest published, about 38 m a pixel at the
 *     equator against the data's 30 m, so pixel counts are close, not equal. Loss pixels run from
 *     yellow (2001) to red (2025) in the green channel, in 24 equal steps; black is no loss, grey
 *     rgb(64,64,64) is water or no data. Blended edge pixels are counted as "other".
 *   PNG
 *     A few lines on node:zlib, for 8-bit images only, rather than a new package.
 *
 * → ./fixtures/known-plots.json
 * → ../docs/evaluation.md
 * → ../src/lib/sources/gfc2020.ts, ../src/lib/sources/hansen.ts
 */
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'

const SITE = process.argv[2] ?? 'https://eudr-plot-evidence.vercel.app'
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
const { plots } = JSON.parse(readFileSync(new URL('./fixtures/known-plots.json', import.meta.url), 'utf8'))

function decodePng(buf) {
  let pos = 8, w, h, depth, ctype, pal, trns, interlaced
  const idat = []
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString('ascii', pos + 4, pos + 8), data = buf.subarray(pos + 8, pos + 8 + len)
    if (type === 'IHDR') [w, h, depth, ctype, interlaced] = [data.readUInt32BE(0), data.readUInt32BE(4), data[8], data[9], data[12]]
    if (type === 'PLTE') pal = data
    if (type === 'tRNS') trns = data
    if (type === 'IDAT') idat.push(data)
    pos += 12 + len
  }
  if (buf.toString('latin1', 1, 4) !== 'PNG') throw new Error('not a PNG')
  if (interlaced) throw new Error('interlaced PNG not handled')
  if (depth !== 8) throw new Error(`PNG depth ${depth} not handled`)
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ctype], raw = inflateSync(Buffer.concat(idat)), stride = w * ch
  const px = Buffer.alloc(w * h * 4), prev = Buffer.alloc(stride), cur = Buffer.alloc(stride)
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (stride + 1)]
    raw.copy(cur, 0, y * (stride + 1) + 1, (y + 1) * (stride + 1))
    for (let i = 0; i < stride; i++) {
      const a = i >= ch ? cur[i - ch] : 0, b = prev[i], c = i >= ch ? prev[i - ch] : 0
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c)
      cur[i] = (cur[i] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][filter]) & 255
    }
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4, s = x * ch
      if (ctype === 6) {
        cur.copy(px, o, s, s + 4)
      } else if (ctype === 2) {
        cur.copy(px, o, s, s + 3)
        px[o + 3] = 255
      } else if (ctype === 3) {
        pal.copy(px, o, cur[s] * 3, cur[s] * 3 + 3)
        px[o + 3] = trns && cur[s] < trns.length ? trns[cur[s]] : 255
      } else {
        px.fill(cur[s], o, o + 3)
        px[o + 3] = ctype === 4 ? cur[s + 1] : 255
      }
    }
    cur.copy(prev)
  }
  return { w, h, px }
}

/* Only "not found" means no picture there (KP09, north of the maps); any other failure stops the run (PR11-3). */
const png = async (url) => {
  const r = await fetch(url)
  if (r.status === 404) return null
  if (r.status !== 200) throw new Error(`${url} answered ${r.status}`)
  return decodePng(Buffer.from(await r.arrayBuffer()))
}

/* JRC: the share of the box the viewer layer draws as forest. */
async function jrc([w, s, e, n]) {
  const img = await png(`https://ies-ows.jrc.ec.europa.eu/iforce/gfc2020/wms.py?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=gfc2020_v4&STYLES=&CRS=EPSG:4326&BBOX=${s},${w},${n},${e}&WIDTH=100&HEIGHT=100&FORMAT=image/png&TRANSPARENT=TRUE`)
  if (!img) throw new Error('JRC WMS did not answer')
  let forest = 0
  for (let i = 0; i < img.w * img.h; i++) if (img.px[i * 4] === 77 && img.px[i * 4 + 1] === 146 && img.px[i * 4 + 2] === 33 && img.px[i * 4 + 3] === 255) forest++
  return { forest: forest / (img.w * img.h) }
}

/* Hansen: the viewer tiles' pixels inside the box, counted by class. */
const Z = 12, WORLD = 2 ** Z * 256
const tx = (lon) => ((lon + 180) / 360) * WORLD
const ty = (lat) => ((1 - Math.log(Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)) / Math.PI) / 2) * WORLD
const tiles = new Map()
const tile = (x, y) => {
  if (!tiles.has(`${x}/${y}`)) tiles.set(`${x}/${y}`, png(`https://storage.googleapis.com/earthenginepartners-hansen/tiles/gfc_v1.13/loss_year/${Z}/${x}/${y}.png`))
  return tiles.get(`${x}/${y}`)
}
const classOf = (r, g, b) =>
  r === 0 && g === 0 && b === 0 ? 'no loss' : r === 64 && g === 64 && b === 64 ? 'water or no data' : r > 200 && b === 0 ? String(2001 + Math.round(((255 - g) / 255) * 24)) : 'other'
async function hansen([w, s, e, n]) {
  const counts = {}
  let all = 0
  for (let y = Math.floor(ty(n)); y < Math.ceil(ty(s)); y++)
    for (let x = Math.floor(tx(w)); x < Math.ceil(tx(e)); x++) {
      const t = await tile(Math.floor(x / 256), Math.floor(y / 256)), i = ((y % 256) * 256 + (x % 256)) * 4
      const c = t ? classOf(t.px[i], t.px[i + 1], t.px[i + 2]) : 'no tile'
      counts[c] = (counts[c] ?? 0) + 1
      all++
    }
  return Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, v / all]))
}

/* Deforest Lens: the live lookup route, as the page sends an uploaded file. */
async function deforestLens(plot) {
  const [w, s, e, n] = plot.box
  const geojson = { type: 'Feature', properties: { name: plot.id }, geometry: { type: 'Polygon', coordinates: [[[w, s], [e, s], [e, n], [w, n], [w, s]]] } }
  const r = await fetch(`${SITE}/api/lookup`, { method: 'POST', headers: { 'content-type': 'application/json', origin: SITE, ...(bypass ? { 'x-vercel-protection-bypass': bypass } : {}) }, body: JSON.stringify({ geojson }) })
  if (r.status !== 200) throw new Error(`${plot.id}: Deforest Lens answered ${r.status} ${(await r.text()).slice(0, 200)}`)
  return r.json()
}

const pct = (x) => (x === null || x === undefined ? 'Not available' : `${Math.round(x * 100)}%`)
const rows = []
let differ = 0
for (const plot of plots) {
  const [answer, j, h] = await Promise.all([deforestLens(plot), jrc(plot.box), hansen(plot.box)])
  const g = answer.gfc2020.value, l = answer.hansen.value
  const s3Forest = g === 'Not available' ? null : g.forest
  const s3Loss = l === 'Not available' ? null : l.years.filter((y) => y.hectares > 0)
  const s3Main = s3Loss?.length ? s3Loss.reduce((a, b) => (b.hectares > a.hectares ? b : a)).year : null
  const viewerYears = Object.entries(h).filter(([k]) => +k >= 2021).sort((a, b) => b[1] - a[1])
  const viewerMain = viewerYears.length ? +viewerYears[0][0] : null
  const outside = plot.box[3] > 80
  const noLand = !h['no loss'] && !Object.keys(h).some((k) => +k > 0)
  const checks = {
    forest2020: outside ? s3Forest === null : s3Forest !== null && Math.abs(s3Forest - j.forest) <= 0.1,
    // Inside the maps Deforest Lens's "Not available" agrees only where the viewer shows no land at all, as at
    // sea (KP08); over land it must give a loss answer (PR11-1).
    lossSince2021: outside ? s3Loss === null : s3Loss === null ? noLand : (s3Main !== null) === (viewerMain !== null),
    mainYear: s3Main === viewerMain,
  }
  const agree = Object.values(checks).every(Boolean)
  if (!agree) differ++
  const lossHa = s3Loss ? s3Loss.map((y) => `${y.year}: ${y.hectares.toFixed(2)} ha`).join(', ') || 'none' : 'Not available'
  rows.push(
    `| ${plot.id} | ${plot.kind} | ${answer.plot.hectares.toFixed(2)} | ${pct(s3Forest)} (not covered ${g === 'Not available' ? 'Not available' : pct(g.notCovered)}) | ${pct(j.forest)} | ${lossHa} | ${viewerYears.map(([y, v]) => `${y}: ${pct(v)}`).join(', ') || 'none'}${h['water or no data'] ? `; water or no data ${pct(h['water or no data'])}` : ''} | ${agree ? 'agree' : `differ (${Object.keys(checks).filter((k) => !checks[k]).join(', ')})`} |`,
  )
  console.error(JSON.stringify({ id: plot.id, at: answer.at, deforestLens: { gfc2020: g, hansen: l, hectares: answer.plot.hectares }, jrcViewer: j, hansenViewer: h, checks }))
}
console.log(`Deforest Lens: ${SITE}, ${new Date().toISOString()}\n`)
console.log('| Plot | Kind | Hectares (Deforest Lens) | Forest in 2020, Deforest Lens | Forest in 2020, JRC viewer | Loss since 2021, Deforest Lens | Loss since 2021, Hansen viewer (share of plot) | Headline |')
console.log('| --- | --- | --- | --- | --- | --- | --- | --- |')
console.log(rows.join('\n'))
console.log(`\n${plots.length - differ} of ${plots.length} agree on the headline.`)
if (differ) process.exitCode = 1
