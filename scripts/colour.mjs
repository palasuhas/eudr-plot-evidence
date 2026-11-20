/**
 * PURPOSE
 *
 *   The one place the checks measure how readable two colours are together, so the automatic
 *   check and the browser check can never disagree about the same pair.
 *
 * SUMMARY
 *
 *   - WCAG 2.1 contrast between two colours, always 1 or more.
 *   - Reads the colour forms the stylesheets and the browser use: `#rgb`, `#rrggbb` and `rgb(...)`.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   contrast(a, b)
 *     Takes two parsed colours, or two colour strings, which it parses first (review R33-S8).
 *   over(colour, ground)
 *     Source-over compositing, for a translucent token measured on what it is painted over.
 *
 * → ./contrast.test.mjs, ./palettes-browser.mjs
 */

const channel = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const luminance = ([r, g, b]) =>
  0.2126 * channel(r / 255) + 0.7152 * channel(g / 255) + 0.0722 * channel(b / 255);

/** `#rgb`, `#rrggbb` and `rgb(r g b / a)`. Add a form here if the stylesheet uses another. */
export function parseColour(value) {
  const text = value.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[/,]\s*([\d.]+))?\s*\)$/i.exec(text);
  if (rgb) return [+rgb[1], +rgb[2], +rgb[3], rgb[4] === undefined ? 1 : +rgb[4]];
  throw new Error(`not a colour this script can read: ${value}`);
}

/** The ratio between two opaque colours, always ≥ 1. */
export function contrast(a, b) {
  const [x, y] = [a, b].map((c) => (typeof c === "string" ? parseColour(c) : c));
  const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
}

/** Alpha-composite `[r,g,b,a]` over an opaque ground. Simple source-over, per channel. */
export const over = ([r, g, b, a = 1], ground) =>
  a === 1 ? [r, g, b] : [r, g, b].map((c, i) => c * a + ground[i] * (1 - a));
