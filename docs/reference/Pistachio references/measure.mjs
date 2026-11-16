/**
 * PURPOSE
 *
 *   The app's colours are to come from photographs of pistachios, not from memory (plan 5, task 1).
 *   This script looks at every photo in this folder and says which colours it is made of and how
 *   much of the picture each one covers, so the palette and the share of each colour can be traced
 *   to a picture.
 *
 * SUMMARY
 *
 *   - Each photo is drawn in a sealed headless Chrome and its pixels read back, so no image package
 *     is needed.
 *   - The pixels are grouped into a few main colours, and each colour's share is counted.
 *   - Every pixel is also sorted by its hue and lightness into cream (the shell in light), brown
 *     (shell in shade, the hull, the skin's brown side), plum (the skin), green or other, and each
 *     part's share and average colour are counted. The sorting rule is written below, so a reader
 *     can disagree with it.
 *   - The results are written beside the photos, as `measurements.json` and `measurements.md`.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run it with `node "docs/reference/Pistachio references/measure.mjs"`. It needs Chrome, found
 *   as scripts/shoot.mjs finds it, and nothing else. It does not serve the app.
 *
 *   readPixels
 *     The photo goes to the page as a data address, since a file:// picture taints the canvas.
 *     It is drawn 240 pixels wide; at that size a photo still has its colours and the grouping
 *     takes under a second.
 *   kMeans
 *     Twelve groups, started from pixels evenly spaced through the picture sorted by lightness,
 *     so a run gives the same answer every time. Twenty rounds is past where it settles here.
 *   partOf
 *     The sorting rule, applied to every pixel. Hue is in degrees, saturation and lightness from 0
 *     to 1. Purple to red hues with some colour, neither near-black shadow nor near-white, are plum; yellow-green to green with some colour
 *     is green; light warm colours are cream; darker warm colours with some colour are brown;
 *     anything else, such as a grey stone or a white sky, is other. Shares come from the pixels,
 *     not the groups, because a small patch of skin is swallowed by a brown group.
 *
 * → ./README.md, ../../../scripts/shoot.mjs
 * → ../../plans/5-interface/interface-tasks.md#1-photographs-and-the-measured-palette
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { withChrome } from '../../../scripts/shoot.mjs'

const HERE = import.meta.dirname
const GROUPS = 12
const ROUNDS = 20
const WIDTH = 240

const photos = readdirSync(HERE).filter((name) => name.endsWith('.jpg')).sort()

const hex = ([r, g, b]) =>
  '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()

function hsl([r, g, b]) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60
  else if (max === g) h = ((b - r) / d + 2) * 60
  else h = ((r - g) / d + 4) * 60
  return [h, s, l]
}

export function partOf(rgb) {
  const [h, s, l] = hsl(rgb)
  if (s >= 0.12 && (h >= 280 || h < 15) && l >= 0.15 && l < 0.75) return 'plum'
  if (s >= 0.15 && h >= 60 && h < 170) return 'green'
  if (h >= 15 && h < 60 && l >= 0.6) return 'cream'
  if (h >= 15 && h < 60 && l < 0.6 && s >= 0.1) return 'brown'
  return 'other'
}

function kMeans(pixels, groups = GROUPS) {
  const sorted = [...pixels].sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]))
  let centres = Array.from({ length: groups }, (_, i) =>
    sorted[Math.floor(((i + 0.5) / groups) * sorted.length)].slice(),
  )
  let counts = []
  for (let round = 0; round < ROUNDS; round++) {
    const sums = centres.map(() => [0, 0, 0])
    counts = centres.map(() => 0)
    for (const p of pixels) {
      let best = 0
      let bestDistance = Infinity
      for (let c = 0; c < centres.length; c++) {
        const d = (p[0] - centres[c][0]) ** 2 + (p[1] - centres[c][1]) ** 2 + (p[2] - centres[c][2]) ** 2
        if (d < bestDistance) {
          bestDistance = d
          best = c
        }
      }
      sums[best][0] += p[0]
      sums[best][1] += p[1]
      sums[best][2] += p[2]
      counts[best]++
    }
    centres = centres.map((c, i) => (counts[i] ? sums[i].map((v) => v / counts[i]) : c))
  }
  return centres
    .map((rgb, i) => ({ hex: hex(rgb), share: counts[i] / pixels.length, part: partOf(rgb) }))
    .filter((g) => g.share > 0)
    .sort((a, b) => b.share - a.share)
}

async function readPixels(page, file) {
  const data = 'data:image/jpeg;base64,' + readFileSync(path.join(HERE, file)).toString('base64')
  const flat = await page.run(`(async () => {
    const img = new Image()
    img.src = ${JSON.stringify(data)}
    await img.decode()
    const h = Math.round(img.naturalHeight * ${WIDTH} / img.naturalWidth)
    const canvas = document.createElement('canvas')
    canvas.width = ${WIDTH}
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0, ${WIDTH}, h)
    return Array.from(ctx.getImageData(0, 0, ${WIDTH}, h).data)
  })()`)
  const pixels = []
  for (let i = 0; i < flat.length; i += 4) pixels.push([flat[i], flat[i + 1], flat[i + 2]])
  return pixels
}

const results = []
const plumPixels = []
await withChrome(
  async (page) => {
    for (const file of photos) {
      const pixels = await readPixels(page, file)
      const sums = {}
      for (const p of pixels) {
        if (partOf(p) === 'plum') plumPixels.push(p)
        const s = (sums[partOf(p)] ??= [0, 0, 0, 0])
        s[0] += p[0]
        s[1] += p[1]
        s[2] += p[2]
        s[3]++
      }
      const parts = {}
      for (const [part, [r, g, b, n]] of Object.entries(sums))
        parts[part] = { share: n / pixels.length, mean: hex([r / n, g / n, b / n]) }
      results.push({ file, groups: kMeans(pixels), parts })
    }
  },
  { port: 9351, width: 400, height: 300 },
)

/* The skin's own range: its pixels from every photo, pooled and split by hue band, since one
 * average, or a grouping by distance, would hide a small purple end among the red-browns. */
const BANDS = [
  ['violet', 280, 330],
  ['rose', 330, 355],
  ['red-brown', 355, 375],
]
const skin = BANDS.map(([band, from, to]) => {
  const inBand = plumPixels.filter((p) => {
    const h = hsl(p)[0]
    return (h >= from && h < to) || (h + 360 >= from && h + 360 < to)
  })
  const mean = [0, 1, 2].map((i) => inBand.reduce((sum, p) => sum + p[i], 0) / (inBand.length || 1))
  return { band, hues: `${from}–${to % 360}`, share: inBand.length / plumPixels.length, mean: hex(mean) }
})

const pct = (x) => (x * 100).toFixed(1) + '%'
const PARTS = ['cream', 'brown', 'plum', 'green', 'other']
const lines = [
  '# Measured colours',
  '',
  '*Written by `measure.mjs`. Do not edit by hand; run the script again.*',
  '',
  'Each photo, drawn 240 pixels wide, grouped into twelve colours. "Part" is the sorting rule in',
  "the script's header.",
  '',
  '## Share of each part, per photo, by pixel, with its average colour',
  '',
  '| Photo | ' + PARTS.join(' | ') + ' |',
  '|---|' + PARTS.map(() => '---:').join('|') + '|',
  ...results.map((r) => `| ${r.file} | ` + PARTS.map((p) => (r.parts[p] ? `${pct(r.parts[p].share)} \`${r.parts[p].mean}\`` : '0%')).join(' | ') + ' |'),
  '',
]
lines.push(
  "## The skin's own range",
  '',
  'Every plum pixel from every photo, pooled and split by hue band, in degrees, with its average colour.',
  '',
  '| Band | Hues | Share of the skin | Average colour |',
  '|---|---|---:|---|',
  ...skin.map((g) => `| ${g.band} | ${g.hues} | ${pct(g.share)} | \`${g.mean}\` |`),
  '',
)
for (const r of results) {
  lines.push(`## ${r.file}`, '', '| Colour | Share | Part |', '|---|---:|---|')
  for (const g of r.groups) lines.push(`| \`${g.hex}\` | ${pct(g.share)} | ${g.part} |`)
  lines.push('')
}
writeFileSync(path.join(HERE, 'measurements.json'), JSON.stringify({ photos: results, skin }, null, 2) + '\n')
writeFileSync(path.join(HERE, 'measurements.md'), lines.join('\n'))
console.log(lines.slice(9, 20 + results.length).join('\n'))
