/**
 * PURPOSE
 *
 *   The four colour palettes a person can pick in Settings: Paper and moss (the default), Shell
 *   and eucalyptus, Pine and stone, and Fog and chalk. The pick is remembered on this browser
 *   only, and works the same in light, dark and system display modes.
 *
 * SUMMARY
 *
 *   - The default palette stores nothing; another pick stores its name under one key.
 *   - A stored value not on the list is ignored, so an old or tampered value falls back to the
 *     default.
 *   - A browser that refuses storage still uses the pick for this visit.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   PALETTE_KEY
 *     Also read by the inline script in ../app/layout.tsx, which applies the palette before the
 *     first paint and cannot import this file at run time; it is built from these constants.
 *   applyPalette
 *     Sets `data-palette` on <html>; ../app/palettes.css keys every colour token off it.
 *   restorePalette
 *     Re-applies the stored pick after hydration, beside the display mode, for the remount that
 *     can drop what the inline script set (review R33-W5).
 *
 * → ../components/PaletteChoices.tsx, ../components/ThemeToggle.tsx, ../app/palettes.css
 * → ../../scripts/palettes-browser.mjs
 */
export const PALETTE_KEY = "eudr:palette";
export const PALETTES = {
  moss: "Paper and moss",
  eucalyptus: "Shell and eucalyptus",
  pine: "Pine and stone",
  fog: "Fog and chalk",
} as const;
export type Palette = keyof typeof PALETTES;
export const DEFAULT_PALETTE: Palette = "moss";

export function paletteFrom(value: string | null | undefined): Palette {
  return value && Object.hasOwn(PALETTES, value) ? value as Palette : DEFAULT_PALETTE;
}

export function applyPalette(palette: Palette) {
  if (palette === DEFAULT_PALETTE) document.documentElement.removeAttribute("data-palette");
  else document.documentElement.dataset.palette = palette;
}

export function restorePalette() {
  try {
    applyPalette(paletteFrom(localStorage.getItem(PALETTE_KEY)));
  } catch {
    // Storage is refused: the palette already on the page stays for this visit.
  }
}
