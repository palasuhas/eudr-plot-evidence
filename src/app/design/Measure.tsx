"use client";

/**
 * PURPOSE
 *
 *   Prints, beside a sample on the design reference page, the value the browser actually gives it,
 *   so the page shows what the styles say today rather than what someone once typed about them.
 *
 * SUMMARY
 *
 *   - Wraps one sample and prints one of its measured values: a size, a corner, a gap, a weight, a
 *     colour or a shadow.
 *   - Measures again when the theme changes or the window is resized, since dark mode changes the
 *     colours and the two display sizes grow with the room they have.
 *   - Prints nothing until it has measured, so the server and the browser agree on the first paint.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   What it reads
 *     `getComputedStyle` of the wrapper's first child, for the CSS property named by `read`. A
 *     colour comes back as `rgb()`, or as `color(srgb …)` when it is mixed, and either is turned into
 *     a hex code; anything else is printed as the browser wrote it. Tailwind's empty shadow layers
 *     are left out, and a full round's huge radius is printed as "fully round". A pixel value is rounded to a tenth.
 *   When it reads again
 *     On a change to the root's attributes (the theme switch sets `data-theme`), on the system
 *     theme changing, and on resize.
 *
 * → ./page.tsx
 */
import { useEffect, useRef, useState, type ReactNode } from "react";

function hex(value: string) {
  const parts = /^rgba?\(([\d.]+),? ([\d.]+),? ([\d.]+)(?:,? \/? ?([\d.]+))?\)$/.exec(value);
  if (!parts) return value;
  const code = `#${parts.slice(1, 4).map((n) => Math.round(Number(n)).toString(16).padStart(2, "0")).join("")}`;
  return parts[4] && Number(parts[4]) < 1 ? `${code} at ${Math.round(Number(parts[4]) * 100)}%` : code;
}

/** A mixed colour comes back as `color(srgb r g b)`, each channel from 0 to 1. */
function srgb(value: string) {
  const parts = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/.exec(value);
  if (!parts) return value;
  const [r, g, b] = parts.slice(1, 4).map((n) => Math.round(Number(n) * 255));
  return hex(`rgb(${r}, ${g}, ${b}${parts[4] ? `, ${parts[4]}` : ""})`);
}

/** Tailwind stacks empty shadow layers under every shadow, and a full round is a huge radius;
 *  neither says anything to a reader. */
function plain(read: string, value: string) {
  if (read === "box-shadow") return value.split(/, (?=#)/).filter((layer) => !/ at 0% /.test(layer)).join(", ");
  if (/e\+|^\d{5,}/.test(value)) return "fully round";
  return value;
}

function tidy(read: string, value: string) {
  return plain(read, value.replace(/color\(srgb[^)]*\)/g, srgb).replace(/rgba?\([^)]*\)/g, hex).replace(/(\d+\.\d+)px/g, (_, n) => `${Math.round(Number(n) * 10) / 10}px`));
}

export function Measure({ read, children }: { read: string; children: ReactNode }) {
  const box = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState("");

  useEffect(() => {
    const sample = box.current?.firstElementChild;
    if (!sample) return;
    const measure = () => setValue(tidy(read, getComputedStyle(sample).getPropertyValue(read)));
    measure();
    const root = new MutationObserver(measure);
    root.observe(document.documentElement, { attributes: true });
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", measure);
    addEventListener("resize", measure);
    return () => {
      root.disconnect();
      scheme.removeEventListener("change", measure);
      removeEventListener("resize", measure);
    };
  }, [read]);

  return (
    <span ref={box} className="flex flex-col items-start gap-2">
      {children}
      <code className="text-12 text-muted tabular-nums" data-measured={read}>{value}</code>
    </span>
  );
}
