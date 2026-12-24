"use client";

/**
 * PURPOSE
 *
 *   The button you pressed tells you it is working if the answer is slow, and how long it has
 *   taken if it is very slow, so a wait never looks like a broken button.
 *
 * SUMMARY
 *
 *   - Runs the work and remembers when it started.
 *   - Swaps the button's words for what it is doing, without the button changing width.
 *   - A small turning ring beside the words, Odyss's ring in a button (owner, 2026-11-21).
 *   - Past 3 seconds, the seconds count inside the button, and a screen reader hears once that
 *     it is taking longer than usual.
 *   - Every button that waits uses it: a lookup, a file check, saving, signing in and out,
 *     asking the AI, deleting.
 *   - Adapted from Odyss's Waiting.tsx, without its minimum wait and held results.
 *   - useReveal: when what a wait was for arrives, such as the satellite pictures or a summary,
 *     the result scrolls it into view (owner, 2026-11-23, plan 12, P12-8); it jumps under reduced
 *     motion. It moves no focus.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Busy's `since`
 *     The moment the wait began, from useWaiting; or, for a component that keeps its own
 *     `busy` flag, that flag, and the moment it turned on is taken as the wait's start.
 *   Busy's `icon`
 *     Goes in here rather than before Busy, so it stays beside its word, not at the edge of the
 *     room kept for the busy words, and gives its place to the ring while the work runs.
 *   useWaiting
 *     Two state changes per wait, start and end. `turn` stops an earlier run's end from clearing
 *     a later run's wait.
 *   Busy
 *     All labels share one grid cell; the hidden ones keep the width, including a reserved
 *     "00s", so the button never grows mid-wait.
 *   announcer
 *     One hidden status line, made before anything is said into it: a live region inserted with
 *     its text is not reliably read out. The workspace says a result's arrival into it too
 *     (./Workspace.tsx), so a wait clears only its own words.
 *
 * → ../lib/waiting.ts, ../../scripts/waiting.test.mjs
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { phaseAt } from "@/lib/waiting";
import { RING } from "./ui";

/** Scrolls `element` into view when `arrived` changes to something new, not when it is already
 *  there as the component mounts, so coming back to the page moves nothing. */
export function useReveal<T extends HTMLElement>(arrived: unknown) {
  const element = useRef<T>(null);
  const last = useRef(arrived);
  useEffect(() => {
    if (arrived && arrived !== last.current) {
      element.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    last.current = arrived;
  }, [arrived]);
  return element;
}

export function useWaiting() {
  const [since, setSince] = useState<number | null>(null);
  const turn = useRef(0);
  /* .finally, not try/finally: the React Compiler cannot yet compile a try block with no catch
   * clause, and it keeps run and retire the same functions between renders (owner, 2026-12-13,
   * plan 13 Q3). The executor turns work that throws at once into a rejection, so the wait ends
   * either way. */
  const run = <T,>(work: () => Promise<T>): Promise<T> => {
    const mine = ++turn.current;
    setSince(Date.now());
    return new Promise<T>((resolve) => resolve(work())).finally(() => {
      if (mine === turn.current) setSince(null);
    });
  };
  const retire = () => {
    turn.current++;
    setSince(null);
  };
  return { since, run, retire };
}

function useElapsed(since: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (since === null) return;
    const tick = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(tick);
  }, [since]);
  return since === null ? null : Math.max(0, now - since);
}

export function announcer() {
  let line = document.getElementById("waits");
  if (!line) {
    line = document.createElement("p");
    line.id = "waits";
    line.setAttribute("role", "status");
    line.className = "sr-only";
    document.body.append(line);
  }
  return line;
}

type BusyProps = { icon?: ReactNode; idle: ReactNode; busy: string };

export function Busy({ since, ...words }: BusyProps & { since: number | null | boolean }) {
  if (since === true) return <Started {...words} />;
  return <BusyAt since={since === false ? null : since} {...words} />;
}

/* A wait told only by a flag: it began when this mounted. */
function Started(words: BusyProps) {
  const [since] = useState(() => Date.now());
  return <BusyAt since={since} {...words} />;
}

function BusyAt({ since, icon, idle, busy }: BusyProps & { since: number | null }) {
  const elapsed = useElapsed(since);
  const phase = phaseAt(elapsed);
  const working = phase === "working" || phase === "long";
  const long = phase === "long";
  useEffect(() => {
    announcer();
  }, []);
  useEffect(() => {
    if (!long) return;
    const line = announcer();
    const said = `${busy.replace(/…$/, "")}, taking longer than usual`;
    line.textContent = said;
    return () => {
      if (line.textContent === said) line.textContent = "";
    };
  }, [long, busy]);
  return (
    <span className="inline-grid">
      <span className={`col-start-1 row-start-1 ${working ? "invisible" : ""}`}>
        {icon ? <span data-icon-words className="inline-flex items-center gap-2">{icon}{idle}</span> : idle}
      </span>
      <span aria-hidden={!working} className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 ${working ? "" : "invisible"}`}>
        <span aria-hidden="true" data-ring className={`${RING} size-3.5`} />
        <span data-busy-word>{busy}</span>
        {long && elapsed !== null && (
          <span aria-live="off" className="tabular-nums">
            {" "}
            {Math.floor(elapsed / 1000)}s
          </span>
        )}
      </span>
      <span aria-hidden data-busy-reserve className="invisible col-start-1 row-start-1 inline-flex gap-1.5 tabular-nums">
        <span className="size-3.5" />
        {busy} 00s
      </span>
    </span>
  );
}
