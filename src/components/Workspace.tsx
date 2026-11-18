"use client";
/**
 * PURPOSE
 *
 *   The lookup page as one workspace: pick how to give the plot, fill in a slim strip, press the
 *   one "Look up", and read the result in a pane beside the map, which stays in view. Five ways in
 *   share one place and one button instead of five cards with five buttons.
 *
 * SUMMARY
 *
 *   - One choice of five ways: Draw, Circle, File, Spot and Country.
 *   - Each lookup keeps its own form and result; this file only says which way is chosen, and
 *     whose result the pane shows: the latest one, until it is closed.
 *   - The pane opens with a result and its close button gives the map its room back.
 *   - On a phone the result is a sheet rising from the bottom edge over the map, the browser's
 *     own dialog, closed by its button, Escape or a tap outside.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The grid
 *     `.workspace` and the `.area-*` classes in globals.css. Each lookup component wraps itself
 *     in `display: contents`, so its strip, status line, map and pane land in the page's grid
 *     while its state stays in one component.
 *   owner
 *     Which lookup's result is in the pane. A lookup claims it when its answer arrives; a lookup
 *     that is not the owner draws no pane, so two results never show at once.
 *   ask
 *     A lookup asks as it starts and gets back its claim. Only the latest ask may claim the pane,
 *     so a slow answer to an older question never covers a newer one's (review CR5-1).
 *   LookUp
 *     The page's one loud button, the same for every way in (review P5D-4).
 *   closing, turn
 *     The pane rises in with the one entrance, and on close runs it backwards over the exit
 *     length before it is removed; the end of that movement, not a timer, removes it, so
 *     reduced motion still closes it. Every claim on the pane is a new turn, and a close
 *     belongs to the turn it was pressed in, so a result arriving mid-close stays (P5R-3).
 *   arrival and leaving
 *     A result's arrival is said once into the page's one hidden status line, since a live region
 *     drawn with its text is not reliably read (P5R-14). Closing the pane puts keyboard focus back
 *     on the shown "Look up", the button that opened it (P5R-13).
 *   useNarrow
 *     The pane is an aside in the grid from 768 wide and a modal dialog below it, since only a
 *     dialog shuts off the page behind and returns focus; the width is read from the browser's
 *     own media query, so the two agree with the stylesheet's breakpoint.
 *   Ways are radio buttons
 *     So the arrow keys move between them with no code, and the choice is one form value.
 *
 * → ./PlotLookup.tsx, ./PointLookup.tsx, ./CountryLookup.tsx, ../app/page.tsx, ../app/globals.css
 * → ../../docs/plans/5-interface/interface.md#the-shape
 */
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { CloseIcon, GlyphButton } from "./icons";
import { FILLED, OUTLINE, SEGMENTED, SEGMENTED_OPTION } from "./ui";
import { announcer, Busy } from "./Waiting";
import { LOOK_UP, LOOK_UP_ANOTHER, LOOKING_UP, RESULT_SHOWN } from "@/lib/wording";

export type Way = "draw" | "circle" | "file" | "spot" | "country";
export type Owner = "plot" | "spot" | "country";

const WAYS: [Way, string][] = [
  ["draw", "Draw"],
  ["circle", "Circle"],
  ["file", "File"],
  ["spot", "Spot"],
  ["country", "Country"],
];

const Context = createContext<{
  way: Way;
  owner: Owner | null;
  turn: number;
  setOwner: (owner: Owner | null) => void;
  ask: () => (owner: Owner) => void;
}>({ way: "draw", owner: null, turn: 0, setOwner: () => {}, ask: () => () => {} });

export const useWorkspace = () => useContext(Context);


export function Workspace({ head, children }: { head: ReactNode; children: ReactNode }) {
  const [way, setWay] = useState<Way>("draw");
  const [pane, setPane] = useState<{ owner: Owner | null; turn: number }>({ owner: null, turn: 0 });
  const setOwner = (owner: Owner | null) => {
    setPane(({ turn }) => ({ owner, turn: turn + 1 }));
    if (owner) {
      // Emptied first, so the same words said twice are heard twice.
      const line = announcer();
      line.textContent = "";
      requestAnimationFrame(() => (line.textContent = RESULT_SHOWN));
    } else {
      [...document.querySelectorAll<HTMLElement>("[data-look-up]")].find((button) => button.offsetParent)?.focus();
    }
  };
  const asked = useRef(0);
  const ask = () => {
    const mine = ++asked.current;
    return (owner: Owner) => {
      if (mine === asked.current) setOwner(owner);
    };
  };

  return (
    <Context value={{ way, owner: pane.owner, turn: pane.turn, setOwner, ask }}>
      <main id="main" className="workspace">
        <div className="area-head px-6 pt-5 pb-3">{head}</div>
        <fieldset className="area-ways px-6 pb-2">
          <legend className="sr-only">How to give the plot</legend>
          <div className={SEGMENTED}>
            {WAYS.map(([value, label]) => (
              <label key={value} className={SEGMENTED_OPTION}>
                <input
                  type="radio"
                  name="way"
                  value={value}
                  checked={way === value}
                  onChange={() => setWay(value)}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {/* Holds the status line's height, so a refusal appearing moves nothing below it. */}
        <div aria-hidden="true" className="area-status h-6" />
        {children}
      </main>
    </Context>
  );
}

/** The one "Look up": a submit button in a form, or a plain one given `onClick`. */
export function LookUp({ since, disabled = false, onClick }: { since: number | null; disabled?: boolean; onClick?: () => void }) {
  return (
    <button type={onClick ? "button" : "submit"} onClick={onClick} disabled={since !== null || disabled} data-look-up className={FILLED}>
      <Busy since={since} idle={LOOK_UP} busy={LOOKING_UP} />
    </button>
  );
}

const NARROW = "(width < 768px)";
function useNarrow() {
  return useSyncExternalStore(
    (changed) => {
      const query = matchMedia(NARROW);
      query.addEventListener("change", changed);
      return () => query.removeEventListener("change", changed);
    },
    () => matchMedia(NARROW).matches,
    () => false,
  );
}

/** The result pane, drawn by the lookup whose result it shows. */
export function ResultPane({ id, children }: { id: Owner; children: ReactNode }) {
  const { owner, turn, setOwner } = useWorkspace();
  const narrow = useNarrow();
  const [closedTurn, setClosedTurn] = useState(-1);
  const closing = closedTurn === turn;
  if (owner !== id || !children) return null;
  if (narrow) return <Sheet onClose={() => setOwner(null)}>{children}</Sheet>;
  return (
    <aside
      aria-label="Result"
      data-result-pane
      onAnimationEnd={(event) => {
        if (closing && event.target === event.currentTarget) {
          setOwner(null);
        }
      }}
      className={`area-pane flex min-h-0 flex-col border-line bg-raised [--fill:var(--color-raised)] [--tile:var(--color-overlay)] md:mr-6 md:mb-6 md:w-100 md:rounded-panel md:border ${closing ? "animate-sink" : "animate-rise"}`}
    >
      <PaneBody onClose={() => setClosedTurn(turn)}>{children}</PaneBody>
    </aside>
  );
}

/** The phone's result: a sheet from the bottom edge, as a modal dialog. */
function Sheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label="Result"
      data-result-pane
      data-sheet
      onClose={onClose}
      /* A tap on the backdrop lands on the dialog itself, never on its contents. */
      onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
      className="mx-0 mt-auto mb-0 hidden max-h-5/6 open:flex w-full max-w-none flex-col rounded-t-panel bg-raised [--fill:var(--color-raised)] [--tile:var(--color-overlay)] p-0 text-ink shadow-float backdrop:bg-ink/40"
    >
      {/* The mockup's handle: drawn only, since the sheet closes by its buttons, Escape or a tap above. */}
      <div aria-hidden="true" className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-outline" />
      <PaneBody onClose={() => dialog.current?.close()}>{children}</PaneBody>
      {/* A second choice, never a second filled button beside the page's own (plan 6, task 9). */}
      <div className="shrink-0 border-t border-line px-6 py-3">
        <button type="button" data-look-up-another onClick={() => dialog.current?.close()} className={OUTLINE}>
          {LOOK_UP_ANOTHER}
        </button>
      </div>
    </dialog>
  );
}

/** The close row and the scrolling result, the same in the pane and the sheet. */
function PaneBody({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <>
      <div className="flex justify-end px-2 pt-2">
        <GlyphButton name="Close the result" icon={<CloseIcon />} onClick={onClose} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6">{children}</div>
    </>
  );
}
