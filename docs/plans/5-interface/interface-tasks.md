# Plan 5: the interface, tasks

*Written 2026-11-16 and revised the same day. Plan: [`interface.md`](interface.md). The argument for
every choice below is there.*

**Purpose.** These are the steps from today's page of stacked cards to one workspace with a look of
its own, checked on a phone, by keyboard and for contrast.

**Summary.** Tasks 1 to 5, 7 and 8 were built by an unattended run on 2026-11-16, with the
wrap-up review's and the PR review's fixes after them, and merged into `main` through PR #5 at
`27c2bb3` the same day; the owner approved the palette and the new
words in chat the same day (Q1 to Q12). Task 6 was waiting for plan 4's sign-in and saved plots, which reached `main` by PR #9 at `4201094`
on 2026-11-19. Task 9,
which took over plan 4's task 20, was struck on 2026-11-16: plan 6's task 16 is the one review. The owner has not approved the plan as a whole. The values each task builds to are in
[`odyss-design.md`](odyss-design.md), and each library verdict is in [`libraries.md`](libraries.md).

**Branches.** `plan/interface` off `main`. Each task is `task/interface/<n>-<slug>` off the plan
branch, and is merged back when its *done when* line is true. At the start of each task, `main` is
merged into the plan branch.

**New packages.** None that ships to a visitor. One for development only, `axe-core`, arrives with
task 9 if it passes plan 3's five checks (an open-source licence that allows this use, active
maintenance by a known publisher, no high or critical `npm audit` issue, no install script, an exact
version pinned in the lockfile) and gets an entry in `docs/decisions/code.md`. A task that finds it
needs any other package stops and asks the owner.

**Reused from Odyss.** Read from Odyss's private repository on GitHub, as plan 2 set, and adapted, never
copied whole: the shared-style file's shape (`src/components/ui.ts`), the icon drawing function
(`src/components/icons.tsx`), the note and tooltip (`Popover.tsx`, `Tooltip.tsx`), the exit helper
(`useExit.ts`), the page-transition file and link (`src/lib/transition.ts`, `MoveLink.tsx`), the
keyboard-only focus script, and the two checks (`scripts/contrast.test.mjs`,
`scripts/motion.test.mjs`). Each task that brings one in names it in its row.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Photographs and the measured palette | done, merged into main (PR #5); palette approved by the owner | a real screen; whether the swatches were opened |
| 2 | Tokens, typeface and the two checks | done, merged into main (PR #5) | a person looking; phone sizes |
| 3 | The frame and the shared controls | done, merged into main (PR #5) | a person; a screen reader |
| 4 | The lookup workspace | done, merged into main (PR #5); words approved by the owner | a person drawing by hand |
| 5 | The file check page | done, merged into main (PR #5); words approved by the owner | dark mode; long lists scrolled by hand |
| 6 | Saved plots, sign-in and the reading pages | done, merged (PR #12, `9c269b4`), as plan 6's task 10 | new words; a screen reader; see plan 6's task 10 |
| 7 | The phone layout | done, merged into main (PR #5) | a real phone; dark mode at 390 |
| 8 | Motion | done, merged into main (PR #5) | no move watched by a person |
| 9 | The review of the interface | struck by the owner for plan 6's task 16 | — |

## Progress notes

*Each task's full record, moved here from the table on 2026-11-19 word for word, so the table stays a glance (owner, 2026-11-19).*

### Task 1: Photographs and the measured palette

- **Status:** done, merged into main through PR #5 (`27c2bb3`); palette approved by the owner
- **Landed:** 2026-11-16
- **Not verified:** The values were approved in chat on 2026-11-16, choosing from Claude's written description of each option; whether the owner opened the swatch page is not recorded; the answers are under a dated heading in [`interface-questions.md`](interface-questions.md#the-owners-answers-2026-11-16). Q1 to Q5 were first answered without the owner. Five photos from Wikimedia Commons, two CC0 and three public domain, each licence read from Commons's own record. Measured by `measure.mjs` and derived by `palette.mjs`, both run in a sealed headless Chrome; 82 pairings all clear their floors by code. Only Claude looked at `swatches.png`. Not tried: Unsplash, colour profiles, a real screen's rendering of the colours. The photos show no violet, so the accent is rose-mauve (Q5).

### Task 2: Tokens, typeface and the two checks

- **Status:** done, merged into main through PR #5 (`27c2bb3`)
- **Landed:** 2026-11-16
- **Not verified:** Built on task 1's palette, then not yet approved (Q6); the owner approved it on 2026-11-16. Public Sans is one variable file, not three weight files; the app sets 400, 600 and 700. `scripts/font-browser.mjs` showed in a sealed headless Chrome on a local production build that the font came from the app's own address and that tabular digits are one width ([screenshot](screenshots/task-2-digits.png)); the build machine still fetches it from Google. The contrast, motion and result-colour checks each failed on a planted value and passed on the real one. The plot outline reads the accent once when the map loads, so a theme change shows it after a reload. The shell, CSP, map, lookup, file-check, evidence-sheet and plot-queue browser checks pass; `plot-browser.mjs` times out after its satellite step, and does the same on the code before this task, so it is not this task's (it needs `--import ./scripts/bundler-resolve.mjs`, as does `lookup-browser.mjs`). Not tried: a person looking at the restyled pages; the phone sizes in a browser; the file-check fault list, which the result-colour check deliberately leaves out.

### Task 3: The frame and the shared controls

- **Status:** done, merged into main through PR #5 (`27c2bb3`); the question dialog waits for task 6
- **Landed:** 2026-11-16
- **Not verified:** Q7 to Q9 answered without the owner: Saved plots and the account are not in the rail yet, and the question dialog is not built, so that part of the "done when" is not true. `scripts/shell-browser.mjs` passes in a sealed headless Chrome on a local production build: the frame on /, /check and /method, the current page marked in ink, the window still at 1440 by 900, at most one filled button a page, the rail by Tab, a glyph's name on keyboard focus, the note opening inside the window and closing on Escape. The file check moved to `/check` so the rail has its page; its two browser checks now open it there and pass, as do the CSP, map, lookup and evidence-sheet checks. A glyph's name shows above it, not below as Odyss has it, so a hidden one cannot make the window scroll. The note is placed by a few lines of script, not CSS anchor positioning. Screenshots: [home light](screenshots/task-3-home-light-1440.png), [home dark](screenshots/task-3-home-dark-1440.png), [check](screenshots/task-3-check-light-1440.png), [method](screenshots/task-3-method-light-1440.png). Not tried: a person using it, a screen reader, the rail at phone width beyond "no sideways scroll", a press outside the note.

### Task 4: The lookup workspace

- **Status:** done, merged into main through PR #5 (`27c2bb3`); its words approved by the owner (Q10)
- **Landed:** 2026-11-16
- **Not verified:** The title, sentence and labels were written without the owner (Q10). `scripts/result-text-browser.mjs` looked up a circle, a spot and a country before and after the change: every letter of each result matches, it failed on a planted changed word, and it shows that nothing above a result moved, the pane scrolls by itself, and closing it widened the map from 816 to 1216 pixels. The map, plot, lookup, evidence-sheet, file-check, plot-queue, CSP and shell checks pass in a sealed headless Chrome on a local production build; the plot check now runs to its end. Screenshots: before, [light](screenshots/task-3-home-light-1440.png) and [dark](screenshots/task-3-home-dark-1440.png); after, [light](screenshots/task-4-home-light-1440.png) and [dark](screenshots/task-4-home-dark-1440.png). Not tried: a person drawing a plot by hand; a circle given by numbers is still not drawn on the map, as before; the pane at widths between 768 and 1280; a screen reader on the way choice.

### Task 5: The file check page

- **Status:** done, merged into main through PR #5 (`27c2bb3`); its words approved by the owner (Q11); the chip now counts places to fix (P5R-6)
- **Landed:** 2026-11-16
- **Not verified:** Q11 answered without the owner. `scripts/file-check-browser.mjs` passes in a sealed headless Chrome on a local production build: two sections split by a 1-pixel hairline 16 pixels from each, the chip reading 0 faults and then 30 faults in view, and a 30-plot list scrolling in its own frame that Tab reaches; `plot-queue-browser.mjs` passes. Screenshots: [no fault](screenshots/task-5-no-fault-light-1440.png), [thirty faults](screenshots/task-5-thirty-faults-light-1440.png). Not tried: the whole-file table's pinned header with enough rows to scroll (the check has four), the corrections list long enough to scroll, scrolling a frame with the arrow keys by hand, dark mode.

### Task 6: Saved plots, sign-in and the reading pages

- **Status:** done, merged into `main` through PR #12 at `9c269b4` (2026-11-19), built as plan 6's task 10
- **Landed:** 2026-11-19
- **Not verified:** Built with [plan 6's task 10](../6-redesign/redesign-tasks.md#task-10-saved-plots-and-sign-in-with-plan-5s-task-6), which covers the same screens (owner, 2026-11-19); its record is there. Every *done when* point is built and checked in a sealed headless Chrome: the table that scrolls in its frame and opens a plot in the reading pane, one sentence and a sign-in link when signed out, the shared controls, reading text near 70 characters, Delete asking in the app's own dialog with Cancel first and focused, every AI text's label kept, a wrong address inside the frame with one grey button home, and plan 4's browser checks updated and passing. Not verified: the new words (not yet approved by the owner), a screen reader, a real phone, `preview-browser.mjs` (needs a preview).

### Task 7: The phone layout

- **Status:** done, merged into main through PR #5 (`27c2bb3`)
- **Landed:** 2026-11-16
- **Not verified:** `scripts/phone-browser.mjs` passes in a sealed headless Chrome started 390 wide, with no phone emulation, on a local production build: no page scrolls sideways at 390, 768, 900 or 1440; the drawer opens from the menu button and closes on Escape and on choosing a page; the menu button is 36 and the main button 40 tall; no button spans the width; a spot's result opens as a sheet on the bottom edge and closes by Escape, its button and a tap above it. The shell, map, result-text, lookup, plot, file-check, plot-queue, evidence-sheet and CSP checks still pass. The sheet is modal, so the map cannot be moved while it is open. Screenshots: [drawer](screenshots/task-7-drawer-light-390.png), [sheet](screenshots/task-7-sheet-light-390.png), [check page](screenshots/task-7-check-light-390.png). Not tried: 44-pixel touch targets (buttons are 40 tall, glyphs 36), a real phone, the widths between 391 and 767, a touch gesture, printing an evidence sheet from the phone's sheet, dark mode at 390.

### Task 8: Motion

- **Status:** done, merged into main through PR #5 (`27c2bb3`)
- **Landed:** 2026-11-16
- **Not verified:** Q12 answered without the owner. **No move was watched by a person**; every one was measured by machine. `scripts/motion-browser.mjs` passes in a sealed headless Chrome on a local production build: a page change down the rail slides in from the right and up it from the left, the old page fading over 160 and the new arriving over 240 while the rail's images do not move; the theme crossfades over 480; a note arrives over 240 and leaves over 160; the phone drawer slides over 480 with no fade; a hover takes 120; with reduced motion no page transition starts and lengths are 0.01 ms. `scripts/motion.test.mjs` passes, failed on a planted fifth length in task 2, and now also fails if a view transition starts outside `src/lib/transition.ts`. The result pane closes by running the one entrance backwards (`animate-sink`), the same keyframe. The tooltip fades over 240 and 160 as this task says, where Odyss used 120 both ways. Not measured by a check: the dialog's 98% growth and its backdrop's fade, the sheet's slide, the pane's opening; the browser's back and forward buttons do not slide.

### Task 9: The review of the interface

- **Status:** struck 2026-11-16 by the owner: [plan 6](../6-redesign/redesign-tasks.md)'s task 16 is the one review, done after the redesign (P6D-16)

## Tasks

### 1. Photographs and the measured palette

The palette is taken from pictures, not from memory. **Done when** three to five photographs of
pistachios are in `docs/reference/Pistachio references/`, taken from Wikimedia Commons first and
Unsplash second, public-domain or CC0 where possible, with a README naming each one's title,
author, source address, licence and its link, and whether the copy was changed. A script kept
beside them reads each photo's pixels through a sealed headless Chrome canvas, groups them, and
reports the main colours and the share of the picture each covers; its output is saved there. A
page of swatches shows the owner, in light and dark:

- the four layers, ink, body, muted and faint text, the accent plum, brown and the error colour;
- a card drawn both ways in light mode, darker than the page as the convention says and white as
  Odyss has it;
- green in each place Claude recommends allowing it, and nowhere else;
- the main button with its gradient, at rest, hovered and disabled, beside an outline button and a
  grey one;
- each colour's share of a sample screen beside its share of the photographs.

Every text pairing on the page is at or above 4.5 to 1 on every layer it sits on, both ends of the
gradient included, and each layer is at least 1.05 from the one under it in the right direction,
all worked out by code. The owner has answered the plan's open questions on light-mode layers,
green, the gradient's two colours and amber, and has approved the values; the answers are recorded
in the plan under a dated heading.

**Blocked by** nothing.

**The approval is the owner's.**

### 2. Tokens, typeface and the two checks

Every later screen is built from named values, so they come first. **Done when**
`src/app/globals.css` holds, for both modes:

- task 1's colours: four layers, four text tiers, a hairline and a stronger outline, the accent with
  its soft tint and the colour for text on it, the error colour, and the shadow and rim for a card
  and for a floating thing, with no shadow in dark mode;
- six type sizes, 32, 24, 17, 15, 13 and 12, each with its line height, and Tailwind's own sizes
  switched off so a seventh cannot be typed; the phone's sizes one step up under 768 wide;
- three control heights, 36, 32 and 28, and corners at a quarter of the height: 8 for a control, 12
  for a panel, 6 for a tooltip;
- four motion lengths, 120, 240, 160 and 480 ms, two curves, and one entrance keyframe.

No component file holds a colour, a size or a duration written as a literal. Public Sans is loaded
through `next/font` in three weights, no request for a font leaves the app's own address, and a
column of figures set in it lines up digit under digit in a sealed headless Chrome, shown by a
screenshot in this task's row. `scripts/contrast.test.mjs` holds every pair to Odyss's floors (text
4.5, a missing value or glyph 3, a layer 1.05, a state 1.1 and in the right direction, a hairline
1.12), plus two of this plan's own: white text at 4.5 on both ends of the gradient, and a field's
outline at 3 to 1. It also fails if the two copies of the dark values differ.
`scripts/pending/motion.test.mjs` is back in `scripts/`, configured from the new tokens, and passes;
`scripts/pending/README.md` says so. A new check fails when a result line, a number in a result or
"Not available" carries any colour class but ink, body, muted or faint, and is seen failing on a
planted one.

**Blocked by** 1. It also waited for PR #4, merged on 2026-11-16.

### 3. The frame and the shared controls

One frame holds every page. **Done when** every page renders inside a rail and a pane. The rail
lists the four pages, each with an icon and the current one marked as every chosen thing is, the
next layer up and a medium weight, never by the accent (owner, 2026-11-16, P5D-5); the theme switch and account sit at its foot. The theme switch offers
light, system and dark, stores nothing for system, and shows its choice before the first paint, as
it does today. The window itself does not scroll at 1440 by 900: the pane does, and every child of
the pane says whether it may shrink. One file holds the shared class strings:

- the filled button, the outline button with the accent edge, the grey boxed button, bare words that
  underline on hover, and a 32-pixel glyph button; each with its hover, its press to 98%, its
  disabled look and the hand cursor on the string, and no width;
- a field with its focus border, a small muted label above it, and a bare field for a list;
- a chip, a grey badge, and a segmented control built on radio buttons.

One file holds the icons, drawn on a 24 grid with one stroke width, no fill, in the colour of their
words. A glyph-only control carries a name for screen readers and a small tooltip that shows on
hover and on keyboard focus and never takes focus. A note opens below what was pressed, as a
browser pop-over, stays inside the window, and closes on Escape or a press elsewhere. A question is
the browser's dialog, with the safe answer first. The focus ring shows only while the keyboard is in
use. Each page has at most one filled button. The rail is reachable and usable by keyboard alone.
`scripts/shell-browser.mjs` is updated and passes in a sealed headless Chrome on a production build.

**Blocked by** 2.

### 4. The lookup workspace

The app's main screen. **Done when** the home page shows one segmented control with the ways to give
a plot, the fields for the chosen way, the map, and one "Look up" button. A result opens in a pane
beside the map that scrolls by itself while the map stays in view, and closing it gives the map the
room back. The result shows the same sentences, labels, sources and order as before this task: a
check compares the text of a known plot's result before and after. Nothing above the result moves
when it arrives. Field labels are muted; the yearly table has hairlines, no stripes, a header in
ordinary weight and right-aligned numbers; no card sits inside a card; "Not available" is grey text.
While a lookup runs, the button's words change in a reserved space so its width never moves, as the
existing waiting helper does. The plot's outline on the map takes the accent. The page title has one
plain sentence under it, read by the owner. `scripts/plot-browser.mjs`, `scripts/map-browser.mjs`
and `scripts/lookup-browser.mjs` are updated and pass, and the evidence sheet still prints the
result alone. Before and after screenshots at 1440 wide in both modes are in this task's row.

**Blocked by** 3.

### 5. The file check page

**Done when** *Check a plot file* is a page of its own with two headed sections split by a hairline
with 16 pixels above and below: the file above, the faults below. The fault count is a chip on the
faults section's header and is always visible. The list of faults, the corrections and the
whole-file lookup's table each scroll inside their own frame when long, with the table's header
pinned and the frame no taller than its rows. A scrolling frame can be reached and scrolled by
keyboard. A file with no fault and a file with many are both shown in the task's row as
screenshots. `scripts/file-check-browser.mjs` and `scripts/plot-queue-browser.mjs` are updated and
pass.

**Blocked by** 3.

### 6. Saved plots, sign-in and the reading pages

**Done when** *Saved plots* lists plots in a table-shaped list that scrolls inside its frame and
opens a plot's dated result in the lookup's reading pane. A signed-out visitor sees one sentence
and a sign-in link there, not an empty table. Sign-in, sign-up, the account page, *Sources and
method* and the privacy page use the shared controls, with reading text capped near 70 characters a
line. "Delete my data" asks in the browser's dialog, with Cancel first and holding focus. Every AI
text keeps its visible "AI-generated" label. A wrong address shows a page inside the frame that says
nothing was lost, with one grey button home and no red. The browser checks plan 4 wrote for these
pages are updated and pass.

**Blocked by** 3, and plan 4's tasks 7 to 9.

### 7. The phone layout

**Done when**, at 390 wide, the rail is a drawer behind a menu button, built on the browser's own
pop-over or dialog. The result opens as a sheet from the bottom edge over the map, as a browser
dialog, and is dismissed by its close button, Escape or a tap outside. Panels lose their card and
keep a 24-pixel gutter. Every type size and control is one step larger than on a desktop: controls
40 and 36 tall, glyph buttons 36. No button spans the full width. Tables scroll sideways inside
their own frame or turn into one card per row. No page scrolls sideways at 390, 768, 900 or 1440
wide, shown by a sealed headless Chrome on a production build. The check opens a real 390-wide
window rather than a device emulation, because of the doubt recorded in `docs/status.md` about
earlier phone-width checks. The row says that 44-pixel touch targets, a real phone and the widths
between 391 and 767 were not tried, unless they were.

**Blocked by** 4, 5.

### 8. Motion

**Done when** each move uses one of the four lengths and one of the two curves:

- a hover and a press at 120 ms;
- a note, the account pop-over and a tooltip arriving at 240 and leaving at 160, the note rising 4
  pixels in and sinking out, the tooltip fading only;
- the dialog rising 4 pixels and growing from 98%, its backdrop fading only;
- the drawer and the sheet sliding their own length with no fade;
- the reading pane opening at 240 and closing at 160;
- a page change sliding the new page 24 pixels in from the side the person went, with the rail
  still;
- the theme crossfading over 480.

Nothing loops but a ring inside a button or line while a wait lasts. With reduced motion asked for,
every length is 0.01 ms and no page transition starts. One file starts every page transition, as
Odyss's does; if this app's cached pages break it, React's own component is used instead and the
row says why. `scripts/motion.test.mjs` passes and fails on a planted fifth length. The task's row
says which moves were watched in a browser by a person and which were not.

**Blocked by** 4, 5.

### 9. The review of the interface

**Struck on 2026-11-16 by the owner (P6D-16).** [Plan 6](../6-redesign/redesign-tasks.md)'s task 16
is the one review, done after the redesign, and it takes over every line below.

This is plan 4's task 20, done on the new screens. **Done when**:

- a fresh reader shown each page for five seconds can say what it is, who it is for, why to trust
  it and what to do next, recorded before the redesign and after it, as Odyss's UX pass did;
- the `web-design-guidelines` review has run over every page;
- `axe-core`, if it passed its five checks, runs inside the sealed browser checks on every page in
  both modes and reports no violation, or each one left is named;
- the contrast check passes in both modes;
- every page has been used by keyboard alone, and at 400, 900 and 1440 wide with no sideways scroll;
- screenshots of every page in both modes at 1440 and 390 are in `docs/screenshots/`, taken from a
  fresh production build and naming its commit.

The findings fixed and the ones left by choice are in this task's row, and the owner has looked at
the live preview.

**Blocked by** 6, 7, 8, and plan 4's task 19.

**The last look is the owner's.**

## The wrap-up review, 2026-11-16

**Purpose.** What the diff review and the two security scanners found on `plan/interface` at the end
of the unattended run, and what was done about each, for the owner to rule on the rest.

**Summary.** The two security scanners found nothing in scope: plan 5 changes no route, header,
config or secret. The diff review found no Critical issue and two High ones, both about printing an
evidence sheet; both are fixed and the desktop one is now held by a check. The Medium and Low items
are left for the owner, each with a recommendation. Identifiers are P5R-1 to P5R-21.

| ID | What's wrong | What to do |
|---|---|---|
| P5R-1 | A sheet printed from the phone's result sheet was held to 83% of the page height in a fixed box. | Fixed: print now frees it. A real phone's print was not tried. |
| P5R-2 | A sheet printed on a desktop was only the pane's 400 pixels wide. | Fixed, and the evidence-sheet check now fails if the sheet is under 90% of the page. |
| P5R-3 | A result arriving during the pane's short close can be closed with it. | Fixed on 2026-11-16 at the owner's request: a close belongs to the turn it was pressed in, and every new result is a new turn. |
| P5R-4 | A typing field shows keyboard focus only by a faint edge colour. | Fixed on 2026-11-16 at the owner's request: fields show the app's focus ring from the keyboard. |
| P5R-5 | Choosing one plot of a many-plot file shows no wait or error while Spot or Country is chosen. | Fixed on 2026-11-16 at the owner's request: the plot lookup's status line shows while its plot list is in the pane, and the list says "Looking up…" while one is looked up. |
| P5R-6 | The fault count counts rules broken, while the list says how many places break each. | The owner chose places to fix on 2026-11-16: the chip sums the list's own counts and reads "30 places to fix"; the file-check browser check compares it with the list. |
| P5R-7 | The result-colour check does not follow the shared class names into results. | Fixed on 2026-11-16 at the owner's request: the check follows a `ui.ts` name into its classes, seen failing on a planted shared green beside a neutral one passing. |
| P5R-8 | One evidence-sheet assertion looked for a heading that no longer exists. | Fixed: it now checks the lookup forms do not print. |
| P5R-9 | The words-unchanged copy was taken after tasks 1 to 3. | Checked, no action: those tasks changed no result wording or result file but class names. |
| P5R-10 | Moving a drawn shape redraws the lookup on every mouse move. | Fixed on 2026-11-16 at the owner's request: a move is reported when it ends, and a deletion when it happens. |
| P5R-11 | The theme switch exists twice, rail and phone menu, each with its own state. | Fixed on 2026-11-16 at the owner's request: both switches read `data-theme` on the page; the shell check sees both pressed on Dark. |
| P5R-12 | The drawing hint is behind an info button, not on screen. | The owner chose the visible hint on 2026-11-16: it shows on the map until the first shape is finished, words unchanged; the map check sees it go. |
| P5R-13 | Closing the desktop pane drops keyboard focus to the page. | Fixed on 2026-11-16 at the owner's request: closing puts focus on the shown "Look up"; the map check sees it there. |
| P5R-14 | A screen reader may not read a result arriving in a freshly opened pane. | Fixed on 2026-11-16 at the owner's request: the arrival is said once in the page's one status line, "The result is shown.", the owner's words; the result sections lost their own live regions. Not tried with a screen reader. |
| P5R-15 | Unused: two class strings, three theme icons, and two colours used only by the tests. | Fixed on 2026-11-16 at the owner's request: the two strings and three icons deleted; the two colours say they are first needed by task 6. |
| P5R-16 | The pane's close row and scroll body are written twice, desktop and phone. | Fixed on 2026-11-16 at the owner's request: one `PaneBody` serves both. |
| P5R-17 | `GREY_SM` is made by a text replace that fails silently. | Fixed on 2026-11-16 at the owner's request: written out. |
| P5R-18 | `STRIP` and `STATUS` live outside `ui.ts`. | Fixed on 2026-11-16 at the owner's request: moved to `ui.ts`. |
| P5R-19 | Two stale sentences: the layout header's "until task 7" and the check page's "GeoJSON" only. | Fixed on 2026-11-16 at the owner's request; the check page now says "a GeoJSON plot file or a CSV spreadsheet", for the owner to read. |
| P5R-20 | The fifth-length check stops reading the stylesheet at the reduced-motion block. | Fixed on 2026-11-16 at the owner's request, and seen failing on a length planted after that block. |
| P5R-21 | On a slow first visit the slide can play before the new page arrives. | Checked, no action: cosmetic, and capped at one second by design. |

- **P5R-1, P5R-2.** `src/app/globals.css`, the print block: ancestors of the printed result now
  reset `width`, `max-height`, `position`, `transform` and `animation`, and `::backdrop` is hidden.
  Measured in a sealed headless Chrome under print media: the sheet went from 400 to 1440 pixels
  wide at desktop; at 390 wide the dialog lost its height cap and fixed position.
- **P5R-8.** `scripts/evidence-sheet-browser.mjs`, the printed-page assertions.
- **P5R-9.** `git diff` from `main` to task 3's merge shows no change to `src/lib/wording.ts` and no
  change to the result components but class names.
- **Security.** `tc-nextjs-security-scanner` and `tc-vercel-security-scanner` on the 53 changed
  files: nothing in scope. Seen, out of scope: `src/components/PlotQueue.tsx:66` calls
  `fetch("/api/lookup")` directly instead of `send.ts`, already on `main` before this plan.

The quick fixes (P5R-3, 4, 15, 17, 18, 19 and 20) landed the same day through `task/interface/10-quick-fixes`, asked for by the owner. After them `npm test` 154 of 154, lint and typecheck pass, and the shell, result-text, phone, motion, file-check, evidence-sheet, map, plot-queue, lookup and plot checks pass on a local production build. The phone and evidence-sheet checks each timed out once on a live map lookup and passed on a rerun; the phone check now waits for the sheet's slide to end before measuring it.

The optional fixes (P5R-5, 7, 10, 11, 13, 14 and 16) and the owner's two calls (P5R-6, P5R-12) landed the same day through `task/interface/11-optional-fixes`, asked for by the owner. After them `npm test` 156 of 156, lint and typecheck pass and the build passes; the shell, map, result-text, phone, motion, file-check, lookup, plot, evidence-sheet, plot-queue, font and CSP checks pass in a sealed headless Chrome on a local production build. On the first run every check that waits on a live map lookup timed out, the lookup check twice; the app's own lookup took 30 seconds by hand at that time and under one second later, and each passed on a rerun. New in the checks: the drawing hint going (map), the arrival line and focus back on Look up (map), both theme switches pressed (shell), the chip against the list's own count (file-check), and a shared class string followed (result-colour). Not tried: a screen reader hearing the line, a person using any of it.

Not verified: a real phone printing a sheet; P5R-13 and P5R-14 with a screen reader; the review
read code and ran nothing itself, and only P5R-1, P5R-2, P5R-8 and P5R-9 were checked by this run.

## The PR review, 2026-11-16

**Purpose.** What the review of PR #5 found before it merged, and what was done about each item,
so a later session knows which items were fixed and which were left on purpose.

**Summary.** Four reviews read the PR: the diff reviewer (P5D), `/code-review` (CR5), and the
Next.js and Vercel security scanners (P5S, DEP5). Neither scanner found anything. The owner ruled
on every open item in chat. The fixes landed on `plan/interface` before the merge, and three
optional items were left for later.

| ID | What was wrong | What was done |
|---|---|---|
| P5D-2 | Under Circle, File or Spot the map still drew, with its tools hidden. | Fixed: only Draw draws; other ways put the map in Terra Draw's static mode. |
| P5D-3 | A plot-pick refusal and a Spot or Country refusal could overlap in one line. | Fixed: a pick's refusal under Spot or Country shows in the pane beside the list, and a failed pick keeps the list. |
| CR5-1 | A slow older lookup could take the pane from a newer one. | Fixed at the owner's call: the latest lookup asked wins the pane. |
| P5D-1, CR5-2 | The chip could read "0 places to fix" above rows that could not be used. | Fixed at the owner's call: it counts faults, unchecked plots and unusable rows (`placesToFix`). |
| CR5-3 | Tapping the page already shown left the phone's drawer open. | Fixed. |
| P5D-10, CR5-5 | The theme crossfade wrapped its change in a call that did nothing. | Fixed: `flushSync` removed. |
| P5D-4, CR5-4 | "Look up" was written three times, and a wait ran three timers. | Fixed: one `LookUp` button, drawn only in the shown strip. |
| P5D-5 | A chosen thing had four looks. | Fixed at the owner's call: one look, the next layer up (`CHOSEN`, the `chosen:` variant). |
| P5D-6 | Refusals had three looks. | Fixed: one `ERROR` string; the error page's Start over takes `GREY`. |
| P5D-8 | The colour check skipped the file check. | Fixed at the owner's call: covered; the outline button's accent edge is let through, and any colour there waits for the owner. |
| P5S-opt | The nonce-refusal browser check ran on `/` only. | Fixed: it runs on `/check` and `/method` too. |
| P5D-7 | Two result areas still announce through their own live region. | Left for later at the owner's call: needs a real screen reader. |
| CR5-6 | The info note may show for a frame before it is placed. | Left for later at the owner's call: not seen. |
| P5D-11 | Browser checks repeat small key and field helpers. | Left for later at the owner's call. |
| P5D-9 | Page slides are hand-built though Next offers `transitionTypes`. | Checked, no action: the owner chose this in Q12. |

- **P5D-2.** `src/components/PlotLookup.tsx`, `mode={way === "draw" ? mode : "static"}`; `PlotMap.tsx` takes `Mode | "static"`.
- **P5D-3.** `PlotLookup.tsx`, `mine` is the three plot ways only; `lookUp(place, pick)`.
- **CR5-1.** `src/components/Workspace.tsx`, `ask()`; each lookup calls it as it starts.
- **P5D-1.** `src/lib/file-check.ts`, `placesToFix`; held by `scripts/file-check.test.mjs`.
- **P5D-5.** `src/app/globals.css`, `@custom-variant chosen`; `src/components/ui.ts`, `CHOSEN`.
- **P5D-8.** `scripts/result-colour.test.mjs`, `data-file-check` in `RESULT_MARKERS`, `FURNITURE`.
- **Security.** P5S-1 to P5S-8 and DEP5-1 to DEP5-5: checked, no action. Seen, out of scope:
  the header of `src/proxy.ts` still says the app has no accounts.

Not verified: a person using any of it; a real phone; a screen reader; Firefox and Safari; the
React, MapLibre and MDN points, which the scanner judged without reading those pages.

After the fixes, `npm test` 158 of 158, lint, typecheck and the build pass. In a sealed headless
Chrome on a local production build of `cafe0c9`, the CSP, shell, file-check, phone, motion,
result-text, font, map, lookup, plot, plot-queue and evidence-sheet checks pass. On the first run
the map check's three-second wait for the pane to close and the phone check's live spot lookup each
timed out; both passed on a rerun. The plot check now chooses File before waiting for its Look up,
since that button is drawn only in the shown way's strip (P5D-4).
