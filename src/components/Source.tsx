/**
 * PURPOSE
 *
 *   Every figure Deforest Lens shows names the map it came from, and says whether it is evidence for the
 *   plot or background for the country. These two small lines look the same under every result,
 *   so they are written once here.
 *
 * SUMMARY
 *
 *   - Source: "Source: <short name>" under each result, with an information button that opens
 *     what the source shows and its full citation. On paper the full citation prints instead.
 *     In a plot result's box only the button is drawn, in the corner, unless the box's label
 *     cannot name the map (./LookupWorkspace.module.css).
 *   - Label and TileHead: the small heading of a plot result's box, the name of its map, shown
 *     on paper and to a screen reader.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Source
 *     `detail` is optional because the satellite pictures name no version; `children` is the
 *     credit, a node so the pictures can link their terms. Replaces three copies (review RV3-2).
 *     The full citation also appears in the printed evidence sheet.
 *
 * → ./PlotLookup.tsx, ./CountryResult.tsx (Source only), ./SatellitePictures.tsx
 */
import type { ReactNode } from "react";
import { LINK } from "@/components/ui";

import { SOURCE_EXPLANATIONS, SOURCE_NAMES } from "@/lib/wording";
import { Note } from "./Note";

export function Source({ kind, name, link, detail, children }: { kind: keyof typeof SOURCE_NAMES; name: string; link: string; detail?: string; children: ReactNode }) {
  const citation = <><a href={link} className={LINK} target="_blank" rel="noreferrer">{name}</a>{detail ? `, ${detail}` : ""}. {children}</>;
  return (
    <div data-source className="text-13">
      <div className="flex items-center gap-1 print:hidden">
        <span>Source: {SOURCE_NAMES[kind]}</span>
        <Note name={`Source details for ${SOURCE_NAMES[kind]}`}>
          <p>{SOURCE_EXPLANATIONS[kind]}</p>
          <p className="mt-2">{citation}</p>
        </Note>
      </div>
      <span className="hidden print:inline">Source: {citation}</span>
    </div>
  );
}

export function Label({ text }: { text: string }) {
  return <p className="text-12 font-medium uppercase tracking-wide text-muted">{text}</p>;
}

/** A result tile's head: the glyph of what it reads, beside its label (plan 6, tasks 4 and 5). */
export function TileHead({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 text-muted">
      {icon}
      <Label text={text} />
    </div>
  );
}
