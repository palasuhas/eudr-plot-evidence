# Plan 12: a lookup that fits, tasks

*Written 2026-11-23. Plan: [lookup-fit.md](lookup-fit.md). The argument for every choice below is there.*

**Purpose.** Turn the owner's thirteen lookup points of 2026-11-23 into ten tasks, each checkable on
its own.

**Summary.** The owner gave the go on 2026-11-23. All eleven tasks are built, reviewed and merged into `main` through PR #55 (2026-11-24).

**Branches.** `plan/lookup-fit` off `main`. Each task is `task/lookup-fit/<n>-<slug>` off the plan
branch, in a worktree of its own, merged back when its done line is true; the `sp-land-a-task`
skill lands each. Merge `main` into the plan branch at the start of each task.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Help line width | merged into main (PR #55) | real browsers |
| 2 | Swap works | merged into main (PR #55) | real browsers |
| 3 | Map controls in every mode | merged into main (PR #55) | narrow maps' opened credit |
| 4 | Drawing bar without its panel | merged into main (PR #55) | clicks in the gaps |
| 5 | Input row beside a result | merged into main (PR #55) | owner's yes on the file layout |
| 6 | Window titles in the corner row | merged into main (PR #55) | saved plot's pane |
| 7 | One row of result actions | merged into main (PR #55) | real AI; four stale checks |
| 8 | Result fits at 1366×768 | merged into main (PR #55) | 1280×720 still scrolls |
| 9 | Scroll to pictures or summary | merged into main (PR #55) | phone sheet |
| 10 | Review and deliver | merged into main (PR #55) | real AI; four stale checks |
| 11 | Start page nearer the middle | merged into main (PR #55) | real screens |

## Progress notes

### Task 1: Help line width

Claude, 2026-11-23. The start page's help line (`.help`, `src/components/LookupWorkspace.module.css`)
is capped at 32rem of text and centred, so it wraps onto two balanced lines between the way switch
and the 38rem card. Checked on a local production build of this task's tree in a sealed headless
Chrome: `lookup-start-browser` gains a step measuring the line against the switch and the card at
1024, 1366, 1440 and 1920 wide, and passes end to end; 344 automated checks and lint pass. The
step was not run on a build without the change; the owner's screenshot shows the line wider than the
card before it. Not verified: real browsers, other palettes (only the colour of the line could
differ, and it did not change).

### Task 2: Swap works

Claude, 2026-11-23. **The cause:** Swap did work in code, but changed nothing a person could see.
It kept a hidden "read this the other way round" flag (`swapped` in `PlotLookup.tsx`); the box's
text stayed as typed, the button has no pressed look (`GREY_SM` carries no `CHOSEN` style), and the
start page, where the owner pressed it, has no map to move. A probe in a sealed headless Chrome with
a real mouse press confirmed it: the flag flipped and Look up sent the swapped corners, while the
screen stayed the same. **The fix:** Swap now trades each pair's two numbers in the box itself
(`swapPairs` in `src/lib/read-place.ts`), keeping spacing and figures, so the text always shows the
order it is read in, and a second press puts it back. The hidden flag is gone. Where a label or a
compass word names an axis, Swap is not offered, as before. The AI confirmation's own Swap is
unchanged. Checked: a new `read-place.test.mjs` test (each line, a row two by two, GeoJSON's
bracketed order, a second press, labels refused) and `lookup-start-browser`'s rewritten Swap step,
with real presses, on a production build of this task's tree; 345 automated checks, lint and the
type check pass. Decided without asking: rewriting the person's text rather than showing a pressed
state, since only the text shows the order in every place. Not verified: real browsers; undo
(Ctrl+Z) does not take a swap back, a second press does.

### Task 3: Map controls in every mode

Claude, 2026-11-23. **The cause** was as the plan guessed: MapLibre's stylesheet, loaded with the
map after the app's, draws the zoom buttons' box and the credit in fixed white with black pictures,
and lays 5% black over any button inside a control on hover, which made the forest and Zoom to plot
buttons see-through. Seen in a sealed headless Chrome on a build that, by a stale build cache, still
had the old rules: the forest button's hover read `rgba(0, 0, 0, 0.05)` and the zoom box white in
dark mode. **The fix,** in `src/app/globals.css`: one attribute stronger rules give the zoom box,
the credit and their buttons the palette's surface, edge and a solid hover step; the plus, minus and
the credit's i are masks filled with the ink. The i sits at the credit's bottom-right, so it stays
in the map's corner as the credit opens; in `LookupWorkspace.module.css`, on a map 36rem or wider
the opened credit wraps beside the drawing bar, and on a narrower one it still stands above the bar,
as before. `map-controls-browser` gains two steps: the colours in all four palettes, light and dark,
with the hover held on the forest button; and the i's place and the bar's clearance, closed and
opened. Both pass on a fresh production build. Not verified: real browsers; on a map narrower than
36rem the opened credit stands above the bar, so its i leaves the corner while it is open; the
icons' contrast is the ink on the surface, the pair the app's own text uses, not measured again.

### Task 4: Drawing bar without its panel

Claude, 2026-11-23. The floating panel round the drawing tools is gone (`LookupWorkspace.module.css`,
the floating toolbar's rules): no fill, edge, blur or padding. Outline and Circle keep their
switch's box; Undo, Clear and the i each stand on a box of the same raised surface, edge and 9px
corners, with the float shadow, and the thin rule that divided the panel is hidden on the map.
`drawing-tools-browser` gains a desktop step (no panel; each piece has a box and an edge; pressing
the i places no corner) and passes with the 320-wide touch step on a fresh production build;
screenshots at 1440 and 320 looked at. Not verified: the gaps between the pieces are now map, so a
click there places a corner where the panel used to swallow it; real touch devices; light mode
was not looked at by eye (the boxes use the same tokens in both modes).

### Task 5: Input row beside a result

Claude, 2026-11-23. Beside a result, from 48rem wide, the form is a two-column grid
(`LookupWorkspace.module.css`, the last block): the box spans two rows and takes the spare width;
on its right the radius sits over Swap and Look up. Under File upload, Choose file and Look up sit
in the same right column at the box's bottom edge, which is this plan's reading of "same for choose
file mode" (open question 2). The box's text wraps, so a pasted file shows more than its first
line. The right column is at least 14rem, so the radius shows "Radius in metres". Phones keep their
stacked row; the start page's card is unchanged. `lookup-box-browser` gains two steps (the
coordinates row's positions and heights; the file row's) and a check that the form does not spill
at 1024 wide. **Changed in a check beyond this task:** `lookup-box-browser` now pins "follow my
computer" to light, since headless Chrome on this laptop takes the system's dark mode and the
existing light-mode steps failed on the unchanged script too. All its steps and
`lookup-start-browser` pass on a fresh production build. Not verified: the owner has not yet said yes
to the file layout (screenshot to be shown); real browsers; a box with very long lines of coordinates.

**Two follow-ups the owner asked for the same day, after the merge:** the radius is as wide as Swap
and Look up together (its own width no longer sets the column, which is at least 10.75rem, the two
buttons' width, so it holds while Swap is not offered); and under File upload, Choose file stands
over Look up in the right column, the two one width. `lookup-box-browser` checks both and passes on a
fresh production build. Seen, not changed: at that width the radius's grey example reads "Radius in
metre", cut off.

### Task 6: Window titles in the corner row

Claude, 2026-11-23. `PaneBody` (`src/components/Workspace.tsx`) takes a `title` and draws it as the
window's `h2` at the left of its button row, centred on the buttons' line, as the chat's header
does. The plot result says "Plot evidence", a spot's result "Result", a saved plot's pane "Saved
plot", and the phone's sheets the same; the minimised card's own title span is gone, since the
title is always there; "Plot evidence" is no longer repeated at the top of the result's body
(`PlotLookup.tsx`), and its dead style went with it. Checked on a fresh production build:
`chat-button-browser` (the title on the buttons' line, minimised and restored, not repeated in the
body, and on the phone's sheet) and `lookup-start-browser` (a spot's window says "Result"), all
steps green; a screenshot at 1440 looked at. Not verified: the saved plot's pane in a browser (it
needs a signed-in account; the change there is one prop); real browsers and screen readers. This
note was lost when task 6 merged, by a slip in the edit that wrote task 5's note (it replaced task
11's heading), and was written again on task 7's branch.

### Task 7: One row of result actions

Claude, 2026-11-23. Two answers from the owner first, in the question panel: the first summary uses
the default model, and the chat's menu sets it after that (since the chat, the only menu, now waits
for a summary); and when a summary fails or the day's AI use is spent, the chat's own button shows
beside the retry. The result's footer is one row: Satellite pictures (the main button, picture
glyph and word), Summarise (a second button, a new sparkles glyph and word; Chat more with the chat
glyph once a summary is in), then Print and Save as glyphs in the second button's look
(`OUTLINE_ICON` in `ui.ts`, a `look` on `GlyphButton`). The result keeps the pictures and puts
their button and Print in the row through a slot (`utilitiesHost` in
`PlotConversation.tsx` and `PlotLookup.tsx`); CSS orders the row. In a result narrower than 25rem
Satellite pictures keeps only its glyph, its words still read aloud, so the row keeps one line;
without it the chat check found the result fell to 42% of the column at 1024×600. Wordings
shortened for one row: "Satellite pictures", "Fetching…", "Chat more", "Retry summary". The decision
is in `screens.md`, naming the reversal of the PR #50 review's M2. Checks, all on fresh production
builds: `result-actions-browser` rewritten (order, looks and one line at 1366; no chat before a
summary signed out and in; a failed first summary with the default model offers the retry and the
chat; the picked model used next) and `chat-button-browser` reworked to sign in and summarise, both
on the development database with throwaway accounts, both green; `splitters`, `focus-ring`,
`evidence-sheet` and `pane-shots` green after their selectors moved; a new `signInForChat` and
`openChat` in `dev-account.mjs` for checks that open the chat. 345 automated checks, lint and the
type check pass. Not verified: a real AI provider (fixtures only); signed-in Explain against a live
model. **Stale before this plan, named and not fixed:** `expand-browser` and `plot-pane-browser` pass
their chat and pictures steps, then stop at a drawing-tools step that still looks for the tools in
the strip above the map, which plan 11 took them out of; `lookup-views-browser` still expects a
signed-out Save line and a guest chat, and `panes-motion-browser` a closed-chat marker, neither of
which exists. The Sources and method page still says the model menu sits beside Summarise, stale
since PR #52.

### Task 8: Result fits at 1366×768

Claude, 2026-11-23. Measured first, on a production build with tasks 6 and 7 in: with five years of
loss, the plot result no longer scrolled at 1366×768, 1440×900, 1536×864 or 1920×1080, since the
title and the actions had left its body; at 1280×720, below the owner's size, it scrolls by 15
pixels. So nothing had to go to make it fit, and the cuts are point 10's alone. The owner chose, in
the question panel, from a list of what each line repeats: Hansen's first sentence goes ("Tree
cover the map shows lost inside the plot in each year since 2021, in hectares."), since the
table's title says it; its second sentence stays, its "It" now "The map" so it stands alone; and a
spot's "The map labels this spot Forest." goes, since its label says it (a missing value is still
explained). Kept, as the owner chose: the JRC sentence, the table's column name and the i buttons'
first lines. `lookup-box-browser` (signed out) and `result-actions-browser` (signed in) each check
that the body does not scroll at 1366×768 and 1440×900; both pass on a fresh production build, as
do `lookup-start-browser`, 345 automated checks and lint. `lookup-browser`, which reads live maps,
now expects a spot's label instead of the cut line; not run. Not verified: a saved plot's page
(its body has the same result; not measured); real screens.

### Task 9: Scroll to pictures or summary

Claude, 2026-11-23. A new `useReveal` in `src/components/Waiting.tsx` scrolls an element into view
when what a wait was for arrives, gliding, or jumping under reduced motion; it does nothing when the
element is already there as the page mounts, so coming back to the lookup moves nothing. Satellite
pictures uses it for the pictures (or the reason there are none), keyed so a second press with the
pictures showing leaves the result where the person put it; the summary uses it for its words (or
its error). `result-actions-browser`, signed in on the development database, checks: at 1366×768 the
summary scrolls into view as it arrives; the pictures do too, and the scroll puts no focus in them;
a second press does not scroll; under reduced motion the pictures are in view at once. It passes on
a fresh production build, with `chat-button-browser` again, 345 automated checks and lint. **Changed
from the plan's done line:** it said the keyboard stays on the pressed button; it does not, but not
because of the scroll: the button is switched off while it waits, as every waiting button in the
app is, and the browser lets go of a switched-off button. Named, not changed. Two waits were added
to the check, each a person's own pace: for the page's slide back from another page to end before
pressing, and for the first glide to end before the second press. A run stopped by hand while
debugging may have left one throwaway `results-…@example.invalid` account on the development
database. Not verified: the phone's sheet; real browsers; the check failing without the change (not
run; at 1366×768 the summary and pictures land below the fold, which the wait would refuse).

### Task 10: Review and deliver

Claude, 2026-11-23, at the owner's "Yes, start task 10". `main` merged into the plan branch first
(`849bcd9`). Three reviews of `origin/main...plan/lookup-fit`: a fresh diff review (ids PR12-D1 to
D14), `/code-review` at medium (seven findings) and the Next.js security scan (PR12-S1; no data
exposure, no server code changed). Every claim was checked against the code before acting on it.

**The owner's answers, in the question panel:** keep the keyboard on Satellite pictures and
Summarise while they wait (PR12-D2); "Radius, metres" as the radius's example beside a result; correct
the Sources and method page's sentence about the model menu here; and leave `lookup-views-browser`
and `panes-motion-browser` for a separate follow-up.

**Fixed on `task/lookup-fit/10-review`:** the two waiting buttons are switched off by `aria-disabled`
with a guard, so the keyboard stays on them, styled through a new `off` variant (`globals.css`) used
by `PRESS`, `FILLED` and `OUTLINE` (D2); the default-model step compares with `MODELS[0]` (D1); check
headers say they need `.env.local` (D3); the reduced-motion step runs at 1366×768, where the
pictures land below the fold (D4); the chat check uses the shared `signInForChat` and `fakeAnswers`
(D5); the unreachable branch and leftover class on the pictures button (D6); dead CSS and the hidden
drawing-bar rule (D7); the intake's always-off swap (D8); Swap's text work only when Swap is offered
(D9); stale comments (D10, and the code review's PlotChat one); each result window named by its
title for a screen reader (D11); the database checked before a check's server starts (S1); the
pictures button's stray space and the check's fixed wait (code review); the radius example; the
Sources and method sentence, and its test. Left, with reason: D12 (the tooltip is needed when the
button is a glyph), D13 (noted), D14 (the box's text shows the swap), and the code review's file row
of three buttons when coordinate pairs are pasted under File upload (rare; the row grows taller
rather than breaking).

**Checked** on one fresh production build of this tree (committed unchanged as `a1beb0b`): 345
automated checks, lint and the type check; `lookup-start`, `lookup-box`, `map-controls`,
`drawing-tools`, `evidence-sheet`, `pane-shots`, `chat-button`, `result-actions`, `splitters` and
`focus-ring` browser checks, all green, the signed-in ones against the development database with
throwaway accounts. `expand` and `plot-pane` pass their plan 12 steps and stop at the drawing-tools
step stale since plan 11. Screenshots at 1366×768 shown to the owner before this task. The README's
paragraph on the result's actions was corrected in the same commit.

**Not verified:** a real AI provider (fixtures only); real browsers, phones and screen readers; the
saved plot's window in a browser; the phone sheet's auto-scroll; that each new check fails without its
change, except where a task's note says it was shown; the live site. **Follow-up:**
`lookup-views-browser`, `panes-motion-browser`, and the drawing-tools step in `expand-browser` and
`plot-pane-browser`.

**Review of PR #55**, Claude, 2026-11-24. A diff review (PR55-R1 to R14), `/code-review` (PR55-C1) and
the Next.js and Vercel security scans (nothing in scope) on the pull request. Fixed on the plan
branch: the Sources and method page names Chat more and "the first summary asked for" (R1, R11); the
grey, bare and glyph buttons use the `off` variant too (C1); one name, `utilitiesHost`, for the row's
host, and the unused `actions` input and `data-satellite-control` marker gone (R3, R5, R7); the
phone sheet's unused `title` option (R6); two stale comments (R14); closing the chat returns the
keyboard to this plot's own Summarise, not the page's first (R12); and, at the owner's answer, the
file check's table says a spot's reading in its label's words, so `GFC2020_WORDS` is gone (R4).
Accepted by the owner: Swap no longer shows for text mixing compass words with bare numbers (R9),
and the fake AI written twice in the checks (R13). R2, R8 and R10 checked, no action. Checked: 345
automated checks, lint, the type check, a production build, and the `chat-button` and `file-check`
browser checks. **Not verified:** the other browser checks after these fixes; real browsers.

### Task 11: Start page nearer the middle

Added 2026-11-23 at the owner's word, while task 3 was being built: "keep the components in the
start page a bit more centered by default". Claude, the same day. The start page's top room grows
from 11% to 24% of the window's height (`main.workspace[data-start]` in
`LookupWorkspace.module.css`), so the title, switch and box sit near the middle and a little above
it. A fixed room rather than true centring, so a line appearing under the box never moves the
title; decided without asking. `lookup-start-browser` gains a step: at 1440 wide and 720, 768, 900
and 1080 high, the group's centre lies above the window's middle by no more than 12% of its height.
Before the change it sat about 170 pixels above the middle at 900 high, which the step refuses.
Passes on a fresh production build. Not verified: real screens, a phone (the rule's top room has
a 1.5rem floor and applies there too).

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

### 11. Start page nearer the middle

Added 2026-11-23 at the owner's word: "keep the components in the start page a bit more centered by
default".

**Done when** on the start page at 1440 wide, the title, switch and box's centre sits above the
window's middle by no more than 12% of its height, at 720 to 1080 high; `lookup-start-browser`
measures it.

**Blocked by** nothing.

### 10. Review and deliver

**Done when** the whole plan branch has a diff review, `/code-review` and the Next.js security
scan, with findings fixed or ruled on by the owner; every browser check named above passes on one
fresh production build of the plan branch's head; screenshots of the start page, the result, the
drawing bar and the map controls in dark and light are shown to the owner; `docs/status.md` and the
plans index are updated; a pull request is open against `main`.

**Blocked by** 1 to 9 and 11.
