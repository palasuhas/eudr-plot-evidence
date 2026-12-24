/**
 * PURPOSE
 *
 *   Every row of the Settings page reads the same way: what the setting is on the left, its
 *   control at the right, sized to its own words. On a narrow page each row stacks, the control
 *   under its words. Settings and the change-password form both draw rows, so the look lives here.
 *
 * SUMMARY
 *
 *   - ROW: the two-column row. PLACE: where a row's control sits, at the right, or at the left once
 *     the row stacks.
 *   - ROW_NAME and ROW_ICON: a row's icon and words, on the left.
 *   - ACTION: a button, for a row that does something (change the password, sign out), and Sign in,
 *     a guest's main action here. ROW_LINK: a plain link, for a row that only opens another page
 *     (owner, 2026-12-13: not every link needs a button); ROW_LINK_DELETE, in the error colour,
 *     for Delete account.
 *   - No control is stretched to a common width (owner, 2026-12-13, reversing plan 11's one
 *     column of equal buttons).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Settings.tsx marks its page `@container/settings`; the `@max-[27rem]/settings:` classes here
 *   read that container, so the stacking follows the page's own width, as in the Settings window,
 *   not the screen's. A plain module, not a component file: Settings.tsx runs on the server and
 *   ChangePassword.tsx in the browser, and both import it.
 *
 * → ./Settings.tsx, ./ChangePassword.tsx, ./ThemeToggle.tsx, ./ui.ts
 * → ../../scripts/settings-layout-browser.mjs
 */
import { GREY, LINK, LINK_DELETE } from "./ui";

/** A row's control: at the right, or at the left under its words once the row stacks. */
export const PLACE = "justify-self-end @max-[27rem]/settings:justify-self-start";

export const ROW =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-3 text-13 *:min-w-0 @max-[27rem]/settings:grid-cols-1 @max-[27rem]/settings:gap-2";

/** A row's name: its icon, then its words. The icon stands in a column as wide as the first row's
 *  round initial, so every row's words start on one line (owner, 2026-12-24). */
export const ROW_NAME = "flex min-w-0 items-center gap-3";
export const ROW_ICON = "grid w-10 shrink-0 place-items-center text-muted";

/** A row's button: the grey button, sized to its words. */
export const ACTION = `${GREY} whitespace-nowrap ${PLACE}`;

/** A row that only opens another page: a plain link, above its line of detail, so it needs no
 *  place in a row (review PR72-R3). */
export const ROW_LINK = `${LINK} text-13`;
export const ROW_LINK_DELETE = `${LINK_DELETE} text-13`;
