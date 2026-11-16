# Plan 5: the interface, tasks

*Written 2026-11-16. Plan: [`interface.md`](interface.md). The argument for every choice below is there.*

**Purpose.** These are the steps from today's page of stacked cards to one workspace with a look of
its own, checked on a phone, by keyboard and for contrast.

**Summary.** Written 2026-11-16, not yet approved, nothing started. Task 1 can start at once. Tasks
2 to 9 wait for plan 4's task 19, everything on a preview; plan 4's task list names this dependency
once the owner approves this plan. Task 9 takes over plan 4's task 20. The plan's open questions on
green and the gradient are answered inside task 1.

**Branches.** `plan/interface` off `main`. Each task is `task/interface/<n>-<slug>` off the plan
branch, and is merged back when its *done when* line is true. At the start of each task, `main` is
merged into the plan branch.

**New packages.** None. A task that finds it needs one stops and asks the owner.

## Progress

| # | Task | Status | Landed | Not verified |
| --- | --- | --- | --- | --- |
| 1 | Photographs and the measured palette | not started | — | — |
| 2 | Tokens, typeface and the two checks | blocked by 1 and plan 4's task 19 | — | — |
| 3 | The frame and the shared controls | blocked by 2 | — | — |
| 4 | The lookup workspace | blocked by 3 | — | — |
| 5 | The file check page | blocked by 3 | — | — |
| 6 | Saved plots, sign-in and the reading pages | blocked by 3 | — | — |
| 7 | The phone layout | blocked by 4, 5, 6 | — | — |
| 8 | Motion | blocked by 4, 5, 6 | — | — |
| 9 | The review of the interface | blocked by 7, 8 | — | — |

## Tasks

### 1. Photographs and the measured palette

The palette is taken from pictures, not from memory. **Done when** three to five photographs of
pistachios, each under a licence that allows this use, are in `docs/reference/Pistachio references/`
with a README naming each one's source, author and licence. A script kept beside them reads each
photo and reports its main colours and the share of the picture each covers, and its output is
saved there. A page of swatches shows the owner, in light and dark: the four layers, ink, muted,
the accent plum, brown, the error colour, green in the places the owner allows it, the main button
with its gradient, and each colour's share of a sample screen. Every text pairing on the page is
at or above 4.5 to 1, both ends of the gradient included, worked out by code. The owner has
answered the plan's open questions on green, the gradient's two colours and amber, and has approved
the values; the answers are recorded in the plan under a dated heading.

**Blocked by** nothing.

**The approval is the owner's.**

### 2. Tokens, typeface and the two checks

Every later screen is built from named values, so they come first. **Done when**
`src/app/globals.css` holds task 1's colours for both modes, the six type sizes with their line
heights, the three control heights, the radii, and the four motion lengths with their curve, and no
component file holds a colour or a duration written as a literal. Public Sans is loaded through
`next/font` in three weights and no request for a font leaves the app's own address, shown by the
browser check that already lists requests. `scripts/contrast.test.mjs` passes on the new values in
both modes and holds the step direction of every layer. `scripts/pending/motion.test.mjs` is back in
`scripts/`, configured from the new tokens, and passes; `scripts/pending/README.md` says so. A new
check fails when a result line, a number in a result or "Not available" carries any colour class but
ink or muted, and is seen failing on a planted one.

**Blocked by** 1, and plan 4's task 19.

### 3. The frame and the shared controls

One frame holds every page. **Done when** every page renders inside a rail and a pane, the rail
lists the four pages with the current one marked, and the theme switch and account sit at its foot.
The window itself does not scroll at 1440 by 900: the pane does. One file holds the shared class
strings for the filled button, the outline button, the grey button, the quiet link, a field, a
field label, a chip and a segmented control, and one file holds the icons, drawn at 16 pixels in
the inherited colour. Each page has at most one filled button. Every control shows a focus ring by
keyboard, and the rail is reachable and usable by keyboard alone. `scripts/shell-browser.mjs` is
updated and passes in a sealed headless Chrome on a production build.

**Blocked by** 2.

### 4. The lookup workspace

The app's main screen. **Done when** the home page shows one segmented control with the ways to give
a plot, the fields for the chosen way, the map, and one "Look up" button. A result opens in a pane
beside the map that scrolls by itself while the map stays in view, and closing it gives the map the
room back. The result shows the same sentences, labels, sources and order as before this task: a
check compares the text of a known plot's result before and after. Nothing above the result moves
when it arrives. Field labels are muted, table headers are not bold, and no card sits inside a
card. The page title has one plain sentence under it, read by the owner. `scripts/plot-browser.mjs`,
`scripts/map-browser.mjs` and `scripts/lookup-browser.mjs` are updated and pass, and the evidence
sheet still prints the result alone.

**Blocked by** 3.

### 5. The file check page

**Done when** *Check a plot file* is a page of its own with two sections split by a hairline: the
file above, the faults below. The fault count is a chip on the faults section's header. The list of
faults, the corrections and the whole-file lookup's table each scroll inside their own frame when
long, with the table's header pinned. A file with no fault and a file with many are both shown in
the task's row as screenshots. `scripts/file-check-browser.mjs` and `scripts/plot-queue-browser.mjs`
are updated and pass.

**Blocked by** 3.

### 6. Saved plots, sign-in and the reading pages

**Done when** *Saved plots* lists plots in a table-shaped list that scrolls inside its frame and
opens a plot's dated result in the lookup's reading pane. A signed-out visitor sees one sentence
and a sign-in link there, not an empty table. Sign-in, sign-up, the account page, *Sources and
method* and the privacy page use the shared controls, with reading text capped near 70 characters a
line. Every AI text keeps its visible "AI-generated" label. The browser checks plan 4 wrote for
these pages are updated and pass.

**Blocked by** 3.

### 7. The phone layout

**Done when**, at 390 wide, the rail is a drawer behind a menu button, the result opens as a sheet
from the bottom edge over the map and can be dismissed, tables turn into one card per row or scroll
sideways inside their own frame, every type step and control is one step larger than on a desktop,
no button spans the full width, and every pressable thing is at least 44 pixels tall. No page
scrolls sideways at 390, 768, 900 or 1440 wide, shown by a sealed headless Chrome on a production
build. The check opens a real 390-wide window rather than a device emulation, because of the doubt
recorded in `docs/status.md` about earlier phone-width checks.

**Blocked by** 4, 5, 6.

### 8. Motion

**Done when** a hover, a press, a pane or sheet arriving and leaving, and a page change each use one
of the four lengths and the one curve; the pane and the sheet slide, and nothing crossfades or
loops. With reduced motion asked for, nothing travels. `scripts/motion.test.mjs` passes. The task's
row says which moves were watched in a browser by a person and which were not.

**Blocked by** 4, 5, 6.

### 9. The review of the interface

This is plan 4's task 20, done on the new screens. **Done when** the `web-design-guidelines` review
has run over every page, the contrast check passes in both modes, every page has been used by
keyboard alone and at 400, 900 and 1440 wide in a sealed headless Chrome with no sideways scroll,
and a fresh reader shown each page for five seconds can say what it is for and what to do next,
recorded before and after as Odyss's UX pass did. Screenshots of every page in both modes at 1440
and 390 are in `docs/screenshots/`, taken from a fresh production build and naming its commit. The
findings fixed and the ones left by choice are in this task's row, and the owner has looked at the
live preview.

**Blocked by** 7, 8.

**The last look is the owner's.**
