"use client";

/**
 * PURPOSE
 *
 *   A person who has looked up a plot needs one page they can hand to a buyer or keep on file:
 *   the plot, what every map shows for it with its source, when it was looked up, and where the
 *   method is explained. This prints the result already on screen as that page. It asks no map
 *   again, so the sheet shows exactly what the person saw.
 *
 * SUMMARY
 *
 *   - "Print evidence sheet" prints the plot's result alone, laid out for A4 or US letter.
 *   - The printed page adds a sketch of the outline, the date and time of the lookup, each link
 *     written out in full, and a link to the method page.
 *   - Pictures and anything else shown under the result print as they are, Not available included.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   PrintSheet
 *     Marks <html> with data-printing and the result with data-print-target, then opens the
 *     browser's print. globals.css hides everything else in print while the mark is on, and the
 *     mark comes off on afterprint. Print-to-PDF is the browser's; no PDF library (plan 4).
 *   SheetHeader, SheetFooter
 *     The title, the server's time for the lookup, and the method address. Hidden on screen and
 *     on a person's own Ctrl+P; shown only inside the marked result (review RV4-11).
 *   OutlineSketch
 *     The outline drawn flat, with longitude narrowed by the cosine of the plot's latitude so the
 *     shape is not stretched. Not a map: no scale, no background.
 *
 * → ./PlotLookup.tsx, ../app/globals.css
 * → ../../scripts/evidence-sheet-browser.mjs
 */
import { OUTLINE, OUTLINE_ICON } from "@/components/ui";
import { GlyphButton, PrinterIcon } from "./icons";
import type { ReactNode, RefObject } from "react";
import type { Polygon } from "@/lib/geometry";
import { OUTLINE_LABEL, PRINT, PRINT_SHEET, SHEET_METHOD, SHEET_NOTE, SHEET_TITLE, lookedUpAt } from "@/lib/wording";

/* A sheet's top and bottom, on paper only: globals.css shows them while a sheet is printing. An
 * outline's result and a point's share them, so every sheet has its title, time and method (RV4-2). */
export function SheetHeader({ name, at, children }: { name: string | null; at: string; children?: ReactNode }) {
  return (
    <header data-sheet-header className="flex-col gap-2">
      <h2 className="text-17 font-semibold">{SHEET_TITLE}</h2>
      {name && <p className="font-medium">{name}</p>}
      {children}
      <p className="text-13">{lookedUpAt(at)}</p>
    </header>
  );
}

export function SheetFooter() {
  const method = new URL("/method", window.location.origin).href;
  return (
    <footer data-sheet-footer className="flex-col gap-1 text-13">
      <p>{SHEET_NOTE}</p>
      <p>
        {SHEET_METHOD} <a href={method}>{method}</a>
      </p>
    </footer>
  );
}

/** `glyph` draws the printer alone, named by its tooltip, for the result's row of actions (owner,
 *  2026-11-23, plan 12, P12-11); `short` says only "Print", for the heading over a result. */
export function PrintSheet({ target, label = PRINT_SHEET, glyph = false, short = false }: { target: RefObject<HTMLElement | null>; label?: string; glyph?: boolean; short?: boolean }) {
  function print() {
    const element = target.current;
    if (!element) return;
    const root = document.documentElement;
    root.setAttribute("data-printing", "");
    element.setAttribute("data-print-target", "");
    window.addEventListener(
      "afterprint",
      () => {
        root.removeAttribute("data-printing");
        element.removeAttribute("data-print-target");
      },
      { once: true },
    );
    window.print();
  }

  if (glyph) return <GlyphButton name={label} icon={<PrinterIcon />} look={OUTLINE_ICON} data-print-sheet onClick={print} />;
  return (
    <button type="button" data-print-sheet onClick={print} aria-label={short ? label : undefined} className={`${OUTLINE} self-start print:hidden`}>
      <PrinterIcon /> {short ? PRINT : label}
    </button>
  );
}

const WIDTH = 220;
const HEIGHT = 150;
const PAD = 8;

export function OutlineSketch({ polygons }: { polygons: Polygon[] }) {
  const corners = polygons.flat(2);
  if (corners.length === 0) return null;
  const meanLat = corners.reduce((sum, [, lat]) => sum + lat, 0) / corners.length;
  const squeeze = Math.cos((meanLat * Math.PI) / 180);
  const xs = corners.map(([lon]) => lon * squeeze);
  const ys = corners.map(([, lat]) => -lat);
  const [minX, minY] = [Math.min(...xs), Math.min(...ys)];
  const span = Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY) || 1;
  const scale = (Math.min(WIDTH, HEIGHT) - 2 * PAD) / span;
  const path = polygons
    .flat()
    .map((ring) => "M" + ring.map(([lon, lat]) => `${(PAD + (lon * squeeze - minX) * scale).toFixed(1)} ${(PAD + (-lat - minY) * scale).toFixed(1)}`).join("L") + "Z")
    .join("");
  return (
    <figure className="flex flex-col gap-1">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-36 w-auto" role="img" aria-label={OUTLINE_LABEL}>
        <path d={path} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      <figcaption className="text-12 text-muted">{OUTLINE_LABEL}</figcaption>
    </figure>
  );
}
