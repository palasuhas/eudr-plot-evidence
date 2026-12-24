/**
 * PURPOSE
 *
 *   What the intro tour says, in what order, where its card stands, and whether this browser has
 *   seen it. Kept apart from the drawing so a check can run it without a browser.
 *
 * SUMMARY
 *
 *   - STOPS: the eight stops, each a title, a sentence or two and the control it points at.
 *   - It opens by itself once, on the first visit to the lookup, and never again once closed or
 *     finished (owner, 2026-12-24, after Odyss). "Take a tour" in the sidebar reopens it.
 *   - One browser key, `eudr:toured`, holds "skipped" or "done", and nothing about the person.
 *   - standAt: the card goes under what it points at, over it when there is no room, or beside it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Adapted from Odyss's src/components/Tour.tsx (read on GitHub, 2026-12-24).
 *   state
 *     The stop on show, or how the tour ended. Read from storage once per page load, so a press
 *     and a later mount agree. The server answers "done", so no page is sent with a tour in it.
 *   a read that throws
 *     A browser may refuse storage. Read as "done": a tour that cannot remember being closed would
 *     open on every visit.
 *   leaveTour
 *     Going to another page mid-tour counts as skipped for this visit, in memory only, so the next
 *     visit offers it again.
 *   target
 *     Selectors, the first one on screen wins: the sidebar's link on a wide window, and the menu
 *     button on a phone, where the sidebar is shut. No target, or none on screen, puts the card in
 *     the middle.
 *   way
 *     The way of giving a plot the stop needs shown. The tour presses it on the start page only:
 *     beside a result, choosing another way would put that result away, so there the stop points at
 *     the way's own button instead (review PR85-R1).
 *
 * → ../components/Tour.tsx, ../components/Rail.tsx
 * → ../../scripts/tour.test.mjs, ../../scripts/tour-browser.mjs
 * → ../../docs/decisions/screens.md#the-intro-tour-opens-once
 */
import { CHOOSE_FILE, LOOK_UP, TRY_SAMPLE } from "./wording";

export const TOURED = "eudr:toured";
export const TOUR_PAGE = "/lookup";
export const TAKE_TOUR = "Take a tour";

export type Seen = "skipped" | "done";
export type Stop = { target: string[]; title: string; body: string; way?: "coordinates" | "file"; side?: "right" };

const wayButton = (way: "coordinates" | "file" | "draw") => `label:has(> input[name="way"][value="${way}"])`;
/* The box on the start page; beside a result or a drawing map, the button that opens that way. */
const box = (way: "coordinates" | "file") => ["main[data-start] form[data-intake]", wayButton(way)];
const page = (href: string) => [`[data-rail] a[href="${href}"]`, '.app-mobile-nav [popovertarget="drawer"]'];

export const STOPS: Stop[] = [
  {
    target: [],
    way: "coordinates",
    title: "Welcome to Deforest Lens",
    body: "See what public forest maps show on a farm plot since the end of 2020, with every source named. Here is where to start.",
  },
  {
    target: box("coordinates"),
    way: "coordinates",
    title: "Paste coordinates",
    body: "One pair looks up a single location. Three or more are read as the corners of a plot.",
  },
  {
    target: box("file"),
    way: "file",
    title: "Or use a plot file",
    body: `"${CHOOSE_FILE}" opens one from your computer. No file yet? "${TRY_SAMPLE}" puts one in for you.`,
  },
  {
    target: [wayButton("draw")],
    way: "coordinates",
    title: "Or draw it",
    body: '"Draw on map" opens a map, where you mark the boundary of the plot yourself.',
  },
  {
    target: ["[data-look-up]"],
    way: "coordinates",
    title: `Then press ${LOOK_UP}`,
    body: "The result opens beside the map: forest cover in 2020, tree-cover loss since, and an evidence sheet to print. Nothing is saved unless you save it.",
  },
  {
    target: page("/check"),
    side: "right",
    title: "Check a plot file",
    body: "See which of the EU's file rules a plot file breaks, before you send it.",
  },
  {
    target: page("/countries"),
    side: "right",
    title: "Country overview",
    body: "Forest background for a whole country, when you do not have a plot yet.",
  },
  {
    target: page("/method"),
    side: "right",
    title: "Where the numbers come from",
    body: `"Sources and method" names every map and what it can and cannot show. "${TAKE_TOUR}", in the menu, opens this again.`,
  },
];

let state: number | Seen | undefined;
const listeners = new Set<() => void>();

export function subscribe(changed: () => void) {
  listeners.add(changed);
  return () => { listeners.delete(changed); };
}

function set(next: number | Seen) {
  state = next;
  listeners.forEach((listener) => listener());
}

function read(): number | Seen {
  try {
    const kept = localStorage.getItem(TOURED);
    return kept === "skipped" || kept === "done" ? kept : 0;
  } catch {
    return "done";
  }
}

/** The stop on show, or how the tour ended. */
export const tourState = () => (state ??= read());

/** "Take a tour", and Back and Next. */
export const showStop = (stop: number) => set(stop);

/** Closed or finished: remembered, so it does not open by itself again. */
export function endTour(seen: Seen) {
  try {
    localStorage.setItem(TOURED, seen);
  } catch {
    /* Not remembered. It stays shut for this visit. */
  }
  set(seen);
}

/** Gone to another page mid-tour: shut for this visit, not remembered. */
export function leaveTour() {
  if (typeof state === "number") set("skipped");
}

type Box = { left: number; top: number; width: number; height: number };
type Size = { width: number; height: number };

/** The card's space from what it points at, and from the window's edge. */
export const GAP = 16;
export const EDGE = 12;

/** Where the card's top-left corner goes. Always wholly inside the window, if it fits at all. */
export function standAt(target: Box | null, card: Size, room: Size, side?: "right") {
  const inside = (value: number, length: number, limit: number) => Math.max(EDGE, Math.min(value, limit - length - EDGE));
  if (!target) return { left: (room.width - card.width) / 2, top: (room.height - card.height) / 2 };
  const beside = target.left + target.width + GAP;
  if (side === "right" && beside + card.width + EDGE <= room.width) {
    return { left: inside(beside, card.width, room.width), top: inside(target.top, card.height, room.height) };
  }
  const under = target.top + target.height + GAP;
  const over = target.top - GAP - card.height;
  const fitsUnder = under + card.height + EDGE <= room.height;
  return {
    left: inside(target.left + (target.width - card.width) / 2, card.width, room.width),
    top: inside(fitsUnder || over < EDGE ? under : over, card.height, room.height),
  };
}
