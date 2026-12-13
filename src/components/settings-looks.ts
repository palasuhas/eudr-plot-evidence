/**
 * PURPOSE
 *
 *   Every row of the Settings page reads the same way: what the setting is on the left, its button
 *   on the right, all buttons one width in one column. On a narrow page each row stacks, the button
 *   under its words. Settings and the change-password form both draw rows, so the look lives here.
 *
 * SUMMARY
 *
 *   - ROW: the two-column row; ACTION: the button in it, one size for every action.
 *   - STACKED: what a row's button or switch does once the row stacks.
 *   - The stacking follows the Settings page's own width, as in the Settings window, not the
 *     screen's.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Settings.tsx marks its page `@container/settings`; the `@max-[27rem]/settings:` classes here
 *   read that container. The button column is 13.5rem, the width the longest button needs. A plain
 *   module, not a component file: Settings.tsx runs on the server and ChangePassword.tsx in the
 *   browser, and both import it.
 *
 * → ./Settings.tsx, ./ChangePassword.tsx, ./ui.ts
 * → ../../scripts/settings-layout-browser.mjs
 */
import { GREY_SM } from "./ui";

/** A row's button or switch once the row stacks: no wider than the column it had, at the left. */
export const STACKED = "@max-[27rem]/settings:w-[min(100%,13.5rem)] @max-[27rem]/settings:justify-self-start";

export const ROW =
  "grid grid-cols-[minmax(0,1fr)_13.5rem] items-center gap-x-5 gap-y-3 text-13 *:min-w-0 @max-[27rem]/settings:grid-cols-1 @max-[27rem]/settings:gap-2";

/** One size for every action button, the main button's height. */
export const ACTION_SIZE = "min-h-control justify-center whitespace-nowrap";

/** A row's action: the grey button, filling the button column. */
export const ACTION = `${GREY_SM} ${ACTION_SIZE} w-full ${STACKED}`;
