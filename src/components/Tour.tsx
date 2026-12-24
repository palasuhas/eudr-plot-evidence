"use client";
/**
 * PURPOSE
 *
 *   Someone opening Deforest Lens for the first time does not know where to start. A short tour
 *   points at the few things that matter on the lookup page and says what each is for.
 *
 * SUMMARY
 *
 *   - A small card with a title, a sentence or two, Back, Next and a close button. Next is the
 *     filled main button (owner, 2026-12-24), where Odyss's has only an edge: with the page shaded,
 *     it is the one thing to press.
 *   - The page is shaded while it is open, and only the control it points at stays lit. The light
 *     and the card glide from one stop to the next.
 *   - It is a guide, not a gate: the page under the shade still works.
 *   - It draws on the lookup page only. What it says and when it opens are in ../lib/tour.ts.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Adapted from Odyss's src/components/Tour.tsx (read on GitHub, 2026-12-24).
 *   Mounted in the root layout, not the page
 *     Next keeps a left page mounted and hidden, and what it drew into the body would stay on
 *     screen. Here the address decides, and leaving the lookup ends the tour for this visit.
 *   shade
 *     The dialogs' own scrim over the whole window, with a rounded hole cut round the target. The
 *     hole is always drawn with the same path commands, so the browser can glide it; with no target
 *     it has no size, behind the card, and the light opens out from there. It takes no pointer.
 *   glide
 *     Only a change of stop glides. A scroll or a resize moves the card with the page at once,
 *     since trailing behind would read as loose.
 *   focus
 *     Into the card once per stop, never when it is only re-placed. Closing hands it to the chosen
 *     way, a radio rather than the text box, so a phone does not raise its keyboard.
 *   Escape
 *     Closes only while focus is in the card, so an Escape meant for a menu or a dialog does not
 *     also end the tour. Tab goes round inside the card.
 *
 * → ../lib/tour.ts, ./Rail.tsx, ../app/layout.tsx
 * → ../../scripts/tour-browser.mjs
 */
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { endTour, leaveTour, showStop, standAt, STOPS, subscribe, TOUR_PAGE, tourState, type Stop } from "@/lib/tour";
import { CloseIcon } from "./icons";
import { BARE, FILLED, GLYPH } from "./ui";
import { useExit } from "./useExit";

/** How far the light reaches past what it shows. None round a sidebar link or a
 *  way's button, whose neighbours touch it. */
const HALO = 6;
/** The hole's corner: a panel's, as `--radius-panel` in globals.css. */
const CORNER = 12;
const GLIDE = "duration-(--duration-enter) ease-travel";

/** The window with a rounded hole in it. A hole without size is a point in the middle. */
function shade(room: { width: number; height: number }, lit?: DOMRect, halo = HALO) {
  const x = lit ? lit.left - halo : room.width / 2, y = lit ? lit.top - halo : room.height / 2;
  const w = lit ? lit.width + 2 * halo : 0, h = lit ? lit.height + 2 * halo : 0;
  const r = lit ? CORNER : 0;
  const turn = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx} ${dy}`;
  return `path(evenodd, "M0 0H${room.width}V${room.height}H0Z M${x + r} ${y}h${w - 2 * r}${turn(r, r)}v${h - 2 * r}${turn(-r, r)}h${2 * r - w}${turn(-r, -r)}v${2 * r - h}${turn(r, -r)}Z")`;
}

/** The first of a stop's targets that is on screen. */
function find({ target }: Stop) {
  for (const selector of target) {
    for (const element of document.querySelectorAll<HTMLElement>(selector)) {
      if (element.getClientRects().length) return element;
    }
  }
  return null;
}

/** Shows the way a stop talks about, by its own button. Only on the start page. → ../lib/tour.ts `way` */
function choose(way: Stop["way"]) {
  const option = document.querySelector<HTMLInputElement>(`main[data-start] input[name="way"][value="${way}"]`);
  if (option && !option.checked) option.click();
}

export function Tour() {
  const path = usePathname();
  const state = useSyncExternalStore(subscribe, tourState, () => "done" as const);
  const stop = path === TOUR_PAGE && typeof state === "number" ? state : null;

  /* The address is read, not assumed: in `next dev` React runs this clean-up once on mount too. */
  useEffect(() => {
    if (path !== TOUR_PAGE) return;
    return () => { if (window.location.pathname !== TOUR_PAGE) leaveTour(); };
  }, [path]);

  const show = (next: number) => {
    choose(STOPS[next].way);
    showStop(next);
  };
  const end = (seen: "skipped" | "done") => {
    endTour(seen);
    document.querySelector<HTMLElement>('input[name="way"]:checked')?.focus();
  };

  /* A press on the leaving card does nothing, since `stop` is already null. */
  return (
    <TourCard
      stop={stop}
      onBack={() => stop && show(stop - 1)}
      onNext={() => stop !== null && (stop === STOPS.length - 1 ? end("done") : show(stop + 1))}
      onClose={() => stop !== null && end("skipped")}
    />
  );
}

type Place = { left: number; top: number; shade: string; glide: boolean };

function TourCard({ stop, onBack, onNext, onClose }: { stop: number | null; onBack: () => void; onNext: () => void; onClose: () => void }) {
  const exit = useExit(stop === null ? null : STOPS[stop]);
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<Place | null>(null);
  /* Opened again, it appears in place rather than gliding from where it last stood. */
  const opened = useRef(false);

  useLayoutEffect(() => {
    if (stop === null) {
      opened.current = false;
      return;
    }
    const target = find(STOPS[stop]);
    target?.scrollIntoView({ block: "nearest" });
    const place = (glide: boolean) => {
      if (!card.current) return;
      const room = { width: window.innerWidth, height: window.innerHeight };
      /* offsetWidth, not the drawn box, which is mid-rise when the card first opens. */
      const size = { width: card.current.offsetWidth, height: card.current.offsetHeight };
      const shown = find(STOPS[stop]);
      const lit = shown?.getBoundingClientRect();
      setAt({
        ...standAt(lit ?? null, size, room, STOPS[stop].side),
        shade: shade(room, lit, shown?.matches("a, label") ? 0 : HALO),
        glide,
      });
    };
    place(opened.current);
    opened.current = true;
    const follow = () => place(false);
    window.addEventListener("resize", follow);
    window.addEventListener("scroll", follow, true);
    /* What it points at may change size or go, as when a lookup's result opens. The first call
     * comes on observing, and would cut the glide short. */
    let first = true;
    const watch = new ResizeObserver(() => { if (first) first = false; else follow(); });
    if (target) watch.observe(target);
    return () => {
      window.removeEventListener("resize", follow);
      window.removeEventListener("scroll", follow, true);
      watch.disconnect();
    };
  }, [stop]);

  const placed = at !== null;
  useEffect(() => {
    if (stop !== null && placed) next.current?.focus({ preventScroll: true });
  }, [stop, placed]);

  if (!exit.shown) return null;
  const index = STOPS.indexOf(exit.shown);

  const keys = (event: KeyboardEvent) => {
    if (event.key === "Escape") return onClose();
    if (event.key !== "Tab" || !card.current) return;
    const buttons = [...card.current.querySelectorAll("button")];
    const edge = event.shiftKey ? buttons[0] : buttons[buttons.length - 1];
    if (document.activeElement !== edge) return;
    event.preventDefault();
    (event.shiftKey ? buttons[buttons.length - 1] : buttons[0]).focus();
  };

  return createPortal(
    <>
      {at && (
        <div
          aria-hidden="true"
          data-tour-shade
          style={{ clipPath: at.shade }}
          className={`pointer-events-none fixed inset-0 z-50 bg-scrim starting:opacity-0 ${exit.leaving ? "opacity-0" : ""} ${at.glide ? `transition-[clip-path,opacity] ${GLIDE}` : "transition-opacity"}`}
        />
      )}
      <div
        ref={card}
        role="dialog"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        data-tour
        onKeyDown={keys}
        onTransitionEnd={exit.done}
        style={at ? { left: at.left, top: at.top } : { left: 0, top: 0, visibility: "hidden" }}
        className={`${exit.motion} fixed z-50 w-80 max-w-[calc(100vw-1.5rem)] rounded-panel bg-surface p-4 text-13 text-body shadow-float ${at?.glide && !exit.leaving ? `transition-[left,top] ${GLIDE}` : ""}`}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="tour-title" className="pt-1 text-15 font-semibold text-ink">{exit.shown.title}</h2>
          <button type="button" onClick={onClose} aria-label="Close the tour" className={GLYPH}><CloseIcon /></button>
        </div>
        <p id="tour-body" className="mt-1 text-pretty">{exit.shown.body}</p>
        <div className="mt-4 flex items-center gap-3">
          <p className="mr-auto text-12 text-muted">{index + 1} of {STOPS.length}</p>
          {index > 0 && <button type="button" onClick={onBack} className={BARE}>Back</button>}
          <button ref={next} type="button" onClick={onNext} className={FILLED}>{index === STOPS.length - 1 ? "Done" : "Next"}</button>
        </div>
      </div>
    </>,
    document.body,
  );
}
