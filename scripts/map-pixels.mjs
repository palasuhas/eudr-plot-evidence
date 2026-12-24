/**
 * PURPOSE
 *
 *   A browser check of the map has to see what a person sees: whether a shape is on the map, not
 *   whether the code believes it drew one. This counts the pixels on the map in the plot's own
 *   colour, from a screenshot.
 *
 * SUMMARY
 *
 *   - accentPixels(page): pixels in the map's box near the page's accent colour, the colour of
 *     the plot, its drawing and its handles, with the map's controls, hectare count and the tick and cross
 *     hidden. The background map draws a few dozen near it at most.
 *   - accentBox(page, within): the same count, and the box round those pixels in page coordinates,
 *     over the whole map or only the part `within`.
 *   - decode(png): an 8-bit RGB or RGBA PNG, as Chrome's screenshots are, as raw bytes.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   PNG is zlib and five row filters, which node has, so there is no dependency. Grey or palette
 *   pictures and interlacing are not read: Chrome makes none. "Near" is a summed channel distance
 *   under 45.
 *
 * → ./circle-browser.mjs, ./outline-browser.mjs, ./shoot.mjs
 */
import { inflateSync } from 'node:zlib'

/** RGBA rows of an 8-bit RGB or RGBA PNG, as Chrome's screenshots are. */
export function decode(png) {
  let at = 8, width, height, channels
  const data = []
  while (at < png.length) {
    const length = png.readUInt32BE(at), type = png.toString('latin1', at + 4, at + 8), body = png.subarray(at + 8, at + 8 + length)
    if (type === 'IHDR') { width = body.readUInt32BE(0); height = body.readUInt32BE(4); channels = body[9] === 6 ? 4 : 3 }
    if (type === 'IDAT') data.push(body)
    at += 12 + length
  }
  const raw = inflateSync(Buffer.concat(data)), stride = width * channels, out = Buffer.alloc(height * stride)
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? out[y * stride + x - channels] : 0, b = y ? out[(y - 1) * stride + x] : 0
      const c = x >= channels && y ? out[(y - 1) * stride + x - channels] : 0, v = raw[y * (stride + 1) + 1 + x]
      const paeth = () => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c }
      out[y * stride + x] = (v + [0, a, b, (a + b) >> 1, paeth()][filter]) & 255
    }
  }
  return { width, height, channels, pixels: out }
}

/** Pixels within the map's box that are near the accent colour. */
export async function accentPixels(page) {
  return (await accentBox(page)).count
}

/** The accent pixels' count and the box round them, in page pixels, or a null box with none.
 *  `within`, a box in page pixels, narrows the count to part of the map. */
export async function accentBox(page, within) {
  const { box: map, accent } = JSON.parse(await page.run(`JSON.stringify({
    box: (() => { const r = document.querySelector('[data-plot-map] canvas').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height } })(),
    accent: getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim(),
  })`))
  const box = within ?? map
  /* The map's own controls (zoom buttons, zoom bar, layer box) and the tick and cross beside an
   * open outline are not the drawing, so they are hidden for the picture: the zoom bar's greys come
   * within reach of some palettes' accent, and the tick is filled with it (review PR43-5). Shown
   * again even if the picture fails, so later steps see them. */
  const SHOW = (visibility) => `document.querySelectorAll('[data-plot-map] .maplibregl-control-container, [data-draw-actions], [data-area-count]').forEach((e) => { e.style.visibility = '${visibility}' })`
  await page.run(SHOW('hidden'))
  let data
  try {
    ({ data } = await page.cdp('Page.captureScreenshot', { format: 'png', clip: { ...box, scale: 1 } }))
  } finally {
    await page.run(SHOW(''))
  }
  const { width, height, channels, pixels } = decode(Buffer.from(data, 'base64'))
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(accent.slice(i, i + 2), 16))
  let count = 0, left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity
  for (let i = 0; i < width * height; i++) {
    const p = i * channels
    if (Math.abs(pixels[p] - r) + Math.abs(pixels[p + 1] - g) + Math.abs(pixels[p + 2] - b) >= 45) continue
    count++
    const x = i % width, y = Math.floor(i / width)
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y)
  }
  return { count, box: count ? { left: box.x + left, top: box.y + top, right: box.x + right, bottom: box.y + bottom } : null }
}
