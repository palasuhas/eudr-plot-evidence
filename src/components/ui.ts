/**
 * PURPOSE
 *
 *   Every button, field, chip and choice in the app takes its look from here, so two of the same
 *   thing can never drift apart and a page cannot grow a second loud button by accident. A
 *   button's look says how much it matters; every button with words is one height.
 *
 * SUMMARY
 *
 *   - FILLED: the one loud button on a page, with the theme’s action gradient. At most one per page.
 *   - FILLED_LG: FILLED a step taller, for the landing page's two equal buttons (owner,
 *     2026-12-24). The landing page alone uses it, and alone may show two.
 *   - OUTLINE: a real second choice, such as save or print, with a thin gradient edge.
 *   - GREY: a boxed choice that must be findable but is not the page's main action.
 *   - OUTLINE_DELETE: the last step of a delete, red words and a red edge. PILL: the chat's small
 *     tinted buttons.
 *   - BARE: words that underline on hover, for clear, back and the like. GLYPH: a 32-pixel square
 *     around an icon, always named.
 *   - MAP_GLYPH, MAP_ROUND and MAP_ROUND_MAIN: the buttons floating on the map.
 *   - FIELD and LABEL for typing, FIELD_SM beside a button in a row, FIELD_AREA for a pasted file, FIELD_QUIET for a dropdown read as
 *     a setting; CHIP for a fact;
 *     SEGMENTED for a choice of a few, built on radio buttons so the arrow keys work with no code.
 *   - LINK: words that go somewhere, in the accent (plan 6, P6D-14); LINK_DELETE, in the error
 *     colour, for one that deletes.
 *   - FRAME: a list that scrolls inside itself; FRAME_TALL, a taller one with no edge, for tiles.
 *     FOLD_SUMMARY_LG: a fold's title row a step taller.
 *   - TILE, FOLD, FACTS and STEPS: the four pieces every redesigned page is built
 *     from (plan 6, task 3), each on `--tile`: the card surface on a page, and one step past a
 *     surface-coloured pane, so a tile never blends into what holds it (review PR25-R2).
 *   - ERROR: a refusal or failure. STRIP and STATUS: the lookup workspace's fields row and its
 *     refusal line.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   No width on any string: width belongs to the caller, after Odyss's width floor pushed a
 *   dialog's Cancel off a small screen. Each string has its hover, its press to 98%, its disabled
 *   look and the hand cursor. Adapted from Odyss's src/components/ui.ts (read on GitHub,
 *   2026-11-16): the tiers and the reasons are Odyss's, the tokens are this app's.
 *   h-button
 *     Every button with words, and OUTLINE_ICON, is 32 pixels tall with a mouse, 36 on a phone or
 *     under a finger (owner, 2026-12-24). The value is `--spacing-button` in globals.css.
 *     FILLED_LG alone is taller, and PILL alone smaller.
 *   CHOSEN
 *     The one look of a chosen thing: a chosen way, theme, drawing tool or the current page takes
 *     the next layer up and a medium weight, never the accent, so colour stays off the furniture
 *     (owner, 2026-11-16, review P5D-5). The `chosen:` variant in globals.css names every way a
 *     thing says it is chosen. One palette departs from it: Paper and moss fills the sidebar's
 *     current page and the lookup's chosen method and tool (owner, 2026-11-20; ../app/palettes.css).
 *   FIELD on the lookup
 *     The lookup's method row draws its fields as boxes with their names inside
 *     (./LookupWorkspace.module.css), over FIELD and LABEL, which every other form uses as written.
 *   OUTLINE
 *     Drawn by `edge-gradient` in globals.css, on the fill `--fill` names: the page's surface,
 *     unless a container on another layer sets `--fill` (the result pane does). A hover lays the
 *     ink's wash over that fill through `--wash`, so the gradient edge stays.
 *   SEGMENTED_OPTION
 *     A <label> holding a visually hidden radio and its words.
 *   A look in another size or colour
 *     Is its own name here. Where it shares the rest of a look, it is built from that look without
 *     the size or colour (`*_UNSIZED`, `LINK_UNCOLOURED`, `BOX_UNCOLOURED`), so the two stay twins; FRAME_TALL shares
 *     only the scrolling, so it is typed on its own. A caller never replaces words in a look: the day
 *     the look's words change, the replacement silently stops (review DS10-R7).
 *
 * → ../app/globals.css
 * → ../../docs/plans/5-interface/odyss-design.md#buttons
 */

export const CHOSEN = "chosen:bg-overlay chosen:font-medium chosen:text-ink";

const PRESS = "cursor-pointer transition active:scale-98 off:cursor-default off:active:scale-100";

const FILLED_UNSIZED =
  `inline-flex items-center justify-center gap-2 rounded-control border-t border-on-gradient/15 bg-gradient-main font-semibold text-on-gradient shadow-card hover:brightness-105 off:border-transparent off:bg-none off:bg-raised off:text-faint off:shadow-none off:brightness-100 ${PRESS}`;
export const FILLED = `${FILLED_UNSIZED} h-button px-4 text-13`;
/** The landing page's two equal buttons: FILLED a step taller. The page sets the width. */
export const FILLED_LG = `${FILLED_UNSIZED} min-h-12 px-6 text-15`;

const OUTLINE_UNSIZED =
  `inline-flex h-button items-center justify-center gap-2 rounded-control border border-transparent edge-gradient text-13 font-medium text-ink hover:[--wash:var(--color-hover)] off:border-line off:bg-none off:text-faint off:hover:[--wash:transparent] ${PRESS}`;
export const OUTLINE = `${OUTLINE_UNSIZED} px-4`;

const BOX_UNCOLOURED =
  `inline-flex h-button items-center justify-center gap-2 rounded-control border text-13 hover:bg-hover off:border-line off:bg-raised off:text-faint ${PRESS}`;
export const GREY = `${BOX_UNCOLOURED} border-outline px-3 font-medium text-body hover:text-ink`;

/** The button that really deletes, in the "are you sure?" dialog: the error colour on its words and
 *  edge, no fill, so it never reads as Cancel (owner, 2026-12-24). */
export const OUTLINE_DELETE = `${BOX_UNCOLOURED} border-error px-4 font-semibold text-error`;

/** The plot chat's small buttons, its suggested questions and Explain: a round accent tint with no
 *  edge (owner, 2026-12-24). Smaller than a button with a mouse, a button's height under a finger. */
export const PILL =
  `inline-flex min-h-control-xs pointer-coarse:min-h-button pointer-coarse:min-w-button items-center justify-center rounded-full bg-accent-soft px-3 py-1 text-12 font-medium text-ink hover:bg-accent-soft-hover off:bg-raised off:text-faint ${PRESS}`;

export const BARE =
  "inline-flex h-button cursor-pointer items-center gap-2 px-1 text-13 font-medium text-body hover:text-ink hover:underline off:cursor-default off:text-faint off:no-underline";

/* The second button as a square holding only its glyph, named by its tooltip (owner, 2026-11-23,
 * plan 12: Print and Save are icons, in the second button's look). */
export const OUTLINE_ICON = `${OUTLINE_UNSIZED} w-button shrink-0 px-0`;

export const GLYPH =
  `group relative grid size-8 shrink-0 max-md:size-9 place-items-center rounded-control text-body hover:bg-hover hover:text-ink off:text-faint ${PRESS}`;

/* A button floating on the map (plan 14, task 5): the surface and the float shadow, whose rim is
 * its edge, as everything over the map takes (P14D-7), and the map's solid hover, since the
 * see-through one shows the map through the button (plan 12, P12-13), and only on a button that
 * can be pressed (review PR72-R6). MAP_GLYPH is a square
 * around an icon, beside MapLibre's zoom buttons; the caller gives the icon its colour. MAP_ROUND
 * and MAP_ROUND_MAIN are the cross and the tick beside an outline's last corner, a step larger on a
 * phone and under a finger, as GLYPH is (review PR43-13). */
const MAP_BUTTON = `grid shrink-0 place-items-center shadow-float ${PRESS}`;
export const MAP_GLYPH = `${MAP_BUTTON} size-8 rounded-control bg-surface hover:not-off:bg-(--map-hover) off:text-faint`;
const MAP_ROUND_SHAPE = "size-8 max-md:size-9 pointer-coarse:size-9 rounded-full";
export const MAP_ROUND = `${MAP_BUTTON} ${MAP_ROUND_SHAPE} bg-surface text-ink hover:not-off:bg-(--map-hover) off:text-faint`;
export const MAP_ROUND_MAIN = `${MAP_BUTTON} ${MAP_ROUND_SHAPE} bg-accent text-on-accent off:bg-overlay off:text-faint`;

export const LABEL = "flex flex-col gap-1.5 text-12 font-medium text-muted";

const FIELD_UNSIZED =
  "w-full rounded-control border border-outline bg-transparent text-13 font-normal text-ink transition-colors placeholder:text-faint hover:border-muted focus:border-accent disabled:border-line disabled:bg-raised disabled:text-faint";
export const FIELD = `${FIELD_UNSIZED} min-h-control px-3 py-1.5`;
/** A field that shares a row with a button, at the button's height, so the row lines up. */
export const FIELD_SM = `${FIELD_UNSIZED} min-h-button px-3 py-1`;
/** A box for pasting a whole file: taller, with more room round the text (the file check). */
export const FIELD_AREA = `${FIELD_UNSIZED} min-h-36 max-[35rem]:min-h-32 p-4`;

/* A quiet dropdown, read as a setting rather than a field: no edge, small words, as wide as its
 * choice, and a wash under the pointer (owner, 2026-11-23: the chat's model menu). The chevron and
 * the open list are every dropdown's, from globals.css. Its own string rather than FIELD with
 * overrides, since two classes for one property leave the winner to Tailwind's order (plan 14,
 * task 6). Under a finger, the lookup's touch size. */
export const FIELD_QUIET =
  "min-h-control-xs rounded-control border border-transparent bg-transparent py-1.5 ps-2 text-12 font-normal text-body transition-colors hover:not-disabled:bg-hover hover:not-disabled:text-ink disabled:text-faint pointer-coarse:min-h-control pointer-coarse:min-w-control";


export const CHIP = "inline-flex h-6 items-center gap-1 rounded-full bg-hover px-2 text-12 font-medium text-body";


/** A reading page's paragraphs stop near 70 characters a line, however wide the window (plan 5,
 *  task 6). Put on the page's <main>. */
export const READING = "[&_p]:max-w-[70ch]";

/** The reading pane beside a list or a map: the lookup's result, a saved plot. It scrolls inside
 *  itself; below 768 wide the same content goes in a bottom sheet instead (Workspace's Sheet). */
export const PANE = "flex min-h-0 flex-col bg-surface [--fill:var(--color-surface)] [--tile:var(--color-raised)] md:w-100 md:rounded-panel md:border md:border-card-edge md:shadow-(--shadow-card)";

/** A list or table that scrolls inside itself when long, and is no taller than its rows when
 *  short. Callers add tabIndex={0}, role="region" and an aria-label, so a keyboard can scroll it. */
export const FRAME = "max-h-80 overflow-auto border-y border-line";
/** A frame for a long list of tiles (the file check's faults): taller, at most about half the
 *  window, and with no edge, since each tile has its own. */
export const FRAME_TALL = "max-h-[min(48vh,28rem)] overflow-auto";

/** The fields of one way on the lookup page, shown only while it is the chosen one. */
export const STRIP = "area-strip flex flex-wrap items-end gap-3 px-6 pb-3";

/** A text link, or a button that reads as one, wherever it shows: the accent, underlined
 *  (plan 6, P6D-14). A link in a result is furniture, not a reading, so the result-colour check
 *  lets this one through. */
const LINK_UNCOLOURED = "cursor-pointer underline underline-offset-2";
export const LINK = `${LINK_UNCOLOURED} text-accent`;
/** A link to something that deletes, such as deleting the account: in the error colour. */
export const LINK_DELETE = `${LINK_UNCOLOURED} text-error`;

/** The waiting ring, Odyss's: a hairline circle with one darker quarter, turning. Sized by the
 *  caller (`size-3.5` in a button, `size-4` beside a page's loading line). → ./Loading.tsx */
export const RING = "inline-block shrink-0 rounded-full border-2 border-line border-t-muted animate-turn";

/** A refusal or failure, wherever it shows (review P5D-6). */
export const ERROR = "text-13 text-error";

/** A lookup's refusal or failure, on the status line under the strip. */
export const STATUS = `area-status self-center px-6 ${ERROR}`;

export const SEGMENTED = "inline-flex max-w-full flex-wrap gap-0.5 rounded-control border border-line bg-raised p-1";

export const SEGMENTED_OPTION =
  `inline-flex min-h-control-sm cursor-pointer items-center gap-1.5 rounded-tip px-3 text-13 text-muted transition hover:bg-hover hover:text-ink ${CHOSEN} chosen:shadow-card key-focus:outline-2 key-focus:outline-accent`;

/** The theme switch's halves, copied from Odyss's ui.ts with this app's names (plan 6, P6D-9):
 *  `rounded-md` is `rounded-tip`, `text-caption` is `text-12`, and Odyss's `knob` is `overlay`,
 *  the layer a step past the switch's `raised` track, as a chosen thing is everywhere here.
 *  → ./ThemeToggle.tsx */
export const TOGGLE_HALF = "rounded-tip text-12";
export const TOGGLE_ON = "bg-overlay font-medium text-ink shadow-(--shadow-card)";
export const TOGGLE_OFF = "text-muted hover:text-ink";

/* The shared pieces of plan 6, task 3. The picked mockups repeat five things, built once here and
 * used by every page after. A tile takes `--tile` (the card surface, or `raised` inside a pane), and
 * hands that layer to a second-choice button inside it through `--fill`. No tile sits inside a
 * tile: scripts/shared-pieces.test.mjs fails if one does. */

/** The lookup box's edge, on every card and tile (owner, 2026-11-23): a soft line, a step brighter
 *  in dark mode, and the card shadow, which dark mode turns off. Both come from globals.css. */
export const CARD_EDGE = "border border-card-edge shadow-(--shadow-card)";

/** A column of tiles, an even gap apart. */
export const TILES = "flex flex-col gap-4";

/** A titled block on the next layer up. */
export const TILE = `flex flex-col gap-2 rounded-panel bg-(--tile) p-4 [--fill:var(--tile)] ${CARD_EDGE}`;

/** A tile whose body opens and shuts: put on a <details>, with FOLD_SUMMARY on its <summary> (the
 *  chevron inside it carries `data-chevron`) and FOLD_BODY round the rest. */
export const FOLD = `fold rounded-panel bg-(--tile) [--fill:var(--tile)] ${CARD_EDGE}`;
const FOLD_SUMMARY_UNSIZED = "flex cursor-pointer items-center rounded-panel px-4 text-15 font-semibold text-ink hover:bg-hover";
export const FOLD_SUMMARY = `${FOLD_SUMMARY_UNSIZED} min-h-11 gap-2`;
/** A fold's title row a step taller, for a title with an icon before it (the file check's file). */
export const FOLD_SUMMARY_LG = `${FOLD_SUMMARY_UNSIZED} min-h-[calc(var(--spacing-button)+1.5rem)] gap-3 py-3`;
export const FOLD_BODY = "flex flex-col gap-2 px-4 pb-4";

/** A facts row: an icon, a label and a value, three columns that line up row under row. Put on a
 *  <dl>; each fact is a `contents` <div> of the icon, a <dt> with FACT_LABEL and a <dd>. */
export const FACTS = "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 text-13 text-body";
export const FACT_LABEL = "font-medium text-ink";

/** A step strip: a plain ordered list of tiles, side by side with arrows from 768 wide. */
export const STEPS = "steps grid gap-3 md:auto-cols-fr md:grid-flow-col md:gap-6";
export const STEP = `relative flex flex-col gap-1.5 rounded-panel bg-(--tile) p-4 ${CARD_EDGE}`;


/** A result's yearly table, the plot's and the country's alike (plan 6, tasks 4 and 5): a tinted
 *  head row with rounded ends, hairlines between rows, figures right-aligned in tabular digits. */
export const TABLE = "w-full text-13 tabular-nums";
export const TABLE_HEAD = "bg-hover text-body";
export const TH = "px-2 py-1.5 font-medium first:rounded-l-tip last:rounded-r-tip";
export const TABLE_ROW = "border-b border-line last:border-b-0";
export const TD = "px-2 py-1.5";
