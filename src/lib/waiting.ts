/**
 * PURPOSE
 *
 *   A button that goes quiet after a press reads as a broken app. Every wait in the app follows
 *   one pattern, by how long it has run: a fast answer shows nothing, a slower one says what
 *   it is doing, and a long one says how long it has taken. This is where the two moments are
 *   decided, once.
 *
 * SUMMARY
 *
 *   - Under 0.4s, nothing changes: a quick answer never flashes a working state.
 *   - From 0.4s, the control says what it is doing, in words.
 *   - From 3s, the control also counts the seconds it has taken.
 *   - Copied from Odyss (plan 2, task 8, R2).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   WORKING_MS, LONG_MS
 *     Nielsen's limits: about 0.1s reads as instant, 1s keeps a train of thought, and past a
 *     few seconds a person wants to know it is still going. 0.4s, not 0.1s, so a save that
 *     answers in 300ms never shows "Saving…" for one frame.
 *   phaseAt
 *     Pure, so the thresholds are tested without a clock. → ../../scripts/waiting.test.mjs
 *
 * → ../components/Waiting.tsx
 */

export const WORKING_MS = 400;
export const LONG_MS = 3000;

export type WaitPhase = "idle" | "quiet" | "working" | "long";

export function phaseAt(elapsed: number | null): WaitPhase {
  if (elapsed === null) return "idle";
  return elapsed < WORKING_MS ? "quiet" : elapsed < LONG_MS ? "working" : "long";
}
