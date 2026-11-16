/**
 * PURPOSE
 *
 *   The one place the app starts a whole-screen movement: a page change sliding the new page in
 *   from the side the person went, and the theme crossfading. Kept in one file so two kinds of
 *   movement can never start over each other, and a test can hold every page change to it.
 *
 * SUMMARY
 *
 *   - go: a page change through the browser's own view transition, the rail holding still while
 *     the page slides 24 pixels in from the right when moving down the rail and from the left when
 *     moving up it.
 *   - withTransition: the theme's crossfade over the whole screen.
 *   - Nothing moves when reduced motion is asked for, or in a browser without view transitions.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Adapted from Odyss's src/lib/transition.ts (read on GitHub, 2026-11-16), trimmed to what this
 *   app has: no list rows gliding, and no slide for the browser's back and forward buttons, which
 *   change page with no movement.
 *   data-motion
 *     Set on <html> for the length of one transition, so the stylesheet knows which movement this
 *     is: "forward", "backward" or "theme". → ../app/globals.css
 *   arrived
 *     The new page has rendered; the view transition may take its picture. A transition that
 *     never hears of an arrival ends anyway after ARRIVAL_CAP, so a slow page is never held.
 *
 * → ../components/Rail.tsx, ../components/ThemeToggle.tsx, ../../scripts/motion.test.mjs
 * → ../../docs/plans/5-interface/odyss-design.md#motion
 */
export type Motion = "forward" | "backward" | "theme";

/* The longest a page change waits for the new page before letting the transition finish. */
const ARRIVAL_CAP = 1000;

let arrive: (() => void) | null = null;

const still = () =>
  !("startViewTransition" in document) || matchMedia("(prefers-reduced-motion: reduce)").matches;

function begin(update: () => void | Promise<void>, motion: Motion) {
  const root = document.documentElement;
  root.dataset.motion = motion;
  const transition = document.startViewTransition(update);
  void transition.finished.finally(() => {
    if (root.dataset.motion === motion) delete root.dataset.motion;
  });
}

/** A change to the whole screen, such as the theme, crossfaded. */
export function withTransition(change: () => void) {
  if (still()) return change();
  begin(change, "theme");
}

/** A page change: `navigate` is the router's push, held until the new page has arrived. */
export function go(navigate: () => void, motion: Exclude<Motion, "theme">) {
  if (still()) return navigate();
  begin(
    () =>
      new Promise<void>((resolve) => {
        arrive = resolve;
        navigate();
        setTimeout(resolve, ARRIVAL_CAP);
      }),
    motion,
  );
}

/** Called once the new page has rendered. */
export function arrived() {
  arrive?.();
  arrive = null;
}
