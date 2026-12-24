/**
 * PURPOSE
 *
 *   Every page but the lookup shares one frame and one title, so a page's title sits at one spot
 *   and holds still as one page slides in after another (owner, 2026-11-21, after Odyss's "a
 *   title holds still"). The looks that several pages share live here; a page's own looks sit at
 *   the top of its file.
 *
 * SUMMARY
 *
 *   - PAGE: one width (1280 at most), one gutter (40, 24 on a phone) and one top for every page.
 *     The title is 32 pixels at weight 700, a step down on a phone; a section's and a card's
 *     titles are 17 at 600, unless a title sets its own.
 *   - HEADING: the title and its one line, left-aligned at the frame's edge, clear of the theme
 *     switch in the corner.
 *   - READING_PAGE: a reading page narrows its text, never the frame, so its title does not move.
 *   - NOTICE: the one empty or signed-out state, an icon in the colour of its words and one
 *     sentence. BACK_LINK: a back link above a title, in the frame's top margin.
 *   - ILLUSTRATION and CAPTION: a source's photograph and its "Illustration" mark.
 *   - ICON_BOX: the box an icon sits in beside its words, on About and Next steps.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   PAGE names its container `editorial`, so a page's grids fold by the page's own width
 *   (`@max-[39rem]/editorial:`), not the window's, since the sidebar takes part of the window.
 *   Its `[:where(&)_h2]` rules reach every title on the page, as `.page h2` did in the style file
 *   this replaced (plan 14, task 7), but only as a fallback: they compile to `:where(.cls) h2`,
 *   which weighs less than any one class, so a title's own size, weight, line height or letter
 *   spacing wins without a `!`. Written `[&_h2]`, they beat a title's own `text-15` and drew it at
 *   17 (review of plan 14). The line height rides on the size (`text-17/[1.3]`) rather than a
 *   `leading-` class, because a `leading-` class also sets `--tw-leading`, which every size class
 *   reads first: a title that set only its size would still take the frame's line height (review
 *   PR75-R1). Every value is on the scale.
 *
 * → ../../docs/decisions/screens.md#every-page-title-sits-at-one-spot
 * → ../../docs/decisions/screens.md#one-scale-for-type-corners-gaps-weights-colours-and-shadows
 */

export const PAGE =
  "@container/editorial mx-auto w-full max-w-[80rem] px-10 pt-8 pb-12 text-ink max-md:px-6 max-md:pt-6 max-md:pb-10 " +
  "[:where(&)_h1]:text-32/[1.15] [:where(&)_h1]:font-bold [:where(&)_h1]:tracking-[-.042em] max-md:[:where(&)_h1]:text-24/[1.15] " +
  "[:where(&)_:is(h2,h3)]:font-semibold [:where(&)_:is(h2,h3)]:tracking-[-.025em] [:where(&)_:is(h2,h3)]:text-pretty " +
  "[:where(&)_h2]:text-17/[1.3] [:where(&)_h3]:text-17/[1.32]";

export const HEADING =
  "mb-6 pr-16 text-balance max-md:mb-5 max-md:pr-0 [&>p]:mt-2 [&>p]:max-w-[65ch] [&>p]:text-body [&>p]:text-pretty";

export const READING_PAGE = "[&>:not(header)]:max-w-[76ch]";

/** A section's title on a reading page, kept in view when its link in the contents is followed. */
export const SUBHEAD = "mb-4 scroll-mt-4";

export const NOTICE = "max-w-[65ch] py-2 wrap-anywhere text-body";

/** The notice with an icon before its sentence. */
export const NOTICE_ICON = `${NOTICE} flex items-center gap-3 [&>svg]:size-5 [&>svg]:flex-none [&>svg]:text-muted`;

export const BACK_LINK = "-mt-5 mb-1 inline-flex items-center gap-1 text-13";

export const ILLUSTRATION =
  "relative overflow-hidden rounded-control [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover";

/** An icon's box beside its words (About, Next steps): 40 wide, the icon 21 and in the body's
 *  colour, held in the middle of the box's height. Each page sets the height and whether the icon
 *  sits in the middle of the width or at its start (review DS10-R6). */
export const ICON_BOX = "inline-grid w-10 shrink-0 items-center text-body [&_svg]:size-[1.3rem]";

export const CAPTION =
  "absolute bottom-1.5 left-1.5 rounded-tip bg-surface px-1.5 py-0.5 text-12 leading-[1.45] text-ink";

