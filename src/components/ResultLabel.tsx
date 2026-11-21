/**
 * PURPOSE
 *
 *   Draws one result label, plain words naming what one map shows behind a dot of red, green or
 *   grey. It only draws: which label and which colour is decided by the written rule in labels.ts.
 *
 * SUMMARY
 *
 *   - Red and green are the two result colours, used nowhere else in the app; grey is the muted
 *     text, for a tag that is neither good nor bad.
 *   - A red label carries the hectares lost beside its words.
 *   - The colour is never the only signal: the words say the same thing in print and to a screen
 *     reader.
 *   - Tinted: the one place the map's colour is chosen, used by the label here and by the
 *     country list's dot and loss figure (review PR37-2).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The label attribute
 *     Marks the one element the result-colour check lets carry the result green or red. Its class
 *     names are written inside the tag on purpose, so the check reads them there.
 *
 * → ../../scripts/result-colour.test.mjs
 * → ../lib/labels.ts
 */
import type { ResultLabel as Label } from "@/lib/labels";
import type { ReactNode } from "react";
import { lossHectares } from "@/lib/wording";

/** Paints its contents in the map's colour, marked as a label so the result-colour check lets it. */
export function Tinted({ colour, as: Tag = "span", className = "", children, ...rest }: {
  colour: Label["colour"]; as?: "p" | "span"; className?: string; children?: ReactNode; "aria-hidden"?: "true";
}) {
  return (
    <Tag data-label={colour} {...rest} className={`${className} ${colour === "red" ? "text-result-red" : colour === "green" ? "text-result-green" : "text-muted"}`}>
      {children}
    </Tag>
  );
}

export function ResultLabel({ label }: { label: Label }) {
  return (
    <Tinted as="p" colour={label.colour} className="inline-flex w-fit flex-wrap items-center gap-x-2 gap-y-1 text-13">
      {/* A dot and the figure in the map's colour, the words plain, not a tinted pill (owner,
        * 2026-11-21), as the country list draws them. */}
      <span aria-hidden="true" data-dot className="size-2 shrink-0 rounded-full bg-current" />
      <span className="text-body">{label.text}</span>
      {label.hectares !== undefined && <span data-hectares className="font-semibold tabular-nums">{lossHectares(label.hectares)}</span>}
    </Tinted>
  );
}
