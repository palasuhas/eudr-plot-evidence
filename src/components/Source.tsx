/**
 * PURPOSE
 *
 *   Every figure Deforest Lens shows names the map it came from, and says whether it is evidence for the
 *   plot or background for the country. These two small lines look the same under every result,
 *   so they are written once here.
 *
 * SUMMARY
 *
 *   - Source: "Source: <name, linked>, <version and date>. <credit>", under each result.
 *   - Label: the small heading above a result, "Evidence for this plot" or "Background for the
 *     country".
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Source
 *     `detail` is optional because the satellite pictures name no version; `children` is the
 *     credit, a node so the pictures can link their terms. Replaces three copies (review RV3-2).
 *     The text matches what the browser scripts check, character for character.
 *
 * → ./PlotLookup.tsx, ./CountryLookup.tsx, ./SatellitePictures.tsx
 */
import type { ReactNode } from "react";
import { LINK } from "@/components/ui";

export function Source({ name, link, detail, children }: { name: string; link: string; detail?: string; children: ReactNode }) {
  return (
    <p data-source className="text-13">
      Source:{" "}
      <a href={link} className={LINK} target="_blank" rel="noreferrer">
        {name}
      </a>
      {detail ? `, ${detail}` : ""}. {children}
    </p>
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
