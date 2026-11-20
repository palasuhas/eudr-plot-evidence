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
 *   - Past 3 seconds, the seconds count inside the button, and a screen reader hears once that
 *     it is taking longer than usual.
 *   - Adapted from Odyss's Waiting.tsx, without its minimum wait, held results and ring.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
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
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { phaseAt } from "@/lib/waiting";

export function useWaiting() {
  const [since, setSince] = useState<number | null>(null);
  const turn = useRef(0);
  const run = useCallback(async <T,>(work: () => Promise<T>): Promise<T> => {
    const mine = ++turn.current;
    setSince(Date.now());
    try {
      return await work();
    } finally {
      if (mine === turn.current) setSince(null);
    }
  }, []);
  const retire = useCallback(() => {
    turn.current++;
    setSince(null);
  }, []);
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

export function Busy({ since, idle, busy }: { since: number | null; idle: ReactNode; busy: string }) {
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
      <span className={`col-start-1 row-start-1 ${working ? "invisible" : ""}`}>{idle}</span>
      <span aria-hidden={!working} className={`col-start-1 row-start-1 text-center ${working ? "" : "invisible"}`}>
        <span data-busy-word>{busy}</span>
        {long && elapsed !== null && (
          <span aria-live="off" className="tabular-nums">
            {" "}
            {Math.floor(elapsed / 1000)}s
          </span>
        )}
      </span>
      <span aria-hidden data-busy-reserve className="invisible col-start-1 row-start-1 tabular-nums">
        {busy} 00s
      </span>
    </span>
  );
}
