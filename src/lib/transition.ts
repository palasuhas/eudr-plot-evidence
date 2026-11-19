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

let pending: { path: string; finish: () => void } | null = null;
let active: ViewTransition | undefined;

const still = () =>
  typeof document.startViewTransition !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches;

function begin(update: () => void | Promise<void>, motion: Motion) {
  active?.skipTransition();
  pending?.finish();
  const root = document.documentElement;
  root.dataset.motion = motion;
  const transition = document.startViewTransition(update);
  active = transition;
  function finish() {
    if (active !== transition) return;
    active = undefined;
    delete root.dataset.motion;
  }
  void transition.finished.then(finish, finish);
}

/** Crossfade a theme change. */
export function withTransition(change: () => void) {
  if (still()) return change();
  begin(change, "theme");
}

/** Finish the snapshot when the requested route commits, or release it on timeout. */
export function go(navigate: () => void, motion: Exclude<Motion, "theme">, path: string) {
  if (still()) return navigate();
  begin(() => {
    pending?.finish();
    return new Promise<void>((resolve) => {
      const timer = setTimeout(finish, ARRIVAL_CAP);
      function finish() {
        clearTimeout(timer);
        if (pending?.finish === finish) pending = null;
        resolve();
      }
      pending = { path, finish };
      navigate();
    });
  }, motion);
}

export function arrived(path: string) {
  if (pending?.path === path) pending.finish();
}
