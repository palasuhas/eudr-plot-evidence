"use client";

/**
 * PURPOSE
 *
 *   The switch that sets the app light, dark, or to follow your computer. It remembers the
 *   choice on this browser, and following your computer stores nothing at all.
 *
 * SUMMARY
 *
 *   - Three choices, not two: a two-way switch has no way back to "follow my computer".
 *   - A browser that refuses storage still gets the theme it chose, for this visit.
 *   - Adapted from Odyss's ThemeToggle, without its sliding glyphs, tooltip and icons.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   THEME_KEY
 *     Also written in the inline script in ../app/layout.tsx, which cannot import it.
 *   system
 *     The absence of `data-theme` on <html>, so the stylesheet's media query decides.
 *   one place
 *     The rail and the phone's drawer each draw a switch, so neither keeps the theme itself:
 *     both read `data-theme` on <html>, and a change to it redraws both (review P5R-11).
 *   the null first render
 *     The server has no page to read, so its render, and the first one in the browser, show no
 *     choice; React then reads the page.
 *
 * → ../app/layout.tsx, ../app/globals.css
 * → ../../node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md
 */
import { useSyncExternalStore } from "react";
import { CHOSEN, SEGMENTED } from "./ui";
import { withTransition } from "@/lib/transition";

type Theme = "light" | "system" | "dark";

const THEME_KEY = "eudr:theme";

const OPTIONS: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "system", label: "System" },
  { value: "dark", label: "Dark" },
];

/* layout.tsx's inline script sets `data-theme` from storage before paint, so the page is the record. */
const shown = (): Theme => (document.documentElement.getAttribute("data-theme") as Theme | null) ?? "system";

function watch(changed: () => void) {
  const observer = new MutationObserver(changed);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
  try {
    if (theme === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, theme);
  } catch {
    // A refused write still leaves the theme applied for this visit.
  }
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(watch, shown, () => null);

  return (
    <div role="group" aria-label="Theme" className={SEGMENTED}>
      {OPTIONS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => withTransition(() => apply(value))}
          className={`inline-flex h-control-xs cursor-pointer items-center rounded-tip px-2 text-12 text-muted transition hover:text-ink ${CHOSEN}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
