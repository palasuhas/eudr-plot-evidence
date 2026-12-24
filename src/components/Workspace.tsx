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
 *   - The pane opens with a result and its close button gives the map its room back. Beside it,
 *     Expand widens a plot's result to half the page and folds the sidebar; Shrink, closing the
 *     result or leaving the page gives the sidebar back as it was (plan 10, P10D-5, P10D-13).
 *     Pressing Satellite pictures widens it further, to about two thirds, and the map shrinks
 *     beside it (owner, 2026-11-22). Not on a phone. On a tablet any result folds
 *     the sidebar, where the map beside it would be too narrow (owner, 2026-11-23).
 *   - Minimise, beside Expand, folds the result's card to its row of buttons, so an opened chat
 *     under it takes the column; Restore opens it again, and a new result arrives open (owner,
 *     2026-11-23). Not on a phone, whose sheet is the result.
 *   - Every window names itself at the left of its button row, on the buttons' line: "Plot
 *     evidence", or "Result" for a spot, "Saved plot", on a phone's sheet too (owner, 2026-11-23,
 *     plan 12, P12-12; minimised, the result showed it there already).
 *   - On a desktop there is one arrangement: the map in the middle and the result in a pane on its
 *     right (owner, plan 10, P10D-3, which dropped the Wide map layout and its switch).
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
 *
 * → ./PlotLookup.tsx, ../app/lookup/page.tsx, ../app/globals.css
 * → ../../docs/plans/5-interface/interface.md#the-shape
 */
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { CloseIcon, GlyphButton, OutlineIcon, PinIcon, SearchIcon, UploadIcon } from "./icons";
import { foldForRoom, giveRoomBack } from "@/lib/sidebar-fold";
import { FILLED, OUTLINE, PANE, SEGMENTED, SEGMENTED_OPTION } from "./ui";
import { announcer, Busy } from "./Waiting";
import { morph } from "@/lib/transition";
import { CLOSE_RESULT, STRIP_HEADING, LOOK_UP, LOOK_UP_ANOTHER, LOOKING_UP, RESULT, RESULT_SHOWN, START_HELP_COORDINATES, START_HELP_FILE, TAB_TO_TRY } from "@/lib/wording";
import { panelOf, tabId, type Tab } from "./ResultTabs";
import styles from "./LookupWorkspace.module.css";
import type { Point } from "@/lib/geometry";

export type Way = "coordinates" | "file" | "draw";
export type Owner = "plot" | "spot";
/* Each way: its name, its short name where room is tight, its icon, and the start page's one line
 * of help. Draw has none, since choosing it opens the map. */
const WAYS: [Way, string, string, ReactNode, string][] = [
  ["coordinates", "Coordinates", "Coordinates", <PinIcon key="coordinates" />, START_HELP_COORDINATES],
  ["file", "File upload", "File", <UploadIcon key="file" />, START_HELP_FILE],
  ["draw", "Draw on map", "Draw", <OutlineIcon key="draw" />, ""],
];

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
  /* The form put away beside a result on a desktop, and whether "Change plot" has it open again
   * (owner, 2026-12-24). */
  putAway: boolean;
  changing: boolean;
  setChanging: (changing: boolean) => void;
}>({ way: "coordinates", start: true, owner: null, turn: 0, setOwner: () => {}, ask: () => ({ claim: () => {}, latest: () => true }), spot: null, setSpot: () => {}, putAway: false, changing: false, setChanging: () => {} });

export const useWorkspace = () => useContext(Context);


export function Workspace({ head, children }: { head: ReactNode; children: ReactNode }) {
  const [way, chooseWay] = useState<Way>("coordinates");
  /* The way shown as chosen, at once, while the layout follows inside the glide (review R3-2). */
  const [picked, pick] = useState<Way>("coordinates");
  const [pane, setPane] = useState<{ owner: Owner | null; turn: number }>({ owner: null, turn: 0 });
  const [spot, setSpot] = useState<Point | null>(null);
  const [changing, setChanging] = useState(false);
  /* A phone's result is a sheet over the page, so there the form stays where it was. */
  const narrow = useNarrow();
  const putAway = pane.owner !== null && !changing && !narrow;
  /* The sidebar folds on a tablet beside any result, where the map would be too narrow (owner,
   * 2026-11-23), and is given back as the person had it. Leaving the page gives it back too, since
   * Next keeps the page hidden with its state. */
  const tablet = useMedia(TABLET);
  const fold = tablet && pane.owner !== null;
  useEffect(() => {
    if (fold) foldForRoom();
    else giveRoomBack();
  }, [fold]);
  useEffect(() => () => giveRoomBack(), []);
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
    shift(chosen.current !== "draw" && owner === null, () => {
      setChanging(false);
      setPane(({ turn }) => ({ owner, turn: turn + 1 }));
    }, () => {
      if (owner) {
        // Emptied first, so the same words said twice are heard twice.
        const line = announcer();
        line.textContent = "";
        requestAnimationFrame(() => {
          line.textContent = RESULT_SHOWN;
          /* The pressed Look up went away with the form, so the keyboard moves to the result's
           * title rather than being lost. A phone's sheet takes it by itself. */
          const at = document.activeElement as HTMLElement | null;
          if (!at || at === document.body || !at.offsetParent) document.querySelector<HTMLElement>("[data-result-head] h1")?.focus();
        });
      } else {
        /* Look up, or with nothing left to look up, the box to type in or the chosen way. A frame
         * later, once the form is back: with no glide this runs before the page is drawn again. */
        requestAnimationFrame(() => {
          ["[data-look-up]:enabled", "form[data-intake] textarea", "input[name=way]:checked"]
            .flatMap((control) => [...document.querySelectorAll<HTMLElement>(control)])
            .find((control) => control.offsetParent)?.focus();
        });
      }
    });
  };
  const ask = () => {
    const mine = ++asked.current;
    const latest = () => mine === asked.current;
    return { claim: (owner: Owner) => { if (latest()) setOwner(owner); }, latest };
  };

  return (
    <Context value={{ way, start, owner: pane.owner, turn: pane.turn, setOwner, ask, spot, setSpot, putAway, changing, setChanging }}>
      <main id="main" data-start={start || undefined} className={`workspace ${styles.workspace}`}>
        <div className={`area-head ${styles.head}`}>{head}</div>
        <fieldset hidden={putAway} className={`area-ways ${styles.ways}`}>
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
        {/* Wider than the way switch and narrower than the card under it, so it reads as the card's
          * caption rather than a line across the page; balanced over its lines (owner, 2026-11-23,
          * plan 12, P12-1). */}
        {start && <p id="lookup-input-help" className="[grid-area:help] max-w-[calc(32rem+2*var(--inset))] justify-self-center px-6 pt-4 pb-3 text-center text-13 leading-[1.5] text-balance text-body max-md:px-3">{WAYS.find(([value]) => value === way)![4]} <span className="whitespace-normal pointer-coarse:hidden">{TAB_TO_TRY}</span></p>}
        {/* Holds the status line's height, so a refusal appearing moves nothing below it. */}
        {!putAway && <div aria-hidden="true" className={`area-status ${styles.statusSpace}`} />}
        {children}
      </main>
    </Context>
  );
}

/** The one "Look up": a submit button in a form, or a plain one given `onClick`. */
export function LookUp({ since, disabled = false, onClick }: { since: number | null; disabled?: boolean; onClick?: () => void }) {
  return (
    <button type={onClick ? "button" : "submit"} onClick={onClick} disabled={since !== null || disabled} data-look-up className={FILLED}>
      <Busy icon={<SearchIcon />} since={since} idle={LOOK_UP} busy={LOOKING_UP} />
    </button>
  );
}

const NARROW = "(width < 768px)";
const TABLET = "(768px <= width < 1024px)";
function useMedia(query: string) {
  return useSyncExternalStore(
    (changed) => {
      const list = matchMedia(query);
      list.addEventListener("change", changed);
      return () => list.removeEventListener("change", changed);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}
export const useNarrow = () => useMedia(NARROW);

/** What a result's window holds beside the result itself. `tabs` is the row of tabs and `shown` the
 *  chosen one, for a plot; `foot` is handed the element of the Ask tab, which the chat is drawn
 *  into: the chat lives outside the pane, so it outlasts the pane turning into the phone's sheet. */
type Window = { tabs?: ReactNode; shown?: Tab; foot?: Foot };

/** The result, drawn by the lookup whose result it shows: one box beside the map, whose heading and
 *  buttons are the page's (./ResultHead.tsx), or a phone's sheet, which has no page heading beside
 *  it and so carries its own title, close button and `tools`. */
export function ResultPane({ id, tools, children, ...rest }: Window & { id: Owner; tools?: ReactNode; children: ReactNode }) {
  const { owner, turn, setOwner } = useWorkspace();
  const narrow = useNarrow();
  if (owner !== id || !children) return null;
  const title = resultTitle(id);
  if (narrow) return <Sheet key={turn} pane="result" onClose={() => setOwner(null)} name={title} closeName={CLOSE_RESULT} another={LOOK_UP_ANOTHER} tools={tools} {...rest}>{children}</Sheet>;
  return (
    <aside aria-label={title} data-result-pane className={`area-pane ${PANE} ${styles.resultPane}`}>
      <PaneBody {...rest}>{children}</PaneBody>
    </aside>
  );
}

/** The window's name: a plot's evidence, or a spot's result. */
export const resultTitle = (id: Owner) => (id === "plot" ? STRIP_HEADING : RESULT);

/** The phone's result: a sheet from the bottom edge, as a modal dialog. `another` names its
 *  second-choice button at the foot, which closes it; saved plots use it too (plan 6, task 10).
 *  `pane` gives it the same marker as the wide pane it stands in for, so a check for the lookup's
 *  pane never finds a saved plot's (review PR12-D7). */
export function Sheet({ pane, onClose, name, closeName, another, children, ...rest }: Window & { pane: "result" | "saved"; onClose: () => void; name: string; closeName: string; another: string; tools?: ReactNode; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dialog.current?.open) {
      // The new phone sheet belongs underneath auth, Settings or a naming dialog already open.
      const focused = document.activeElement as HTMLElement | null;
      const foreground = [...document.querySelectorAll<HTMLDialogElement>("dialog:modal:not([data-sheet])")];
      foreground.sort((a, b) => Number(a.contains(focused)) - Number(b.contains(focused)));
      foreground.forEach((modal) => modal.close());
      dialog.current?.showModal();
      foreground.forEach((modal) => modal.showModal());
      if (foreground.some((modal) => modal.contains(focused))) focused?.focus();
    }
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
      <PaneBody title={name} onClose={() => dialog.current?.close()} closeName={closeName} {...rest}>{children}</PaneBody>
      {/* A second choice, never a second filled button beside the page's own (plan 6, task 9). */}
      <div className="shrink-0 border-t border-line px-6 py-3">
        <button type="button" data-sheet-second onClick={() => dialog.current?.close()} className={OUTLINE}>
          {another}
        </button>
      </div>
    </dialog>
  );
}

type Foot = (element: HTMLDivElement | null) => void;

/** A window's header, where it has one, its tabs and its body, the same in the pane and the sheet.
 *  `title` names the window at the left of the button row, on the same line as the corner buttons
 *  (owner, 2026-11-23, plan 12, P12-12). Under Ask the evidence steps aside for the chat on screen
 *  only, since Print prints the evidence whichever tab is open. */
export function PaneBody({ title, onClose, closeName, tools, tabs, shown, foot, children }: Window & { title?: string; onClose?: () => void; closeName?: string; tools?: ReactNode; children: ReactNode }) {
  const evidence = useRef<HTMLDivElement>(null);
  /* Each tab opens at its top. */
  useEffect(() => { evidence.current?.scrollTo(0, 0); }, [shown]);
  const panel = (tab: Tab) => ({ role: "tabpanel", id: panelOf(tab), "aria-labelledby": tabId(tab) });
  const asking = shown === "ask";
  return (
    <>
      {onClose && closeName && (
        <div className="flex items-center justify-end gap-1 px-2 pt-2">
          {title && <h2 data-pane-title className="mr-auto min-w-0 truncate pl-4 text-15 font-bold text-ink">{title}</h2>}
          {tools}
          <GlyphButton name={closeName} icon={<CloseIcon />} onClick={onClose} />
        </div>
      )}
      {tabs}
      <div ref={evidence} data-pane-scroll {...(shown && panel(asking ? "overview" : shown))} className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6 ${asking ? "[@media_screen]:hidden" : ""}`}>{children}</div>
      {foot && <div ref={foot} data-pane-foot {...(shown && panel("ask"))} className={asking ? "flex min-h-0 flex-1 flex-col print:hidden" : "hidden"} />}
    </>
  );
}
