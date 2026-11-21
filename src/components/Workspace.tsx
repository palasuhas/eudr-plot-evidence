"use client";
/**
 * PURPOSE
 *
 *   The lookup page. It opens as a start page with little on it: a title, three ways to give a
 *   place and one box to paste or drop it into. A result opens the workspace, where it is read in
 *   a pane beside the map, which stays in view.
 *
 * SUMMARY
 *
 *   - One choice of three ways, always on the page as one switch: Coordinates, File upload and
 *     Draw on map (owner, 2026-11-21). Coordinates covers a single location, a circle and a
 *     plot's corners; a country has its own page, Country overview.
 *   - The start page shows no map. Under Coordinates and File upload the map is there only while
 *     a result is: closing the result, or choosing one of those two ways from another, goes back
 *     to the start page. Draw on map always has the map, since drawing needs it.
 *   - The lookup keeps its own form and result; this file only says which way is chosen, and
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
 *   start
 *     Worked out, not stored: the page is the start page under Coordinates or File upload while
 *     no result is in the pane. `data-start` is then on the page's <main>, and
 *     ./LookupWorkspace.module.css lays the same title, choice and form out as the start page, so
 *     what was typed there is still in its box beside the result.
 *   spot
 *     The last spot looked up, which PlotLookup hands to the map, so the map zooms to a spot and
 *     pins it as it does a plot (review SPOT-1).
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
 *   The layout switch
 *     Sidebar or Wide map, as two icons in the theme switch's own track and squares (owner,
 *     2026-11-20), so the two switches in the corner read as a pair. Radio buttons too; each
 *     says its name to a screen reader and in a small label on hover.
 *
 * → ./PlotLookup.tsx, ../app/lookup/page.tsx, ../app/globals.css
 * → ../../docs/plans/5-interface/interface.md#the-shape
 */
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { CloseIcon, FileCheckIcon, GlyphButton, OutlineIcon, PanelIcon, PanelTopIcon, PinIcon } from "./icons";
import { FILLED, OUTLINE, PANE, SEGMENTED, SEGMENTED_OPTION, TOGGLE_HALF, TOGGLE_OFF, TOGGLE_ON } from "./ui";
import { Tooltip } from "./Tooltip";
import { announcer, Busy } from "./Waiting";
import { morph } from "@/lib/transition";
import { CLOSE_RESULT, LOOK_UP, LOOK_UP_ANOTHER, LOOKING_UP, RESULT, RESULT_SHOWN, START_HELP_COORDINATES, START_HELP_FILE } from "@/lib/wording";
import styles from "./LookupWorkspace.module.css";
import type { Point } from "@/lib/geometry";

export type Way = "coordinates" | "file" | "draw";
export type Owner = "plot" | "spot";

/* Each way: its name, its short name where room is tight, its icon, and the start page's one line
 * of help. Draw has none, since choosing it opens the map. */
const WAYS: [Way, string, string, ReactNode, string][] = [
  ["coordinates", "Coordinates", "Coordinates", <PinIcon key="coordinates" />, START_HELP_COORDINATES],
  ["file", "File upload", "File", <FileCheckIcon key="file" />, START_HELP_FILE],
  ["draw", "Draw on map", "Draw", <OutlineIcon key="draw" />, ""],
];

const VIEWS = [
  ["sidebar", "Sidebar", <PanelIcon key="sidebar" />],
  ["wide", "Wide map", <PanelTopIcon key="wide" />],
] as const;

const Context = createContext<{
  way: Way;
  /* True while the page is the start page, with no map. */
  start: boolean;
  owner: Owner | null;
  turn: number;
  setOwner: (owner: Owner | null) => void;
  ask: () => { claim: (owner: Owner) => void; latest: () => boolean };
  /* The last spot looked up, for the map that PlotLookup draws (review SPOT-1). */
  spot: Point | null;
  setSpot: (spot: Point | null) => void;
}>({ way: "coordinates", start: true, owner: null, turn: 0, setOwner: () => {}, ask: () => ({ claim: () => {}, latest: () => true }), spot: null, setSpot: () => {} });

export const useWorkspace = () => useContext(Context);


export function Workspace({ head, children }: { head: ReactNode; children: ReactNode }) {
  const [way, chooseWay] = useState<Way>("coordinates");
  /* The way shown as chosen, at once, while the layout follows inside the glide (review R3-2). */
  const [picked, pick] = useState<Way>("coordinates");
  const [view, setView] = useState<"sidebar" | "wide">("sidebar");
  const [pane, setPane] = useState<{ owner: Owner | null; turn: number }>({ owner: null, turn: 0 });
  const [spot, setSpot] = useState<Point | null>(null);
  const asked = useRef(0);
  /* Drawing needs the map, so Draw on map always has it. Coordinates and File upload have it
   * only while a result is on screen; without one they are the start page (owner, 2026-11-21). */
  const start = way !== "draw" && pane.owner === null;
  /* Choosing Coordinates or File upload goes back to the start page: the result on screen is put
   * away, and an answer still on its way no longer opens one. */
  /* A change that opens the start page into the workspace, or closes it back, glides
   * (../lib/transition.ts morph); any other change just happens. `heading` is where the page is
   * going, and `chosen` the way last picked, kept apart from what is drawn, since a glide's change
   * lands a frame later and a result's claim may run after later renders. While a glide is on its
   * way, every change goes through one too, so they land in the order made (review R3-3). */
  const heading = useRef(true);
  const chosen = useRef<Way>("coordinates");
  const gliding = useRef(0);
  const shift = (toStart: boolean, change: () => void, after?: () => void) => {
    if (heading.current === toStart && !gliding.current) {
      change();
      after?.();
      return;
    }
    heading.current = toStart;
    gliding.current++;
    morph(change, () => {
      gliding.current--;
      after?.();
    });
  };
  const setWay = (value: Way) => {
    pick(value);
    chosen.current = value;
    /* An answer still on its way loses its claim at the click, not when the glide lands, so it
     * cannot open a result in between (review R4-1). */
    if (value !== "draw") asked.current++;
    shift(value !== "draw", () => {
      chooseWay(value);
      if (value === "draw") return;
      setPane(({ turn }) => ({ owner: null, turn: turn + 1 }));
    });
  };
  const setOwner = (owner: Owner | null) => {
    shift(chosen.current !== "draw" && owner === null, () => setPane(({ turn }) => ({ owner, turn: turn + 1 })), () => {
      if (owner) {
        // Emptied first, so the same words said twice are heard twice.
        const line = announcer();
        line.textContent = "";
        requestAnimationFrame(() => (line.textContent = RESULT_SHOWN));
      } else {
        [...document.querySelectorAll<HTMLElement>("[data-look-up]")].find((button) => button.offsetParent)?.focus();
      }
    });
  };
  const ask = () => {
    const mine = ++asked.current;
    const latest = () => mine === asked.current;
    return { claim: (owner: Owner) => { if (latest()) setOwner(owner); }, latest };
  };

  return (
    <Context value={{ way, start, owner: pane.owner, turn: pane.turn, setOwner, ask, spot, setSpot }}>
      <main id="main" data-lookup-view={view} data-start={start || undefined} className={`workspace ${styles.workspace}`}>
        <div className={`area-head ${styles.head}`}>
          {head}
          <fieldset className={styles.viewPicker}>
            <legend className="sr-only">Desktop lookup layout</legend>
            {/* The theme switch's track and squares. → ./ThemeToggle.tsx */}
            <div className="inline-flex items-center gap-0.5 rounded-control border border-line bg-raised/60">
              {VIEWS.map(([value, label, icon]) => (
                <Tooltip key={value} text={label} className="inline-flex">
                  <label className={`${TOGGLE_HALF} flex cursor-pointer items-center justify-center p-1.5 leading-none has-focus-visible:outline-2 has-focus-visible:outline-accent ${view === value ? TOGGLE_ON : TOGGLE_OFF}`}>
                    <input type="radio" name="lookup-layout" value={value} aria-label={label} checked={view === value}
                      onChange={() => setView(value)} className="sr-only" />
                    {icon}
                  </label>
                </Tooltip>
              ))}
            </div>
          </fieldset>
        </div>
        <fieldset className={`area-ways ${styles.ways}`}>
          <legend className="sr-only">How to give the plot</legend>
          <div className={`${SEGMENTED} ${styles.switcher}`}>
            {WAYS.map(([value, label, shortLabel, icon]) => (
              <label key={value} className={SEGMENTED_OPTION}>
                <input
                  type="radio"
                  aria-label={label}
                  name="way"
                  value={value}
                  checked={picked === value}
                  onChange={() => setWay(value)}
                  className="sr-only"
                />
                {icon}<span className={styles.longWay}>{label}</span><span className={styles.shortWay}>{shortLabel}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {start && <p className={styles.help}>{WAYS.find(([value]) => value === way)![4]}</p>}
        {/* Holds the status line's height, so a refusal appearing moves nothing below it. */}
        <div aria-hidden="true" className={`area-status ${styles.statusSpace}`} />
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
export function useNarrow() {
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
  const aside = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!closing || owner !== id || narrow || !aside.current) return;
    let current = true;
    const animations = aside.current.getAnimations();
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (current) setOwner(null);
    });
    return () => { current = false; };
  }, [closing, id, narrow, owner, setOwner]);
  if (owner !== id || !children) return null;
  if (narrow) return <Sheet key={turn} pane="result" onClose={() => setOwner(null)} name={RESULT} closeName={CLOSE_RESULT} another={LOOK_UP_ANOTHER}>{children}</Sheet>;
  return (
    <aside
      aria-label={RESULT}
      data-result-pane
      ref={aside}
      inert={closing}
      data-closing={closing || undefined}
      className={`area-pane ${PANE} ${styles.resultPane}`}
    >
      <PaneBody onClose={() => setClosedTurn(turn)} closeName={CLOSE_RESULT}>{children}</PaneBody>
    </aside>
  );
}

/** The phone's result: a sheet from the bottom edge, as a modal dialog. `another` names its
 *  second-choice button at the foot, which closes it; saved plots use it too (plan 6, task 10).
 *  `pane` gives it the same marker as the wide pane it stands in for, so a check for the lookup's
 *  pane never finds a saved plot's (review PR12-D7). */
export function Sheet({ pane, onClose, name, closeName, another, children }: { pane: "result" | "saved"; onClose: () => void; name: string; closeName: string; another: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label={name}
      data-result-pane={pane === "result" ? "" : undefined}
      data-saved-pane={pane === "saved" ? "" : undefined}
      data-sheet
      /* React passes a dialog's close up through its parents, so a dialog inside the sheet (a
       * delete's confirmation) would close the sheet too: only the sheet's own close counts (T10R-2). */
      onClose={async (event) => {
        const element = event.currentTarget;
        if (event.target !== element) return;
        await Promise.allSettled(element.getAnimations().map((animation) => animation.finished));
        if (element.isConnected && !element.open) onClose();
      }}
      /* A tap on the backdrop lands on the dialog itself, never on its contents. */
      onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
      className="mx-0 mt-auto mb-0 hidden max-h-5/6 open:flex w-full max-w-none flex-col rounded-t-panel bg-surface [--fill:var(--color-surface)] [--tile:var(--color-raised)] p-0 text-ink shadow-float"
    >
      {/* The mockup's handle: drawn only, since the sheet closes by its buttons, Escape or a tap above. */}
      <div aria-hidden="true" className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-outline" />
      <PaneBody onClose={() => dialog.current?.close()} closeName={closeName}>{children}</PaneBody>
      {/* A second choice, never a second filled button beside the page's own (plan 6, task 9). */}
      <div className="shrink-0 border-t border-line px-6 py-3">
        <button type="button" data-sheet-second onClick={() => dialog.current?.close()} className={OUTLINE}>
          {another}
        </button>
      </div>
    </dialog>
  );
}

/** The close row and the scrolling result, the same in the pane and the sheet. */
export function PaneBody({ onClose, closeName, children }: { onClose: () => void; closeName: string; children: ReactNode }) {
  return (
    <>
      <div className="flex justify-end px-2 pt-2">
        <GlyphButton name={closeName} icon={<CloseIcon />} onClick={onClose} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6">{children}</div>
    </>
  );
}
