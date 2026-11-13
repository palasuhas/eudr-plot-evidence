/**
 * PURPOSE
 *
 *   When a source has no value for a spot, the screen says "Not available" in full, the same way
 *   everywhere, so it can never be mistaken for a zero, a blank or a guess.
 *
 * SUMMARY
 *
 *   - Draws the one NOT_AVAILABLE wording, never shortened.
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

export function NotAvailable({ className }: { className?: string }) {
  return <span className={className}>{NOT_AVAILABLE}</span>;
}
