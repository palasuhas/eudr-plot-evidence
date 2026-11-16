/**
 * PURPOSE
 *
 *   Turns the colours measured from the photographs into the app's palette, and proves on paper
 *   that every pairing is readable before any screen is built from it (plan 5, task 1). The owner
 *   reviews the result on the swatch page this writes.
 *
 * SUMMARY
 *
 *   - Each colour's hue comes from the photos, through measurements.json. Its lightness is solved
 *     by code so it clears the contrast floors. Its strength of colour is set by hand, written
 *     below, toned down from the photos so a screen does not read as a yellow page.
 *   - The share of the screen the accent may take, and the split of the one gradient, come from
 *     the photos' measured shares.
 *   - It writes palette.json, the swatch page swatches.html, and a screenshot of it in each mode,
 *     and fails if any pairing misses its floor.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run `node "docs/reference/Pistachio references/measure.mjs"` first, then this file. It needs
 *   Chrome for the two screenshots, found as scripts/shoot.mjs finds it.
 *
 *   HUES
 *     Read from measurements.json: the cream and brown parts' average over every photo, and the
 *     rose band of the skin. The skin's red-brown band is most of the skin, but sits beside the
 *     error colour's hue, so the accent takes the rose end.
 *   solve
 *     Binary search on HSL lightness for the colour nearest a target contrast against a ground,
 *     on the dark or light side of it. The floors are the plan's: text 4.5, a layer 1.05 from the
 *     one under it, a hairline 1.12, a field's outline 3.
 *   GREEN
 *     Not from the photos. Their only green is the olive of leaves, which does not read as
 *     "passed"; green's job here is its usual meaning, so its hue is the usual one.
 *
 * → ./measure.mjs, ./measurements.json, ./README.md, ../../../scripts/shoot.mjs
 * → ../../plans/5-interface/interface.md#the-shape
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { withChrome } from '../../../scripts/shoot.mjs'

const HERE = import.meta.dirname
const measured = JSON.parse(readFileSync(path.join(HERE, 'measurements.json'), 'utf8'))

// --- colour maths ---------------------------------------------------------------------------
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const hexOf = (rgb) =>
  '#' + rgb.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('').toUpperCase()
const channel = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const lum = ([r, g, b]) => 0.2126 * channel(r / 255) + 0.7152 * channel(g / 255) + 0.0722 * channel(b / 255)
export const ratio = (a, b) => {
  const [hi, lo] = [lum(rgbOf(a)), lum(rgbOf(b))].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
function hueOf(hex) {
  const [r, g, b] = rgbOf(hex).map((v) => v / 255)
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  if (!d) return 0
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return Math.round(((h * 60) + 360) % 360)
}
function fromHsl(h, s, l) {
  const k = (n) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  return hexOf([0, 8, 4].map((n) => 255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))))
}
/** The lightness that puts hue h at saturation s `target` away from `ground`, darker or lighter. */
function solve(h, s, ground, target, side) {
  let lo = 0
  let hi = 1
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    const c = fromHsl(h, s, mid)
    const isSide = side === 'darker' ? lum(rgbOf(c)) < lum(rgbOf(ground)) : lum(rgbOf(c)) > lum(rgbOf(ground))
    const enough = isSide && ratio(c, ground) >= target
    /* Darker: an enough colour can go lighter. Lighter: an enough colour can go darker. */
    if ((side === 'darker') === enough) lo = mid
    else hi = mid
  }
  return fromHsl(h, s, side === 'darker' ? lo : hi)
}

// --- what the photos say ----------------------------------------------------------------------
const mean = (part) => {
  const rows = measured.photos.filter((p) => p.parts[part]?.share > 0.02)
  const w = rows.reduce((sum, p) => sum + p.parts[part].share, 0)
  return hexOf([0, 1, 2].map((i) => rows.reduce((sum, p) => sum + rgbOf(p.parts[part].mean)[i] * p.parts[part].share, 0) / w))
}
const HUES = {
  shell: hueOf(mean('cream')),
  brown: hueOf(mean('brown')),
  plum: hueOf(measured.skin.find((b) => b.band === 'rose').mean),
}
const share = (part) => measured.photos.reduce((sum, p) => sum + (p.parts[part]?.share ?? 0), 0) / measured.photos.length
const nut = share('cream') + share('brown') + share('plum')
const SHARES = {
  shellFamily: (share('cream') + share('brown')) / nut,
  plum: share('plum') / nut,
  plumOfGradient: share('plum') / (share('plum') + share('brown')),
}

// --- the palette ------------------------------------------------------------------------------
const GREEN_HUE = 145
const WHITE = '#FFFFFF'
function build(mode) {
  const light = mode === 'light'
  const L = {}
  if (light) {
    L.page = fromHsl(HUES.shell, 0.5, 0.975)
    L.panel = solve(HUES.shell, 0.42, L.page, 1.08, 'darker')
    L.control = solve(HUES.shell, 0.36, L.panel, 1.08, 'darker')
    L.menu = solve(HUES.shell, 0.32, L.control, 1.08, 'darker')
  } else {
    L.page = fromHsl(HUES.shell, 0.18, 0.075)
    L.panel = solve(HUES.shell, 0.15, L.page, 1.15, 'lighter')
    L.control = solve(HUES.shell, 0.13, L.panel, 1.15, 'lighter')
    L.menu = solve(HUES.shell, 0.12, L.control, 1.15, 'lighter')
  }
  const deepest = L.menu
  const side = light ? 'darker' : 'lighter'
  const text = {
    ink: solve(HUES.plum, light ? 0.2 : 0.25, L.page, 15, side),
    body: solve(HUES.plum, light ? 0.12 : 0.14, deepest, 7.5, side),
    muted: solve(HUES.brown, light ? 0.12 : 0.14, deepest, 5.2, side),
    faint: solve(HUES.brown, light ? 0.1 : 0.1, deepest, 4.55, side),
  }
  const lines = {
    hairline: solve(HUES.shell, light ? 0.22 : 0.1, L.panel, 1.25, side),
    outline: solve(HUES.brown, light ? 0.14 : 0.1, deepest, 3.05, side),
  }
  const accent = {
    plum: solve(HUES.plum, light ? 0.32 : 0.4, deepest, 5, side),
    brown: solve(HUES.brown, light ? 0.4 : 0.42, deepest, 4.6, side),
    error: solve(357, light ? 0.68 : 0.85, deepest, 4.6, side),
    green: solve(GREEN_HUE, light ? 0.55 : 0.45, deepest, 4.6, side),
  }
  return { layers: L, text, lines, accent }
}
const modes = { light: build('light'), dark: build('dark') }
/* The one gradient, on the main button only, the same in both modes: white words on both ends. */
const gradient = {
  plum: solve(HUES.plum, 0.38, WHITE, 6, 'darker'),
  brown: solve(HUES.brown, 0.42, WHITE, 5, 'darker'),
  /* Where the blend's midpoint sits, from the photos: the skin's share of skin plus brown. */
  measuredMidpoint: Math.round(SHARES.plumOfGradient * 100),
}

// --- every pairing, against its floor ---------------------------------------------------------
const rows = []
for (const [mode, p] of Object.entries(modes)) {
  const layers = Object.entries(p.layers)
  for (const [name, colour] of [...Object.entries(p.text), ['plum', p.accent.plum], ['error', p.accent.error], ['green', p.accent.green], ['brown', p.accent.brown]])
    for (const [ground, g] of layers) rows.push({ mode, what: `${name} text on ${ground}`, value: ratio(colour, g), floor: 4.5 })
  for (let i = 1; i < layers.length; i++)
    rows.push({ mode, what: `${layers[i][0]} on ${layers[i - 1][0]}`, value: ratio(layers[i][1], layers[i - 1][1]), floor: 1.05 })
  rows.push({ mode, what: 'hairline on panel', value: ratio(p.lines.hairline, p.layers.panel), floor: 1.12 })
  for (const [ground, g] of layers) rows.push({ mode, what: `field outline on ${ground}`, value: ratio(p.lines.outline, g), floor: 3 })
}
rows.push({ mode: 'both', what: 'white on the gradient, plum end', value: ratio(WHITE, gradient.plum), floor: 4.5 })
rows.push({ mode: 'both', what: 'white on the gradient, brown end', value: ratio(WHITE, gradient.brown), floor: 4.5 })
const misses = rows.filter((r) => r.value < r.floor)

const palette = { hues: HUES, shares: SHARES, greenHue: GREEN_HUE, ...modes, gradient }
writeFileSync(path.join(HERE, 'palette.json'), JSON.stringify(palette, null, 2) + '\n')

// --- the swatch page --------------------------------------------------------------------------
const chip = (hex, label, ink) =>
  `<div class="chip" style="background:${hex};color:${ink}"><b>${label}</b><span>${hex}</span></div>`
function sheet(mode) {
  const p = modes[mode]
  const t = p.text
  const grad = (mid) => `linear-gradient(90deg, ${gradient.plum}, ${mid}%, ${gradient.brown})`
  const button = (mid, state) =>
    `<button style="background:${grad(mid)};${state === 'hover' ? 'filter:brightness(1.05);' : ''}${state === 'disabled' ? `background:${p.layers.menu};color:${t.faint};` : ''}">Look up</button>`
  return `<section style="background:${p.layers.page};color:${t.ink}">
  <h2>${mode === 'light' ? 'Light' : 'Dark'} mode</h2>
  <h3>Layers, each a step ${mode === 'light' ? 'darker' : 'lighter'} than the one under it</h3>
  <div class="row">${Object.entries(p.layers).map(([n, c]) => chip(c, n, t.ink)).join('')}</div>
  <h3>Text, on the deepest layer</h3>
  <div class="row" style="background:${p.layers.menu};padding:12px;border-radius:12px">${Object.entries(t).map(([n, c]) => `<p style="color:${c};margin:0 16px 0 0">${n} ${c}</p>`).join('')}</div>
  <h3>Accent, brown, error, and the lines</h3>
  <div class="row">${chip(p.accent.plum, 'plum, press this', mode === 'light' ? WHITE : p.layers.page)}${chip(p.accent.brown, 'brown, in small amounts', mode === 'light' ? WHITE : p.layers.page)}${chip(p.accent.error, 'error, refused or failed', mode === 'light' ? WHITE : p.layers.page)}${chip(p.lines.hairline, 'hairline', t.ink)}${chip(p.lines.outline, 'field outline', mode === 'light' ? WHITE : p.layers.page)}</div>
  ${mode === 'light' ? `<h3>A card both ways: darker than the page (the convention, built) and white (Odyss)</h3>
  <div class="row"><div class="card" style="background:${p.layers.panel};border:1px solid ${p.lines.hairline}">Card on the convention's darker panel</div><div class="card" style="background:#FFFFFF;border:1px solid ${p.lines.hairline};box-shadow:0 1px 2px rgba(0,0,0,.06),0 2px 8px rgba(0,0,0,.05)">Card in white, as Odyss has it</div></div>` : ''}
  <h3>Green, only where it confirms something the person did</h3>
  <div class="row"><p style="color:${p.accent.green}">✓ Plot saved</p><p style="color:${p.accent.green}">✓ Sheet downloaded</p><p style="color:${p.accent.green}">✓ Signed in</p><p style="color:${p.accent.green}">✓ Rule 3, "the file is a FeatureCollection": no fault found</p></div>
  <p style="color:${t.muted}">Never on a map result, a number or a plot.</p>
  <h3>The main button, beside an outline button and a grey one</h3>
  <div class="row">${button(gradient.measuredMidpoint, 'rest')}${button(gradient.measuredMidpoint, 'hover')}${button(gradient.measuredMidpoint, 'disabled')}
    <button style="background:${p.layers.panel};color:${t.ink};border:1.25px solid ${p.accent.plum}">Save plot</button>
    <button style="background:${p.layers.control};color:${t.ink};border:1px solid ${p.lines.outline}">Cancel</button></div>
  <p style="color:${t.muted}">At rest, hovered and disabled. The blend's midpoint sits at ${gradient.measuredMidpoint}%, the skin's share of skin plus brown in the photos. For comparison, an even split:</p>
  <div class="row">${button(50, 'rest')}</div>
  <h3>Each colour's share: a sample screen beside the photos</h3>
  <div class="share"><div style="flex:${(1 - SCREEN_ACCENT) * 100};background:${p.layers.panel}"></div><div style="flex:${SCREEN_ACCENT * 100};background:${p.accent.plum}"></div></div>
  <p style="color:${t.muted}">Sample screen: layers and text ${pct(1 - SCREEN_ACCENT)}, accent ${pct(SCREEN_ACCENT)}.</p>
  <div class="share"><div style="flex:${SHARES.shellFamily * 100};background:${mean('cream')}"></div><div style="flex:${SHARES.plum * 100};background:${measured.skin.find((b) => b.band === 'rose').mean}"></div></div>
  <p style="color:${t.muted}">The photos: shell and brown ${pct(SHARES.shellFamily)}, skin ${pct(SHARES.plum)}.</p>
</section>`
}
const pct = (x) => (x * 100).toFixed(0) + '%'
/* A sample screen: the lookup page with one filled button, its focus ring and a link in a
 * result, as a share of the screen's area. A plan figure, not a measurement of a built page. */
const SCREEN_ACCENT = 0.05
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pistachio swatches</title>
<style>body{margin:0;font:14px/1.45 system-ui,sans-serif}section{padding:24px 32px}h2{font-size:24px;margin:0 0 8px}h3{font-size:15px;font-weight:600;margin:20px 0 8px}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.chip{width:150px;height:72px;border-radius:12px;padding:8px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;border:1px solid rgba(0,0,0,.08)}
.chip span{font:12px ui-monospace,monospace}.card{width:300px;padding:16px;border-radius:12px}button{height:36px;padding:0 16px;border-radius:8px;border:0;color:#fff;font:600 13px system-ui;cursor:pointer}
.share{display:flex;height:24px;width:480px;border-radius:6px;overflow:hidden;margin-top:8px}</style></head>
<body>${sheet('light')}${sheet('dark')}
<section style="background:#fff;color:#000"><h3>Every pairing against its floor</h3><table>${rows.map((r) => `<tr><td>${r.mode}</td><td>${r.what}</td><td>${r.value.toFixed(2)}</td><td>≥ ${r.floor}</td><td>${r.value >= r.floor ? 'ok' : 'MISS'}</td></tr>`).join('')}</table></section></body></html>`
writeFileSync(path.join(HERE, 'swatches.html'), html)

await withChrome(
  async (page) => {
    const url = 'file:///' + path.join(HERE, 'swatches.html').replace(/\\/g, '/')
    await page.go(url)
    const height = await page.run('document.body.scrollHeight')
    await page.resize(1100, height)
    await page.shot(path.join(HERE, 'swatches.png'))
  },
  { port: 9352, width: 1100, height: 900 },
)

console.log(JSON.stringify({ hues: HUES, shares: SHARES, gradient }, null, 1))
console.log(`${rows.length} pairings, ${misses.length} under their floor`)
for (const m of misses) console.log(`MISS ${m.mode}: ${m.what} ${m.value.toFixed(2)} < ${m.floor}`)
if (misses.length) process.exit(1)
