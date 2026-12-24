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
import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { CloseIcon, ExpandIcon, GlyphButton, MinimiseIcon, OutlineIcon, PinIcon, RestoreIcon, SearchIcon, ShrinkIcon, UploadIcon } from "./icons";
import { foldForRoom, giveRoomBack } from "@/lib/sidebar-fold";
import { FILLED, OUTLINE, PANE, SEGMENTED, SEGMENTED_OPTION } from "./ui";
import { announcer, Busy } from "./Waiting";
import { morph } from "@/lib/transition";
import { CLOSE_RESULT, EXPAND_RESULT, MINIMISE_RESULT, RESTORE_RESULT, SHRINK_RESULT, STRIP_HEADING, LOOK_UP, LOOK_UP_ANOTHER, LOOKING_UP, RESULT, RESULT_SHOWN, START_HELP_COORDINATES, START_HELP_FILE, TAB_TO_TRY } from "@/lib/wording";
import { Splitter, useBoxSize } from "./Splitter";
import { clampSize, paneLimits } from "@/lib/pane-size";
import styles from "./LookupWorkspace.module.css";
import type { Point } from "@/lib/geometry";

export type Way = "coordinates" | "file" | "draw";
export type Owner = "plot" | "spot";
/** Half the page, or "wide": about two thirds, for the satellite pictures (owner, 2026-11-22). */
type Expanded = boolean | "wide";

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
  /* The result widened to half the page, the sidebar folded for it (plan 10, task 10), or wider
   * still for the satellite pictures ("wide"). Outside the lookup, as on a saved plot, it does
   * nothing. */
  expanded: Expanded;
  setExpanded: (expanded: Expanded, slide?: boolean) => void;
  /* The pane's width slide has ended (plan 10, task 15). */
  slid: () => void;
  /* Whether the plot's chat is open in the pane, and folded, told by the chat itself, so the
   * pane knows when to offer the divider between result and chat (review of PR #50, S2). */
  chat: ChatState;
  setChat: (chat: ChatState) => void;
}>({ way: "coordinates", start: true, owner: null, turn: 0, setOwner: () => {}, ask: () => ({ claim: () => {}, latest: () => true }), spot: null, setSpot: () => {}, expanded: false, setExpanded: () => {}, slid: () => {}, chat: { open: false, folded: false }, setChat: () => {} });
type ChatState = { open: boolean; folded: boolean };

export const useWorkspace = () => useContext(Context);


export function Workspace({ head, children }: { head: ReactNode; children: ReactNode }) {
  const [way, chooseWay] = useState<Way>("coordinates");
  /* The way shown as chosen, at once, while the layout follows inside the glide (review R3-2). */
  const [picked, pick] = useState<Way>("coordinates");
  const [pane, setPane] = useState<{ owner: Owner | null; turn: number }>({ owner: null, turn: 0 });
  const [spot, setSpot] = useState<Point | null>(null);
  const [expanded, setExpandedState] = useState<Expanded>(false);
  const [chat, setChat] = useState<ChatState>({ open: false, folded: false });
  /* True while Expand or Shrink slides the pane's width, so only they slide it: the pane's width
   * also follows the window's, and a resize should not trail (review T15R-1). */
  const [sliding, setSliding] = useState(false);
  /* Expand folds the sidebar and Shrink gives it back as the person had it (P10D-5); a phone has
   * no Expand (P10D-12). Leaving the page shrinks too, so the sidebar is not left folded. */
  /* `slide` is false where the pane is going away, which then ends no slide (review code-review). */
  const setExpanded = (next: Expanded, slide = true) => {
    if (next && matchMedia(NARROW).matches) return;
    if (next !== expanded && slide) setSliding(true);
    /* A pane going away ends no slide, so its mark must not outlive it (review PR42-5). */
    if (!slide) setSliding(false);
    setExpandedState(next);
  };
  /* The sidebar folds for an expanded result, and on a tablet for any result, where the map would
   * be too narrow beside it (owner, 2026-11-23). Read from the state as it is now, not from the
   * render an answer was asked in, so a late answer always gives the room back (review R42-1).
   * Only a change folds or gives back: Satellite pictures pressed while expanded leaves a sidebar
   * the person opened since as it is (review PR-6). */
  const tablet = useMedia(TABLET);
  const fold = !!expanded || (tablet && pane.owner !== null);
  useEffect(() => {
    if (fold) foldForRoom();
    else giveRoomBack();
  }, [fold]);
  /* Leaving the page (Next keeps it hidden, its state kept) shrinks the result too, so it does not
   * come back half the page wide beside an open sidebar (review code-review). */
  useEffect(() => () => {
    giveRoomBack();
    setExpandedState(false);
    setSliding(false);
  }, []);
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
    if (value !== "draw") {
      asked.current++;
      setExpanded(false, false);
    }
    shift(value !== "draw", () => {
      chooseWay(value);
      if (value === "draw") return;
      setPane(({ turn }) => ({ owner: null, turn: turn + 1 }));
    });
  };
  const setOwner = (owner: Owner | null) => {
    /* Only a plot's result has Expand: any other, or none, gives the room back (review T10R-1). */
    if (owner !== "plot") setExpanded(false, false);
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
    <Context value={{ way, start, owner: pane.owner, turn: pane.turn, setOwner, ask, spot, setSpot, expanded, setExpanded, slid: () => setSliding(false), chat, setChat }}>
      <main id="main" data-start={start || undefined} data-expanded={expanded || undefined} data-sliding={sliding || undefined} className={`workspace ${styles.workspace}`}>
        <div className={`area-head ${styles.head}`}>{head}</div>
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
        {/* Wider than the way switch and narrower than the card under it, so it reads as the card's
          * caption rather than a line across the page; balanced over its lines (owner, 2026-11-23,
          * plan 12, P12-1). */}
        {start && <p id="lookup-input-help" className="[grid-area:help] max-w-[calc(32rem+2*var(--inset))] justify-self-center px-6 pt-4 pb-3 text-center text-13 leading-[1.5] text-balance text-body max-md:px-3">{WAYS.find(([value]) => value === way)![4]} <span className="whitespace-normal pointer-coarse:hidden">{TAB_TO_TRY}</span></p>}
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
      <Busy icon={<SearchIcon />} since={since} idle={LOOK_UP} busy={LOOKING_UP} />
    </button>
  );
}

const NARROW = "(width < 768px)";
const RESULT_SHARE = 0.62;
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

/** The result pane, drawn by the lookup whose result it shows. `foot` is handed the element under
 *  the result's scrolling part, in the pane and the phone's sheet alike, for the plot's chat button
 *  to be drawn into (plan 10, task 9): the chat lives outside the pane, so it outlasts the pane
 *  turning into the sheet. `beside` is handed the place under the result's card, on a desktop
 *  only, where the opened chat is a card of its own. */
export function ResultPane({ id, foot, beside, children }: { id: Owner; foot?: Foot; beside?: Foot; children: ReactNode }) {
  const { owner, turn, setOwner, expanded, setExpanded, slid, chat } = useWorkspace();
  const narrow = useNarrow();
  const [closedTurn, setClosedTurn] = useState(-1);
  const closing = closedTurn === turn;
  /* Kept per turn, as a close is, so a new result arrives open. */
  const [minimisedTurn, setMinimisedTurn] = useState(-1);
  const minimised = minimisedTurn === turn;
  const aside = useRef<HTMLElement>(null);
  /* Two dividers (plan 11): the pane's width against the map, which keeps at least 352 pixels,
   * and, while the chat is open beside it, the result's height against the chat's. The result's
   * card starts at RESULT_SHARE of the column: it holds its title and action row too, so its
   * readable part keeps the owner's "about 55" against the chat's 45 (P10D-6, review of PR #50).
   * The sizes dragged to are kept and only clamped to the room there is. */
  const [paneElement, setPaneElement] = useState<HTMLElement | null>(null);
  /* One function for the life of the page, so React does not call it again on each render. Kept by
   * hand though the React Compiler compiles this component: a ref callback that changed would be
   * detached and attached again (owner, 2026-12-13, plan 13 Q6; review P13-D3). */
  const paneRef = useCallback((node: HTMLElement | null) => {
    aside.current = node;
    setPaneElement(node);
  }, []);
  const bounds = useBoxSize(paneElement?.parentElement ?? null);
  const box = useBoxSize(paneElement);
  const [preferredWidth, setPreferredWidth] = useState<number | null>(null);
  const [preferredHeight, setPreferredHeight] = useState<number | null>(null);
  const widthLimits = paneLimits(bounds.width || 1024, 352, 288);
  const paneWidth = clampSize(preferredWidth ?? box.width, widthLimits.min, widthLimits.max);
  const heightLimits = paneLimits(box.height, 192, 180);
  const resultHeight = clampSize(preferredHeight ?? (box.height - 12) * RESULT_SHARE, heightLimits.min, heightLimits.max);
  const splitHeight = chat.open && !chat.folded && !minimised;

  /* A change of size that moves no edge, as Satellite pictures pressed while expanded on a window
   * under about 832 pixels, where two thirds is still half, starts no slide, so nothing would end
   * the slide mark and a later resize would trail (review PR43-1). Ended here instead. */
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const widening = aside.current?.getAnimations().some((animation) => (animation as CSSTransition).transitionProperty === "width");
      if (!widening) slid();
    });
    return () => cancelAnimationFrame(frame);
  }, [expanded, slid]);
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
  /* The window's name, in its header: a plot's evidence, or a spot's result. */
  const title = id === "plot" ? STRIP_HEADING : RESULT;
  if (narrow) return <Sheet key={turn} pane="result" onClose={() => setOwner(null)} name={title} closeName={CLOSE_RESULT} another={LOOK_UP_ANOTHER} foot={foot}>{children}</Sheet>;
  return (
    <aside
      aria-label={title}
      data-result-pane
      ref={paneRef}
      data-split-height={splitHeight || undefined}
      style={{ ...(!expanded && preferredWidth !== null ? { width: paneWidth } : {}), "--result-height": `${resultHeight}px` } as CSSProperties}
      inert={closing}
      data-closing={closing || undefined}
      onTransitionEnd={(event) => event.propertyName === "width" && event.target === event.currentTarget && slid()}
      onTransitionCancel={(event) => event.propertyName === "width" && event.target === event.currentTarget && slid()}
      className={`area-pane ${styles.resultPane}`}
    >
      {!expanded && (
        <Splitter label="Map and results width" reverse value={paneWidth} {...widthLimits} onValue={setPreferredWidth} onReset={() => setPreferredWidth(null)} className="absolute inset-y-0 -left-[11px]" />
      )}
      {/* The result is one card and the chat, opened, a card of its own under it in the same
        * column (owner, 2026-11-23, review R42), so the two read as separate. */}
      <div data-minimised={minimised || undefined} className={`${PANE} ${styles.resultCard}`}>
        <PaneBody title={title} onClose={() => setClosedTurn(turn)} closeName={CLOSE_RESULT} foot={foot} tools={<>
          <GlyphButton name={minimised ? RESTORE_RESULT : MINIMISE_RESULT} icon={minimised ? <RestoreIcon /> : <MinimiseIcon />}
            aria-pressed={minimised} data-minimise onClick={() => setMinimisedTurn(minimised ? -1 : turn)} />
          {/* Beside the close button, a plot's result only (P10D-13). */}
          {id === "plot" && <GlyphButton name={expanded ? SHRINK_RESULT : EXPAND_RESULT} icon={expanded ? <ShrinkIcon /> : <ExpandIcon />}
            aria-pressed={!!expanded} data-expand onClick={() => setExpanded(!expanded)} />}
        </>}>{children}</PaneBody>
      </div>
      {splitHeight && (
        <Splitter label="Results and chat height" axis="y" value={resultHeight} {...heightLimits} onValue={setPreferredHeight} onReset={() => setPreferredHeight(null)} className="-my-3" />
      )}
      {beside && <div ref={beside} data-pane-beside className="contents" />}
    </aside>
  );
}

/** The phone's result: a sheet from the bottom edge, as a modal dialog. `another` names its
 *  second-choice button at the foot, which closes it; saved plots use it too (plan 6, task 10).
 *  `pane` gives it the same marker as the wide pane it stands in for, so a check for the lookup's
 *  pane never finds a saved plot's (review PR12-D7). */
export function Sheet({ pane, onClose, name, closeName, another, foot, children }: { pane: "result" | "saved"; onClose: () => void; name: string; closeName: string; another: string; foot?: Foot; children: ReactNode }) {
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
      <PaneBody title={name} onClose={() => dialog.current?.close()} closeName={closeName} foot={foot}>{children}</PaneBody>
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

/** The close row, the scrolling result and what sits under it, the same in the pane and the sheet. */
/** A window's header and body. `title` names the window at the left of the button row, on the same
 *  line as the corner buttons, as the chat's header does (owner, 2026-11-23, plan 12, P12-12). */
export function PaneBody({ title, onClose, closeName, foot, tools, children }: { title?: string; onClose: () => void; closeName: string; foot?: Foot; tools?: ReactNode; children: ReactNode }) {
  return (
    <>
      <div className="flex items-center justify-end gap-1 px-2 pt-2">
        {title && <h2 data-pane-title className="mr-auto min-w-0 truncate pl-4 text-15 font-bold text-ink">{title}</h2>}
        {tools}
        <GlyphButton name={closeName} icon={<CloseIcon />} onClick={onClose} />
      </div>
      <div data-pane-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6">{children}</div>
      {foot && <div ref={foot} data-pane-foot className="contents" />}
    </>
  );
}
