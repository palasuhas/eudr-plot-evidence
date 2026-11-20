"use client";
/**
 * PURPOSE
 *
 *   The palette picker in Settings: three named colour sets, each with a small swatch of its
 *   sidebar and page, so a person sees the choice before making it. The pick applies at once.
 *
 * SUMMARY
 *
 *   - Native radio buttons, so the keyboard and screen readers work with no extra code.
 *   - Reads the palette from the page itself, so it agrees with the page even when storage is off.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   subscribe
 *     Watches `data-palette` on <html>, the one place the palette lives.
 *   choose
 *     The default palette removes the stored key rather than storing its name.
 *
 * → ../lib/palettes.ts, ../app/palettes.css, ./Settings.tsx
 */

import { useId, useSyncExternalStore } from "react";
import { applyPalette, DEFAULT_PALETTE, PALETTES, PALETTE_KEY, paletteFrom, type Palette } from "@/lib/palettes";

function subscribe(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-palette"] });
  return () => observer.disconnect();
}

function choose(palette: Palette) {
  applyPalette(palette);
  try {
    if (palette === DEFAULT_PALETTE) localStorage.removeItem(PALETTE_KEY);
    else localStorage.setItem(PALETTE_KEY, palette);
  } catch {
    // The current page can still use the choice when the browser disables storage.
  }
}

export function PaletteChoices() {
  const group = useId();
  const selected = useSyncExternalStore(subscribe,
    () => paletteFrom(document.documentElement.dataset.palette), () => DEFAULT_PALETTE);
  return (
    <fieldset className="palette-choices">
      <legend>Colour palette</legend>
      {Object.entries(PALETTES).map(([key, name]) => (
        <label key={key}>
          <span aria-hidden="true" className="palette-swatch" data-palette-swatch={key} />
          <span>{name}</span>
          <input type="radio" name={group} value={key} checked={selected === key} onChange={() => choose(paletteFrom(key))} />
        </label>
      ))}
    </fieldset>
  );
}
