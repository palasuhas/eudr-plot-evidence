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
 *   the null first render
 *     The server has no storage, so a first client render that read it would disagree with the
 *     HTML, and React leaves that mismatch unpatched. Starting at `null` matches the server.
 *
 * → ../app/layout.tsx, ../app/globals.css
 * → ../../node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md
 */
import { useEffect, useState } from "react";

type Theme = "light" | "system" | "dark";

const THEME_KEY = "eudr:theme";

const OPTIONS: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "system", label: "System" },
  { value: "dark", label: "Dark" },
];

function stored(): Theme {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    return raw === "light" || raw === "dark" ? raw : "system";
  } catch {
    return "system";
  }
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
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(stored());
  }, []);

  return (
    <div role="group" aria-label="Theme" className="inline-flex gap-1 rounded-lg bg-raised p-1">
      {OPTIONS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => {
            setTheme(value);
            apply(value);
          }}
          className={`rounded-md px-2 py-1 text-sm ${
            theme === value ? "bg-overlay text-ink" : "text-muted hover:text-ink"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
