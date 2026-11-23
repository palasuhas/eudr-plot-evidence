# Plan 12: a lookup that fits, tasks

*Written 2026-11-23. Plan: [lookup-fit.md](lookup-fit.md). The argument for every choice below is there.*

**Purpose.** Turn the owner's thirteen lookup points of 2026-11-23 into ten tasks, each checkable on
its own.

**Summary.** Written, not started. The owner gives the go before any task begins.

**Branches.** `plan/lookup-fit` off `main`. Each task is `task/lookup-fit/<n>-<slug>` off the plan
branch, in a worktree of its own, merged back when its done line is true; the `sp-land-a-task`
skill lands each. Merge `main` into the plan branch at the start of each task.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Help line width | not started | — |
| 2 | Swap works | not started | — |
| 3 | Map controls in every mode | not started | — |
| 4 | Drawing bar without its panel | blocked by 3 | — |
| 5 | Input row beside a result | not started | — |
| 6 | Window titles in the corner row | not started | — |
| 7 | One row of result actions | blocked by 6 | — |
| 8 | Result fits at 1366×768 | blocked by 6, 7 | — |
| 9 | Scroll to pictures or summary | blocked by 7 | — |
| 10 | Review and deliver | blocked by 1–9 | — |

## Progress notes

None yet.

## Tasks

Every task leaves a runnable check (`scripts/*.test.mjs`, or a `scripts/*-browser.mjs` run in a
sealed headless Chrome over a fresh production build), shows it failing without the change where
that can be shown, and passes `npm test`, lint and the type check. Each look is checked in all four
palettes, light and dark, at 1366×768 and 1440×900.

### 1. Help line width

P12-1.

**Done when** on the start page, under both Coordinates and File upload, the help line is wider
than the method switch and no wider than the input card, centred and wrapped onto balanced lines, at
1024, 1366 and 1920 pixels wide; `lookup-start-browser` measures the three widths.

**Blocked by** nothing.

### 2. Swap works

P12-2.

**Done when** a browser check reproduces the owner's fault (pressing Swap on the three-corner
example, on the start page and beside a result) and names its cause in this task's note; after the
fix, Swap turns the pairs on the map and in the lookup sent, a second press turns them back, and
Look up sends the swapped place; the check fails on the unfixed build and passes on the fixed one;
the fix sits where every caller passes through.

**Blocked by** nothing.

### 3. Map controls in every mode

P12-3, P12-4, P12-6, P12-13.

**Done when** the forest layer button and the locate button keep their solid background on hover;
the zoom buttons, the zoom bar, the credit box and its i take the palette's surface, edge and ink
in light and dark, with icons that meet 3 to 1 against their background; the i stays in the map's
bottom-right corner, closed and opened; the opened credit stops short of the drawing bar and the
zoom column and wraps instead; `map-controls-browser` checks each of these, including the hover
colour, in all four palettes and both modes.

**Blocked by** nothing.

### 4. Drawing bar without its panel

P12-9, P12D-1.

**Done when** the drawing bar has no outer panel; Outline and Circle keep their box; Undo, Clear
and the i each have a small backing of the same surface and stay readable over the map's forest
layer and over bare map in both modes; a press on any of them places no corner and does not pan
the map; `drawing-tools-browser` passes, with a step for the missing panel and the backings.

**Blocked by** 3, which edits the same rules near the drawing bar.

### 5. Input row beside a result

P12-5.

**Done when** beside a result, under Coordinates, the box is two lines high and takes the row's
spare width, the radius sits on its right, and Swap and Look up sit under the radius; under File
upload the box is the same, with Choose file and Look up in the right column at the box's bottom
edge; the owner has seen a screenshot of the file layout and said yes (plan, open question 2);
the row still fits a map column of 30rem without spilling; `lookup-box-browser` measures the
boxes' positions; the start page's card is unchanged.

**Blocked by** nothing.

### 6. Window titles in the corner row

P12-12.

**Done when** `PaneBody` (`src/components/Workspace.tsx`) draws a title at the left of its button
row; the plot result shows "Plot evidence" there and no longer in its body; the spot result, a
saved plot and both phone sheets show their titles there; the minimised card's title is the same
element; screen readers still find each window by its heading; `chat-button-browser` or a new
check confirms the title and the buttons share one line in each window.

**Blocked by** nothing.

### 7. One row of result actions

P12-11, P12D-2, P12D-4.

**Done when** the result's footer holds, in one row at 1366×768: Satellite pictures as the filled
main button with icon and word, Summarise as a second button with icon and word, Print and Save as
icon-only second buttons with tooltips and accessible names; Satellite pictures and Print are gone
from the result's body; there is no chat button until a summary exists, when Summarise turns into
Chat more; the pictures and the printed sheet still work from their new place; the decision is
written into [`screens.md`](../../decisions/screens.md), naming that it reverses the PR #50 review's
M2; `result-actions-browser` and `chat-button-browser` are updated and pass.

**Blocked by** 6.

### 8. Result fits at 1366×768

P12-7, P12-10, P12D-3.

**Done when** this task's note lists every sentence and i button on the plot result, the spot
result and a saved plot, with what each repeats; the owner has chosen which go; those are cut and
nothing else is; a plot result with five years of loss shows without a scroll bar in its body at
1366×768 and 1440×900, signed in and out, before Satellite pictures or Summarise is pressed; a
browser check measures that the body does not scroll at those sizes.

**Blocked by** 6 and 7.

### 9. Scroll to pictures or summary

P12-8.

**Done when** pressing Satellite pictures, or Summarise, scrolls the result's body so what arrived
is in view once it has arrived; under reduced motion it jumps instead of sliding; focus stays on
the pressed button; a second press of a button whose content is already showing does not scroll; a
browser check covers both buttons, with Summarise against a fixture, not a live AI.

**Blocked by** 7.

### 10. Review and deliver

**Done when** the whole plan branch has a diff review, `/code-review` and the Next.js security
scan, with findings fixed or ruled on by the owner; every browser check named above passes on one
fresh production build of the plan branch's head; screenshots of the start page, the result, the
drawing bar and the map controls in dark and light are shown to the owner; `docs/status.md` and the
plans index are updated; a pull request is open against `main`.

**Blocked by** 1 to 9.
