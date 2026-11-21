"use client";

/**
 * PURPOSE
 *
 *   While a page, or a part of one, waits for the server, it says so in one look everywhere: a
 *   small turning ring and one line saying what is being read, where the content will appear. A
 *   visitor who is told something is loading waits; one looking at a blank space reloads. If the
 *   wait never ends, it says to reload rather than turning forever.
 *
 * SUMMARY
 *
 *   - One component for every wait that fills a space: saved plots, the account, the country
 *     list, Settings. A button that works shows its own wait (./Waiting.tsx).
 *   - It sits at the frame's left edge, where the content will start, as every title does.
 *   - Nothing for the first 0.4 seconds, so a quick answer never flashes a loading line, then
 *     the ring and the line rise in.
 *   - After 20 seconds the ring goes and one line says the page did not finish loading.
 *   - Adapted from Odyss's Loading.tsx and RING (owner, 2026-11-21).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   role="status"
 *     A screen reader hears the wait arrive and leave without being interrupted. The ring is
 *     `aria-hidden`: it is the sentence drawn, not a second fact.
 *   The quiet start
 *     A CSS delay on its entrance (`[data-loading-line]` in ../app/globals.css), the same 0.4
 *     seconds as a busy button's (../lib/waiting.ts), not a timer: on a full load React leaves a
 *     fallback whose content is still on its way unhydrated, so a timer would never start and the
 *     block would stay empty (review HM-2). The block keeps its height throughout.
 *   The stall
 *     A timer, so it shows only where the fallback was drawn by the browser: a move inside the
 *     app. A full load that stalls keeps the turning ring.
 *
 * → ./ui.ts RING, ../app/globals.css `turn`, ../lib/wording.ts LOAD_STALLED
 * → ../../docs/decisions/screens.md#one-loading-look-a-ring-and-a-line
 */
import { useEffect, useState } from "react";
import { LOAD_STALLED } from "@/lib/wording";
import { RING } from "./ui";

const STALL_MS = 20_000;

export function Loading({ children }: { children: string }) {
  const [stalled, setStalled] = useState(false);
  useEffect(() => {
    const stall = setTimeout(() => setStalled(true), STALL_MS);
    return () => clearTimeout(stall);
  }, []);
  return (
    <div role="status" aria-live="polite" data-loading className="flex min-h-16 items-center gap-2.5 py-4 text-13 text-muted">
      <span data-loading-line className="inline-flex animate-rise items-center gap-2.5">
        {!stalled && <span aria-hidden="true" className={`${RING} size-4`} />}
        <span className={stalled ? "text-body" : ""}>{stalled ? LOAD_STALLED : children}</span>
      </span>
    </div>
  );
}
