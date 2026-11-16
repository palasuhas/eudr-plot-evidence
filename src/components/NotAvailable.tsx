/**
 * PURPOSE
 *
 *   When a source has no value for a spot, the screen says "Not available" in full, the same way
 *   everywhere, so it can never be mistaken for a zero, a blank or a guess.
 *
 * SUMMARY
 *
 *   - Draws the one NOT_AVAILABLE wording, never shortened, in the grey for a missing value:
 *     a fact about the source, never an error colour.
 *   - Adapted from Odyss, which shortened it to "n.a."; this project's rule is the full words.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   NotAvailable
 *     The words come from ../lib/wording.ts, so a screen and an export cannot disagree.
 *
 * → ../lib/wording.ts
 * → ../../docs/decisions/code.md#a-value-the-source-does-not-have-is-not-a-value
 */
import { NOT_AVAILABLE } from "@/lib/wording";

export function NotAvailable() {
  return <span className="text-faint">{NOT_AVAILABLE}</span>;
}
