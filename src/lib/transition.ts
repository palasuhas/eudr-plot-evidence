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
 *     the page slides 24 pixels in: from the right going deeper or down the rail, from the left
 *     going back or up it. Every link inside the app goes through it (../components/MoveLink.tsx).
 *   - popped: the browser's Back and Forward slide too, Back from the left where the browser says
 *     which way through its history it went.
 *   - Opening or closing the sign-in, sign-up or Settings over the page never slides: the page
 *     under the dialog did not move.
 *   - morph: a page changing its own layout, the lookup's start page opening into its workspace
 *     and back, its title and way switch gliding to their places.
 *   - withTransition: the theme's crossfade over the whole screen.
 *   - Nothing moves when reduced motion is asked for, or in a browser without view transitions.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Adapted from Odyss's src/lib/transition.ts (read on GitHub, 2026-11-16 and 2026-11-21),
 *   trimmed to what this app has: no list rows gliding.
 *   data-motion
 *     Set on <html> for the length of one transition, so the stylesheet knows which movement this
 *     is: "forward", "backward" or "theme". → ../app/globals.css
 *   arrived
 *     The new page has rendered; the view transition may take its picture. Reported from
 *     `Arrivals` in the root layout.
 *   ARRIVAL_CAP, data-slow
 *     A page that has not arrived after ARRIVAL_CAP is slow: the slide is skipped rather than
 *     played on the old page, and `data-slow` on <html> shows the waiting ring in the corner
 *     and marks the pane busy until the page arrives (owner, 2026-11-21: every wait is seen).
 *   DIALOGS
 *     The `@modal` slot's addresses. A move that lands on one is cut short, and Back or Forward
 *     into or out of one does not slide.
 *   popped
 *     Runs on `popstate` in the capture phase, before the router's own listener swaps the page.
 *     The Navigation API's history index says whether Back went earlier in the history; a
 *     browser without it slides as forward.
 *
 * → ../components/Rail.tsx, ../components/MoveLink.tsx, ../components/ThemeToggle.tsx
 * → ../../scripts/motion.test.mjs, ../../scripts/motion-browser.mjs
 * → ../../docs/plans/5-interface/odyss-design.md#motion
 */
import { flushSync } from "react-dom";

export type Motion = "forward" | "backward" | "theme" | "morph";

/* The longest a page change waits for the new page before letting the transition finish. */
const ARRIVAL_CAP = 1000;

/* The addresses that open as a dialog over the page (../app/@modal). */
const DIALOGS = new Set(["/sign-in", "/sign-up", "/settings"]);

let pending: { path: string; finish: () => void } | null = null;
let active: ViewTransition | undefined;
/* The path on screen, and the history entry it arrived at where the browser says. */
let shown: string | null = null;
let shownIndex: number | null = null;

const historyIndex = () =>
  (window as { navigation?: { currentEntry?: { index: number } | null } }).navigation?.currentEntry?.index ?? null;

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

/** A change of layout on one page: what is named glides to its new place and the rest crossfades,
 *  as Odyss's Calculate does. The lookup's start page and its workspace (../components/Workspace.tsx).
 *  `after` runs once the change is drawn. */
export function morph(change: () => void, after?: () => void) {
  const run = () => {
    flushSync(change);
    after?.();
  };
  /* A page change on its way keeps its slide and its wait; the change just happens. */
  if (still() || pending) return run();
  begin(run, "morph");
}

/** Crossfade a theme change. */
export function withTransition(change: () => void) {
  if (still()) return change();
  begin(change, "theme");
}

/* Hold the browser's picture of the new page until `path` arrives, or the cap. */
function awaitArrival(motion: Exclude<Motion, "theme">, path: string, navigate?: () => void) {
  begin(() => {
    pending?.finish();
    return new Promise<void>((resolve) => {
      const timer = setTimeout(slow, ARRIVAL_CAP);
      function finish() {
        clearTimeout(timer);
        if (pending?.finish === finish) pending = null;
        resolve();
      }
      /* The new page is not here: sliding now would slide the old page in again. */
      function slow() {
        waiting(path);
        active?.skipTransition();
        finish();
      }
      pending = { path, finish };
      navigate?.();
      /* Back and Forward: the router moves outside this transition, and may already have drawn
       * the page before the browser asked for it, so there is nothing left to wait for. Waiting
       * would hold the screen for the whole cap and then skip the slide (Odyss's guard). */
      if (!navigate && shown === path) finish();
    });
  }, motion);
}

/* The page on its way, while it is slow; null once it is shown. */
let awaited: string | null = null;
function waiting(path: string | null) {
  awaited = path;
  const root = document.documentElement;
  const pane = document.querySelector("[data-pane]");
  if (path === null) {
    delete root.dataset.slow;
    pane?.removeAttribute("aria-busy");
  } else {
    root.dataset.slow = "";
    pane?.setAttribute("aria-busy", "true");
  }
}

/** Change page with a slide. A link to the page already shown, or to a dialog, just navigates. */
export function go(navigate: () => void, motion: Exclude<Motion, "theme">, path: string) {
  const target = new URL(path, window.location.href).pathname;
  if (target === window.location.pathname || DIALOGS.has(target)) {
    /* Whatever was on its way has been dropped by the router: let its wait go (review HM-3). */
    settle();
    return navigate();
  }
  if (still()) {
    settle();
    navigate();
    /* No slide, but a slow page is still seen (review HM-4). */
    stillTimer = setTimeout(() => { if (shown !== target) waiting(target); }, ARRIVAL_CAP);
    return;
  }
  awaitArrival(motion, target, navigate);
}

/* The timer of a move made without a slide, and the end of any wait in progress. */
let stillTimer: ReturnType<typeof setTimeout> | undefined;
function settle() {
  clearTimeout(stillTimer);
  if (pending) {
    /* The page it waited for is not coming: sliding now would slide the page on screen in again. */
    active?.skipTransition();
    pending.finish();
  }
  if (awaited !== null) waiting(null);
}

/** The browser's Back or Forward, already at its new address. */
export function popped() {
  const path = window.location.pathname;
  /* Back to the same page with other search terms: whatever was on its way was dropped. */
  if (path === shown || (shown !== null && DIALOGS.has(shown)) || DIALOGS.has(path)) return settle();
  if (still()) {
    settle();
    stillTimer = setTimeout(() => { if (shown !== path) waiting(path); }, ARRIVAL_CAP);
    return;
  }
  const now = historyIndex();
  awaitArrival(now !== null && shownIndex !== null && now < shownIndex ? "backward" : "forward", path);
}

export function arrived(path: string) {
  shown = path;
  shownIndex = historyIndex();
  clearTimeout(stillTimer);
  if (awaited !== null) waiting(null);
  /* Any page arriving ends the move: the awaited one, or one that took its place, such as a
   * dialog the server turned a page into, which can only be cut short (review HM-3). */
  if (pending) {
    if (pending.path !== path) active?.skipTransition();
    pending.finish();
  }
}
