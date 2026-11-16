/**
 * PURPOSE
 *
 *   Every button, field, chip and choice in the app takes its look from here, so two of the same
 *   thing can never drift apart and a page cannot grow a second loud button by accident. A
 *   button's look says how much it matters; where it sits says its size.
 *
 * SUMMARY
 *
 *   - FILLED: the one loud button on a page, with the pistachio gradient. At most one per page.
 *   - OUTLINE: a real second choice, such as save or print, with a thin accent edge.
 *   - GREY: a boxed choice that must be findable but is not the page's main action.
 *   - BARE: words that underline on hover, for clear, back and the like. GLYPH: a 32-pixel square
 *     around an icon, always named.
 *   - FIELD and LABEL for typing; CHIP for a fact; SEGMENTED for a choice of a few, built on radio
 *     buttons so the arrow keys work with no code.
 *   - ERROR: a refusal or failure. STRIP and STATUS: the lookup workspace's fields row and its
 *     refusal line.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   No width on any string: width belongs to the caller, after Odyss's width floor pushed a
 *   dialog's Cancel off a small screen. Each string has its hover, its press to 98%, its disabled
 *   look and the hand cursor. Adapted from Odyss's src/components/ui.ts (read on GitHub,
 *   2026-11-16): the tiers and the reasons are Odyss's, the tokens are this app's.
 *   *_SM
 *     The same tier at the 32-pixel height, for a toolbar or a row inside a card.
 *   CHOSEN
 *     The one look of a chosen thing: a chosen way, theme, drawing tool or the current page takes
 *     the next layer up and a medium weight, never the accent, so colour stays off the furniture
 *     (owner, 2026-11-16, review P5D-5). The `chosen:` variant in globals.css names every way a
 *     thing says it is chosen.
 *   SEGMENTED_OPTION
 *     A <label> holding a visually hidden radio and its words.
 *
 * → ../app/globals.css
 * → ../../docs/plans/5-interface/odyss-design.md#buttons
 */

export const CHOSEN = "chosen:bg-overlay chosen:font-medium chosen:text-ink";

const PRESS = "cursor-pointer transition active:scale-98 disabled:cursor-default disabled:active:scale-100";

export const FILLED =
  `inline-flex h-control items-center justify-center gap-2 rounded-control bg-gradient-main px-4 text-13 font-semibold text-on-gradient shadow-card hover:brightness-105 disabled:bg-none disabled:bg-raised disabled:text-faint disabled:shadow-none disabled:brightness-100 ${PRESS}`;

export const OUTLINE =
  `inline-flex h-control items-center justify-center gap-2 rounded-control border border-accent px-4 text-13 font-medium text-ink hover:bg-hover disabled:border-line disabled:text-faint disabled:hover:bg-transparent ${PRESS}`;

export const GREY =
  `inline-flex h-control items-center justify-center gap-2 rounded-control border border-outline px-3 text-13 font-medium text-body hover:bg-hover hover:text-ink disabled:border-line disabled:bg-raised disabled:text-faint ${PRESS}`;
export const GREY_SM =
  `inline-flex h-control-sm items-center justify-center gap-2 rounded-control border border-outline px-3 text-13 font-medium text-body hover:bg-hover hover:text-ink disabled:border-line disabled:bg-raised disabled:text-faint ${PRESS}`;

export const BARE =
  "inline-flex h-control-sm cursor-pointer items-center gap-2 px-1 text-13 font-medium text-body hover:text-ink hover:underline disabled:cursor-default disabled:text-faint disabled:no-underline";

export const GLYPH =
  `group relative grid size-8 shrink-0 max-md:size-9 place-items-center rounded-control text-body hover:bg-hover hover:text-ink disabled:text-faint ${PRESS}`;

/** The name a glyph-only button shows on hover and keyboard focus, above the button so a hidden
 *  one never hangs below the window and makes it scroll. It never takes focus; the
 *  button's own aria-label is what a screen reader hears, so this is hidden from it. */
export const TIP =
  "pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-tip bg-ink px-1.5 py-0.5 text-12 font-medium text-canvas opacity-0 transition-opacity duration-(--duration-exit) group-hover:opacity-100 group-hover:duration-(--duration-enter) group-focus-visible:opacity-100 group-focus-visible:duration-(--duration-enter)";

export const LABEL = "flex flex-col gap-1.5 text-12 font-medium text-muted";

export const FIELD =
  "min-h-control w-full rounded-control border border-outline bg-transparent px-3 py-1.5 text-13 font-normal text-ink placeholder:text-faint focus:border-accent disabled:bg-raised disabled:text-faint";


export const CHIP = "inline-flex h-6 items-center gap-1 rounded-full bg-hover px-2 text-12 font-medium text-body";


/** A list or table that scrolls inside itself when long, and is no taller than its rows when
 *  short. Callers add tabIndex={0}, role="region" and an aria-label, so a keyboard can scroll it. */
export const FRAME = "max-h-80 overflow-auto border-y border-line";

/** The fields of one way on the lookup page, shown only while it is the chosen one. */
export const STRIP = "area-strip flex flex-wrap items-end gap-3 px-6 pb-3";

/** A refusal or failure, wherever it shows (review P5D-6). */
export const ERROR = "text-13 text-error";

/** A lookup's refusal or failure, on the status line under the strip. */
export const STATUS = `area-status self-center px-6 ${ERROR}`;

export const SEGMENTED = "inline-flex flex-wrap gap-0.5 rounded-control border border-line p-0.5";

export const SEGMENTED_OPTION =
  `inline-flex h-control-xs cursor-pointer items-center gap-1.5 rounded-tip px-3 text-13 text-muted transition hover:text-ink ${CHOSEN} has-focus-visible:outline-2 has-focus-visible:outline-accent`;
