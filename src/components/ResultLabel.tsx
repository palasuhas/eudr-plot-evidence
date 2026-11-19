/**
 * PURPOSE
 *
 *   Draws one result label, a small pill naming what one map shows, in red, green or grey. It
 *   only draws: which label and which colour is decided by the written rule in labels.ts.
 *
 * SUMMARY
 *
 *   - Red and green are the two result colours, used nowhere else in the app; grey is the muted
 *     text, for a tag that is neither good nor bad.
 *   - A red label carries the hectares lost beside its words.
 *   - The colour is never the only signal: the words say the same thing in print and to a screen
 *     reader.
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
import { lossHectares } from "@/lib/wording";

export function ResultLabel({ label }: { label: Label }) {
  return (
    <p
      data-label={label.colour}
      className={`inline-flex w-fit flex-wrap items-center gap-x-2 rounded-control border px-3 py-0.5 text-13 font-medium ${
        label.colour === "red" ? "border-result-red text-result-red" : label.colour === "green" ? "border-result-green text-result-green" : "border-line text-muted"
      }`}
    >
      <span>{label.text}</span>
      {label.hectares !== undefined && <span className="tabular-nums">{lossHectares(label.hectares)}</span>}
    </p>
  );
}
