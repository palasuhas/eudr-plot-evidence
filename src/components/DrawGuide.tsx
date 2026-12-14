"use client";
/**
 * PURPOSE
 *
 *   A quiet guide for a person drawing a plot for the first time. When they stop, unsure, a
 *   see-through cursor plays the next step on the map itself, then fades and leaves one line
 *   saying it in words. Nothing shows while they are getting on with it.
 *
 * SUMMARY
 *
 *   - It waits: 6 seconds without a click before the first corner, 8 between corners (owner,
 *     P10D-10). Moving or zooming the map starts the wait again.
 *   - It plays the step in hand: a click for the first corner; a dashed line growing from the last
 *     corner for the next; a click on the tick beside the last corner once three are placed, which
 *     finishes the outline (owner, 2026-11-22); for a circle, a click at the centre and a ring
 *     growing out. The cursor is large and the map dims round it while it plays, until the pointer
 *     moves: the dimming is for an idle person only (owner, 2026-11-22).
 *   - Each play ends within 5 seconds (WCAG 2.2.2), shows at most twice for a step, and stops at
 *     once at any press, key or wheel. It never takes a click.
 *   - Once a shape is finished with a tool, the guide stops for that tool for the rest of the visit.
 *   - Under reduced motion it is a still picture with the line of words.
 *   - There is none under the hand or the pointer, or with no shape being started.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Placed with the map's own projection from the points PlotMap hands it, in the map's container,
 *   `aria-hidden` and `pointer-events: none`. The words also go once to the page's one hidden status
 *   line (./Waiting.tsx announcer), so a screen reader hears them. `finished` is module state: a
 *   visit is this page load.
 *
 * → ./PlotMap.tsx, ../../docs/plans/10-lookup-layout/lookup-layout.md#the-shape
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Map as MapLibre } from "maplibre-gl";
import { announcer } from "./Waiting";
import styles from "./DrawGuide.module.css";

type At = [number, number];
/** The step in hand, with the map points it is played at. */
export type GuideStep =
  | { kind: "first" }
  | { kind: "next"; from: At }
  /* `at` in pixels within the map's box: where the tick is, which the map knows. */
  | { kind: "close"; at: At }
  | { kind: "centre" }
  | { kind: "edge"; centre: At };

/* The waits (owner, P10D-10): longer once a shape is under way. */
const FIRST_WAIT = 6000;
const LATER_WAIT = 8000;

/* The guide's strokes: the person's own plot colour at 60%, dashed, so they read as a hint. */
const DASHED = "stroke-current stroke-3 opacity-60 [stroke-dasharray:6_5]";
/* A circle drawn from its own centre: the click ring and the circle tool's ring. */
const SHAPE = "fill-none stroke-current origin-center [transform-box:fill-box]";
/** A step is played at most this many times. */
const PLAYS = 2;

const WORDS: Record<GuideStep["kind"], (tap: boolean) => string> = {
  first: (tap) => `${tap ? "Tap" : "Click"} the map to place the first corner.`,
  next: (tap) => `${tap ? "Tap" : "Click"} to place the next corner.`,
  close: (tap) => `${tap ? "Tap" : "Click"} the tick to finish, or the cross to discard.`,
  centre: (tap) => `${tap ? "Tap" : "Click"} the centre of the circle, then its edge.`,
  edge: (tap) => `${tap ? "Tap" : "Click"} where the circle's edge should be.`,
};

/* The tools a shape has been finished with, this visit: the guide has nothing more to show for them. */
const finished = new Set<string>();
export function markFinished(tool: string) {
  finished.add(tool);
}

/**
 * `tool` is the drawing tool chosen, or null under the hand or the pointer. `stepKey` changes with
 * each step (a corner placed, a circle started), restarting the wait. `where` reads the step and
 * its points when a play starts, so it plays where the shape is then.
 */
export function DrawGuide({ map, tool, stepKey, where }: { map: MapLibre; tool: string | null; stepKey: string; where: () => GuideStep | null }) {
  /* The play on screen, for the step it was played for: a new step or tool hides it. */
  const [play, setPlay] = useState<{ key: string; step: GuideStep; n: number } | null>(null);
  /* The map dims only while the person is idle: a move of the pointer lifts it, while the cursor
   * and the words finish their play (owner, 2026-11-22). */
  const [still, setStill] = useState(true);
  const key = `${tool}:${stepKey}`;
  const plays = useRef(new Map<string, number>());
  /* The steps already said to a screen reader. */
  const said = useRef(new Set<string>());
  const read = useRef(where);
  useEffect(() => { read.current = where; });

  useEffect(() => {
    if (!tool || finished.has(tool)) return;
    let timer: number | undefined;
    const arm = () => {
      clearTimeout(timer);
      if ((plays.current.get(key) ?? 0) >= PLAYS || finished.has(tool)) return;
      const first = read.current();
      timer = window.setTimeout(start, first && (first.kind === "first" || first.kind === "centre") ? FIRST_WAIT : LATER_WAIT);
    };
    const start = () => {
      const step = read.current();
      if (!step) return;
      const count = (plays.current.get(key) ?? 0) + 1;
      plays.current.set(key, count);
      setStill(true);
      setPlay({ key, step, n: Date.now() });
      // Said once a step, emptied first, so the same words said twice are heard twice; only while
      // the map has the focus, as a screen reader elsewhere on the page has no map to click
      // (review DR-8).
      if (!said.current.has(key) && map.getContainer().contains(document.activeElement)) {
        said.current.add(key);
        const line = announcer();
        line.textContent = "";
        requestAnimationFrame(() => (line.textContent = WORDS[step.kind](matchMedia("(pointer: coarse)").matches)));
      }
    };
    /* Any press, key or wheel ends a play at once; it and moving the map start the wait again. */
    const stop = () => {
      setPlay(null);
      arm();
    };
    const box = map.getContainer();
    const moving = () => setStill(false);
    box.addEventListener("pointermove", moving);
    for (const type of ["pointerdown", "keydown", "wheel"]) box.addEventListener(type, stop, { capture: true });
    const moved = map.on("move", stop);
    arm();
    return () => {
      clearTimeout(timer);
      /* A play belongs to this run: leaving the tool and coming back starts a fresh wait (review DR-5). */
      setPlay(null);
      box.removeEventListener("pointermove", moving);
      for (const type of ["pointerdown", "keydown", "wheel"]) box.removeEventListener(type, stop, { capture: true });
      moved.unsubscribe();
    };
  }, [map, tool, key]);

  if (!play || play.key !== key || !tool || finished.has(tool)) return null;
  const { step } = play;
  const tap = matchMedia("(pointer: coarse)").matches;
  const box = map.getContainer();
  const middle: At = [box.clientWidth / 2, box.clientHeight / 2];
  const project = (at: At): At => { const p = map.project(at); return [p.x, p.y]; };
  /* Where the cursor ends, and what it draws on the way. */
  const anchor = step.kind === "next" ? project(step.from) : step.kind === "close" ? step.at : step.kind === "edge" ? project(step.centre) : middle;
  const target: At = step.kind === "next" ? [anchor[0] + 90, anchor[1] + 40] : step.kind === "edge" ? [anchor[0] + 70, anchor[1]] : anchor;
  return (
    <div key={play.n} aria-hidden="true" data-draw-guide={step.kind} className={`${styles.guide} pointer-events-none absolute inset-0 z-2 text-accent`}
      style={{ "--x": `${target[0]}px`, "--y": `${target[1]}px` } as CSSProperties}>
      {/* The map dims round the step, so the eye goes where the cursor does, until the pointer
        * moves (owner, 2026-11-22). */}
      {still && <div data-guide-shade className={`${styles.shade} absolute inset-0`} />}
      <svg className={`${styles.drawing} absolute inset-0 overflow-visible`} width="100%" height="100%">
        {step.kind === "next" && <line className={`${styles.line} ${DASHED}`} x1={anchor[0]} y1={anchor[1]} x2={target[0]} y2={target[1]} />}
        {(step.kind === "centre" || step.kind === "edge") && <circle className={`${styles.ring} ${DASHED} ${SHAPE}`} cx={anchor[0]} cy={anchor[1]} r="70" />}
        {(step.kind === "first" || step.kind === "centre" || step.kind === "close") && <circle className={`${styles.press} ${SHAPE} stroke-3`} cx={anchor[0]} cy={anchor[1]} r="20" />}
      </svg>
      {/* The cursor's tip, at 4 by 2.5 of its 24-unit drawing, sits on the point it is placed at.
        * Over the map, it takes the float shadow, in its version for a shape. */}
      <svg className={`${styles.cursor} absolute -translate-x-[7px] -translate-y-[4px] overflow-visible fill-surface/75 stroke-current stroke-[1.4] filter-(--shadow-float-shape)`} style={{ left: target[0], top: target[1] }} width="40" height="40" viewBox="0 0 24 24">
        <path d="M4 2.5 19.5 13l-7 1.2-3.7 6.6Z" />
      </svg>
      <p className={`${styles.words} absolute bottom-18 left-1/2 max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-tip bg-overlay px-3 py-1 text-center text-15 font-medium text-body shadow-float`}>{WORDS[step.kind](tap)}</p>
    </div>
  );
}
