/**
 * COPIED FROM ODYSS
 *
 *   Odyss's private repository at commit 9711aa9 (9711aa93a5eef94aa7eacdb25278cd0968ece9c7), copied whole by the owner's
 *   decision P6D-9 ("The design and code should be exactly the same for odyss and this app").
 *   Changed: only this app's colour, size and corner names in place of Odyss's. Every
 *   "→" path and dated note below is Odyss's and points into that repository, not this one.
 *   → ../../docs/plans/6-redesign/redesign-questions.md
 *
 * PURPOSE
 *
 *   A note, a menu, a line or a tooltip that eases in should ease out too. Without this they
 *   arrived gently and then vanished in one frame, which reads as a glitch rather than as the
 *   thing going away. This keeps a leaving surface on screen just long enough to fade out.
 *
 * SUMMARY
 *
 *   - Keeps what was last shown on screen while it leaves, then lets it go.
 *   - A press during the exit reaches whatever is under it: a leaving surface takes no clicks.
 *   - One way for every surface React removes; the dialogs and the drawer leave in CSS.
 *   - Content that lands after its page did rises as it lands, so a page change never ends on
 *     a loading state and then swaps with no motion.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   useExit, LEAVE
 *     Holds the last truthy value while the new one is falsy. It rises in on `animate-rise` and
 *     leaves on a transition, not the keyframe reversed: a change to a finished animation's
 *     direction does not restart it, so a reversed `rise` dropped the surface to its end state
 *     at once and never fired the event that lets it go (diff review C1, 2026-10-11). Dropping
 *     the animation hands its last frame to the transition as the from-state, so it fades from
 *     wherever it was, mid-rise included. Adjusts state during render, React's pattern for state
 *     derived from a prop, so the exit starts in the same render that removed the value.
 *   RELEASE_MS
 *     A ceiling, not the exit's length: a surface whose transition never runs (hidden in the
 *     frame it appeared) is let go anyway, rather than staying mounted and invisible.
 *   useLateRise
 *     `animate-rise` only when the content was not ready as the page mounted. When it was,
 *     the page change already carried it in, and a second entrance would stack on the first.
 *
 * → ../app/globals.css `--duration-exit`, ../../.claude/rules/motion.md
 * → ../../docs/decisions/motion.md
 */

import { useEffect, useState, type SyntheticEvent } from "react";

const LEAVE =
  "pointer-events-none translate-y-1 opacity-0 transition-[opacity,translate] duration-(--duration-exit) ease-out";

const RELEASE_MS = 1000;

export function useExit<T>(value: T) {
  const [last, setLast] = useState(value);
  if (value && value !== last) setLast(value);
  const leaving = !value && !!last;
  useEffect(() => {
    if (!leaving) return;
    const release = setTimeout(() => setLast(value), RELEASE_MS);
    return () => clearTimeout(release);
  }, [leaving, value]);
  return {
    /** What to draw: the value, or while it leaves, the last one. */
    shown: leaving ? last : value,
    leaving,
    motion: leaving ? LEAVE : "animate-rise",
    /** On the leaving element's `onTransitionEnd`. Its own, not a child's. */
    done: (event: SyntheticEvent) => {
      if (leaving && event.target === event.currentTarget) setLast(value);
    },
  };
}

export function useLateRise(ready: boolean) {
  const [late] = useState(!ready);
  return late && ready ? "animate-rise" : "";
}
