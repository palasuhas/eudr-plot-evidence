# Plan 10: the lookup's panes, drawing and guide, tasks

*Written 2026-11-22. Plan: [`lookup-layout.md`](lookup-layout.md). The argument for every choice
below is there.*

**Purpose.** These are the steps that give the lookup's map, result and chat each their own place,
make drawing work the way map tools do, and guide a person who hesitates while drawing.

**Summary.** Written 2026-11-22 and approved by the owner the same day, who asked for an unattended run in a new session; nothing started when this was written. To be built before the
presentation on 24 November (P10D-1), in two tracks that can run in separate sessions: drawing
(tasks 4 to 7) and panes (tasks 8 to 11).

**Branches.** `plan/lookup-layout` off `main`. Each task is `task/lookup-layout/<n>-<slug>` off
the plan branch, merged back when its *done when* line is true. At the start of each task, `main` is
merged into the plan branch.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Pictures of the result pane's faults | done, not merged into main (on `plan/lookup-layout`) | Q1 answered without you; scroll bars as headless Chrome draws them |
| 2 | The footer without its i button | done, not merged into main (on `plan/lookup-layout`) | the footer at 390 measured at 400; signed in not seen |
| 3 | The map's credit folds after 3 seconds | done, not merged into main (on `plan/lookup-layout`) | Q2 answered without you: 3 s, where OSM names 5 s |
| 4 | The circle on a phone, and Clear | done, not merged into main (on `plan/lookup-layout`) | a real phone; the check not run against the old build |
| 5 | The outline drawn with Terra Draw | done, not merged into main (on `plan/lookup-layout`) | snapping not checked; a real mouse, touch screen or Safari |
| 6 | Two toggles | done, not merged into main (on `plan/lookup-layout`) | a real phone; screen-reader wording of the two groups |
| 7 | The drawing guide | done, not merged into main (on `plan/lookup-layout`) | a screen reader hearing it; a real phone; whether it helps a first-timer |
| 8 | One layout: map in the middle, result on the right | done, not merged into main (on `plan/lookup-layout`) | widths between 768, 1024, 1440 and 1920; the title's wider clearance (T8R-3) |
| 9 | The chat behind its button | blocked by 8 | — |
| 10 | Expand to half the screen | blocked by 8 | — |
| 11 | The result pane's faults fixed | blocked by 1, 8, 9, 10 | — |
| 12 | Checks, reviews and the pull request | blocked by 1 to 11, 13, 14 | — |
| 13 | Shorter, square controls and buttons | done, not merged into main (on `plan/lookup-layout`) | Q3 answered without you; a real phone |
| 14 | Finish boundary below the map, centred | done, not merged into main (on `plan/lookup-layout`) | Q5 answered without you; a real phone |

## Progress notes

### Task 1: Pictures of the result pane's faults

Landed 2026-11-22 on `plan/lookup-layout`. A new photographer, `scripts/pane-shots-browser.mjs`,
looks up a circle on a local production build of `main` (`779f77f`), answers it and the satellite
pictures with made-up figures (`scripts/fixtures/plot-answer.mjs`, now shared with
`plot-pane-browser.mjs`), and photographs the pane at 1280, 1440 and 1920 pixels wide in light and
dark, as it opens and scrolled to the pictures. `scripts/shoot.mjs` gained a `scrollbars` option,
since it hides scroll bars by default and one fault is a scroll bar. Five faults, LP-1 to LP-5, are
listed under task 1 with their pictures in [`pictures/`](pictures/). Checked by Claude, reading the
twelve pictures and the measurements the script prints.

- **The owner's confirmation** was not given: the owner is away, so the list was taken as found
  ([Q1](lookup-layout-questions.md#q1-task-1-is-the-list-of-the-result-panes-faults-right)).
- **Not verified:** scroll bars as a real Windows Chrome, Safari or Firefox draws them (headless
  Chrome draws a classic 15-pixel bar); the phone's sheet, which the task did not ask for; the other
  three palettes.

### Task 2: The footer without its i button

Landed 2026-11-22 on `plan/lookup-layout`. `AppFooter.tsx` no longer renders the "About this app"
note. `shell-browser.mjs` now asserts the footer holds the lock, its line (from 768 wide), Sign in
and Privacy and nothing else, at 1440 and 400 wide in light and dark; its keyboard and placement
check for a note moved to the first note on Sources and method, and a tooltip check of the
footer's button went. `motion-browser.mjs` reads a note's timing on Sources and method, then goes
back to the lookup so its drawer step still moves forward. Both passed on a local production build
of the task branch.

- **Not verified:** the footer at 390 wide (the check runs at 400); signed in, where Sign in goes;
  any browser but headless Chrome.

### Task 3: The map's credit folds after 3 seconds

Landed 2026-11-22 on `plan/lookup-layout`. `PlotMap.tsx` folds the credit 3 seconds after the map
loads (`CREDIT_OPEN_MS`); MapLibre already folds it at the first drag; a press on its i button stops
the timer, so a credit the person opened stays open. The new `scripts/credit-browser.mjs` shows it
open a second after the map appears, folded by itself about 3.7 seconds after it opened (the timer
starts at the map's load), still open 4 seconds after the i button, and folded by a drag half a
second in. It passed on a local production build of the task branch.

**What OpenStreetMap's guidelines allow.** The OSM Foundation's attribution guidelines (adopted
2021-06-25, read 2026-11-22), under *Interactive maps*, let a credit fold "automatically on map
interaction such as panning, clicking, or zooming" or "automatically after five seconds", provided
it can still be found, for example behind an "(i)" button. Under *Attribution text* the text must be
readable for "the amount of time that it is visible". They name no shorter time and do not forbid 3
seconds, so the owner's choice was built
([Q2](lookup-layout-questions.md#q2-task-3-may-the-maps-credit-fold-after-3-seconds)). Raising it to
5 seconds is one number.

- **Not verified:** a real mouse, touch or phone; the credit's keyboard ring after folding; whether
  OSM would read 3 seconds as readable enough.

### Task 4: The circle on a phone, and Clear

Landed 2026-11-22 on `plan/lookup-layout`. The causes were found in a sealed headless Chrome on a
build of the plan branch before anything was changed:

- **The circle on a phone.** Terra Draw's circle takes its size from the pointer's movement between
  the two clicks; a tapped second click with no movement before it leaves the starting size, a
  hundredth of a metre. Two taps showed "Boundary ready" and a Look up for a circle too small to
  see. The plan's guess was right. Fixed by `TapCircleMode` in `PlotMap.tsx`, which counts the
  second click as a move to where it lands.
- **A circle left after Clear.** A finished circle drawn and cleared without a lookup did go. Two
  other ways left one: after Look up, Clear took the drawn circle away but not the looked-up outline
  and its area tag, which the map draws on its own layer from the result (in the same colour, so it
  looked like the circle staying); and under a circle half drawn, with only its centre placed, Clear
  was greyed out. Fixed in `PlotLookup.tsx`: Clear now also takes the looked-up outline off the map
  while the result stays in the pane, and is pressable while a shape is half drawn, which
  `PlotMap.tsx` now reports.

The new `scripts/circle-browser.mjs` counts the plot's colour on the map from screenshots: by mouse
a circle draws, is looked up and Clear leaves nothing, with "Boundary ready", the area tag and Look
up gone; a circle half drawn is cleared; Clear on a finished outline still works; and on a
phone-sized touch screen two taps draw a circle that is then looked up. All four passed on a local
production build of the task branch, with made-up answers for the lookups.

- **Not verified:** a real phone or a real mouse; the check was not run against the build before
  the fix (the faults were seen there by a probe, not by this check); Safari's touch events.

### Task 5: The outline drawn with Terra Draw

Landed 2026-11-22 on `plan/lookup-layout`. `PlotMap.tsx` draws outlines with Terra Draw's polygon
mode, in a subclass `OutlineMode`; its own click handler and `draft` layers are gone, and
`PlotLookup.tsx` keeps a corner count read from Terra Draw instead of its own corner list. What
Terra Draw does itself: the line from the last corner to the cursor, the closing corners marked once
three are placed, a click on the first or the last corner to finish (so a double-click on a new
corner finishes), Enter to finish, Escape to drop, and its undo. What `OutlineMode` adds, through
Terra Draw's private parts (pinned to 1.39 by the lockfile; noted in `docs/decisions/code.md`):
dragging a placed corner while the outline is open, Finish boundary, and Undo after finishing,
which opens the outline again without the corner placed last. Terra Draw rewinds an outline's ring
as it is drawn, so the order the corners were placed is kept from the clicks. Backspace and Ctrl+Z
take back a corner; snapping to the outline's own corners is on; an outline crossing itself is
refused at the finish with the old message. Terra Draw holds double-click zoom off while a drawing
mode runs and lets it back the moment that mode stops, which a finished outline does at once, so
zoom is held off 400 ms more and the double-click that finished an outline no longer zooms in. The
hand tool keeps an outline left open, with clicks switched off. The note "How to draw" and the hint
line name the new ways to finish and undo.

Folded in from the diff review of tasks 1 to 4 and 13 (ids LL-R1 to LL-R16, run 2026-11-22 by a
fresh reviewer that read the branch's files but could not run git): LL-R2, a page left with a
circle half drawn kept Clear pressable on return, fixed by telling the page nothing is drawn when
the map is torn down; LL-R3 and LL-R4, the credit check now closes and reopens the credit inside the
first 3 seconds and fails a fold after 5; LL-R5, one "change" listener that copies only the shape
that changed; LL-R6, the credit timer in the map's one load handler; LL-R7, two touch sizes that
repeated the defaults removed; LL-R8, the phone check's message says mouse only. LL-R1 (Clear also
hides the forest layer drawn with the looked-up outline) is
[Q4](lookup-layout-questions.md#q4-task-4-should-clear-also-take-the-forest-layer-off-the-map).
LL-R9 (older duplicated fixtures in `phone-browser.mjs`) was left; LL-R10 to LL-R16 were checked and
need nothing.

The new `scripts/outline-browser.mjs` draws with real mouse and key presses: corners count up,
Backspace and Ctrl+Z each take one back, Enter finishes, Look up sends the four corners closed, a
double-click finishes without zooming (the same box gives the same outline, 1141 pixels both ways),
Escape drops an outline, a corner dragged while drawing moves, a drag elsewhere pans and keeps the
corners, Undo after finishing reopens at three corners, and a crossing outline is refused with its
message. The shared pixel counting moved to `scripts/map-pixels.mjs`. These passed on a local
production build of the task branch: `outline`, `circle`, `credit`, `touch-size`, `rail-return`,
`lookup-views`, `map` (with a live lookup of the drawn plot, 17.7 hectares) and `shell`.

What the checks found on the way, each fixed: the corner count lagged one behind (Terra Draw
reports a change before it moves its own counter, so the count is read from the changed shape); a
finished outline's double-click still zoomed (Terra Draw lets zoom back when its mode stops, so it
is held off 400 ms); Undo reopened the wrong corners (the ring is rewound, so the placed order is
kept, and kept apart for the finished outline so a new outline begun and dropped does not overwrite
it); Undo used to delete the finished outline, where before it stayed until the reopened one was
finished and Escape gave it back, which is restored; Terra Draw's own snapping reached other shapes,
so it now snaps only to the open outline's own corners, within 8 pixels; and with the credit check
made stricter (LL-R3), a credit opened before the map had loaded still folded, now fixed with a flag
the timer reads. `map-browser.mjs` now finds the reshaped corners by place rather than by their
order in the ring, which Terra Draw winds its own way; it checks the same two moves.

- **Not verified:** snapping to the outline's own corners (set, not checked); a real mouse, a touch
  screen drawing an outline, Safari and Firefox; how a dragged corner behaves after Undo takes the
  drag back (the reopened order falls back to the ring's own when the two disagree).

### Task 6: Two toggles

Landed 2026-11-22 on `plan/lookup-layout`. The drawing strip shows two switches, [Hand | Pointer]
("What the mouse does") and [Outline | Circle] ("What to draw"), each a group read out by that name,
then Undo, Clear and the note "How to draw", which the task did not ask to remove. One tool is
chosen across both. A finished outline or circle chooses the pointer and selects the shape, so it
can be reshaped at once (P10D-8). Circle and Pointer stay greyed out while an outline is open; the
hand is not, since under it an open outline stays and only its clicks stop. Each glyph keeps its
tooltip and its spoken name, and the hint line now starts with the chosen tool's name ("Outline:",
"Circle:", "Hand:", "Pointer:"). Pictures: [1440](pictures/task-6-toggles-1440.webp) and
[390 under touch](pictures/task-6-toggles-390.webp).

Choosing the pointer at once showed that Terra Draw draws a picked-up shape in its own blue, so the
selected shape and its handles now take the plot's colour in every palette. The map's region gains
`data-map-ready` once the drawing tool listens, which the outline and circle checks wait for: a run
had clicked before the map loaded and lost the clicks.

`shell-browser.mjs` now checks the two groups and their order, one tool chosen, and the hint naming
the chosen tool at 320, 390, 694, 768, 900, 1024 and 1440 wide, on one row with every control at
its size; `outline-browser.mjs` checks Circle and Pointer greyed out while an outline is open and
the pointer chosen when it is finished; `map-browser.mjs` expects the pointer's hint after
finishing, and no longer clicks inside the finished triangle to select it, since it is picked up
already and a click there now lands on a middle handle and adds a corner. Passed on a local
production build of the task branch: `shell`, `outline`, `circle`, `map` (with its live lookup),
and, before the selection colours, `touch-size` and `rail-return`.

- **Not verified:** a real phone or tablet; how a screen reader announces the two groups;
  `touch-size` and `rail-return` were not rerun after the selection colours (a style change only).

### Task 7: The drawing guide

Landed 2026-11-22 on `plan/lookup-layout`. A new `src/components/DrawGuide.tsx` (with
`DrawGuide.module.css`) draws a see-through cursor over the map, placed with the map's own
projection, `aria-hidden` and letting every click through. Under Outline or Circle it waits 6
seconds without a click before the first corner and 8 between corners (P10D-10), then plays the step
in hand: a click for the first corner, a dashed line growing from the last corner for the next, the
first corner pulsing once three are placed, and for a circle a click at the centre and a ring
growing out (or, with the centre placed, the ring to its edge). Each play moves for 4.2 seconds and
has faded by 4.8, inside WCAG 2.2.2's 5, leaving one line of words ("Click the map to place the
first corner.", "Tap" under a finger). Any press, key or wheel ends it at once; moving or zooming the
map restarts the wait; a step plays at most twice; the words go once a step to the page's hidden
status line. Once a shape is finished with a tool there is no guide for that tool for the rest of
the visit (this page load). There is none under the hand or the pointer. Under reduced motion it is
the step's end, still, with its words. `PlotMap.tsx` hands it the step and its points, reading the
outline's placed corners and the circle's centre from Terra Draw (the centre is private, pinned to
1.39 like `OutlineMode`).

The new `scripts/guide-browser.mjs` waits on purpose: nothing at 5 seconds and the click step by 7
before the first corner, said to the screen reader's line and taking no click; a click ends it;
between corners nothing at 7 seconds and the next step by 9; a key and the wheel end it; it plays
twice, not three times; a wheel turn restarts the wait; with three corners it points at the first;
after finishing an outline there is none for the outline tool, the circle has its own and the hand
has none; under reduced motion no animation runs. It passed on a local production build of the task
branch, as did `outline`, `circle` and `shell` beside it. Pictures:
[before the first corner](pictures/task-7-guide-first.webp) and
[with three corners](pictures/task-7-guide-close.webp).

Reviewed before merging by a fresh reviewer over the whole drawing track, tasks 5 to 7 (ids DR-1
to DR-10, 2026-11-22; it read Terra Draw's own code but ran nothing). Fixed, each with a new step in
`outline-browser.mjs` or `guide-browser.mjs`: DR-1, Undo replayed a finished outline's corners as
clicks, and on a plot small on screen a replayed corner counted as a click on the first or last one
and finished it early (the replay now carries no screen point; checked by zooming a five-corner
outline small and reopening it at four); DR-2, Undo of a dragged corner put the corner back but not
the run's record of the order placed, so a later reopen could drop the wrong corner (each drag is
now taken back with it); DR-5, leaving a drawing tool and coming back replayed the last guide at
once; DR-6, a key listener was left on the map's box on each return to the page; DR-7, under the
hand an open outline still drew its line to the cursor and let a corner be dragged (a drag there now
pans); DR-8, the guide's words went to a screen reader with the focus elsewhere on the page
([Q6](lookup-layout-questions.md#q6-task-7-when-is-the-guide-said-to-a-screen-reader)). Left as they
were, with questions: DR-3 and DR-4, the finished outline under a reopened copy and Undo reopening
it again and again, both as before Terra Draw
([Q7](lookup-layout-questions.md#q7-task-5-should-undo-hide-the-finished-outline-while-it-is-reopened));
DR-10, snapping to the outline's own corners, which the task asks for
([Q8](lookup-layout-questions.md#q8-task-5-should-a-new-corner-snap-to-the-outlines-own-corners)).
DR-9 (read the order from Terra Draw's ring rather than keep it) was not taken: the run saw the ring
rewound and the kept order is what the checks pass on.

- **Not verified:** a screen reader hearing the words; a real phone or mouse; whether the guide
  helps a first-time user (no one has tried it); the other three palettes and dark mode by eye;
  the new review steps were not run against the code before their fixes.

### Task 13: Shorter, square controls and buttons

Added 2026-11-22 at the owner's request in chat, during the run: on a phone the drawing tools'
toggles look like upright rectangles and should be square, and the controls and Look up should be
shorter; the owner asked for the other buttons to be checked too. Landed 2026-11-22 on
`plan/lookup-layout`, built before task 5 so it does not wait on the drawing track.

Measured first, under touch at 390 and 768 wide: every switch, tool, Undo, Clear, the note, Look up
and Finish boundary were 44 tall and the tools 44 square, so square by the numbers, but a
14-pixel glyph in a 44-pixel knob reads as a tall box. Under a finger the lookup's controls are now
36 pixels, the primary button's own height, the tools 36 square
([Q3](lookup-layout-questions.md#q3-task-13-how-tall-should-the-lookups-controls-be-under-a-finger)).
The other buttons checked: on a phone the result sheet's Show satellite pictures, Print evidence
sheet and Look up another were 40, from the app's phone step, and are now 36 on the lookup; the
chat's buttons were 44 under a finger and are now 36. Checked, no action: the map's own zoom buttons
(MapLibre's 29, above WCAG's 24), the inline "Swap latitude and longitude" link (exempt as text in a
sentence), and the result's close and source buttons (the app's glyph square, 32 on a tablet and 36
on a phone). Other pages keep a phone's 40. [Picture at 390](pictures/task-13-phone-tools-after.webp).

The new `scripts/touch-size-browser.mjs` measures every control on the start page, under Draw on
map and on a plot's result, under touch at 390 and 768, and the mouse's 28-pixel knobs at 1440.
`shell-browser.mjs` and `phone-browser.mjs` now expect 36 where they expected 44. All three passed on
a local production build of the task branch.

- **Not verified:** a real phone or tablet; the chat's buttons under a finger (the chat was closed
  in the check, and task 9 rebuilds it); the other three palettes.

### Task 8: One layout: map in the middle, result on the right

Built 2026-11-22 on `task/lookup-layout/8-one-layout`, off `plan/lookup-layout` at `7144176`, in a
session of its own beside the drawing track; pushed, not merged (the session running the plan merges
it). On a desktop the lookup now has one arrangement, the map in the middle and the result's pane
on its right (P10D-3). Gone: the Wide map layout, its switch and `VIEWS` in `Workspace.tsx`, every
`data-lookup-view` rule in `LookupWorkspace.module.css` (the sidebar layout's rules now apply
always), the top navigation only Wide map showed (`Rail.tsx`, `globals.css`, `palettes.css` and its
mirror in `contrast.test.mjs`), and the two layout icons. The start page and its glide are
unchanged.

The browser checks that chose a layout no longer do: `lookup-views-browser.mjs` now asserts there is
no layout switch, attribute or top navigation, and that the page fits at 768 (the tablet's grid),
1024, 1440 and 1920 (the desktop's): the result beside the map, the map at least 200 pixels wide,
the drawing tools clear of the way switch (beside it from 1024) and nothing wider than the window.
`shell-browser.mjs` lost its Wide map step and `focus-ring-browser.mjs` its layout switch.

**Review.** `tc-diff-reviewer` read the diff. Changing `.workspace[data-lookup-view="sidebar"] …`
selectors to `main.workspace …` lowers their weight; it checked every one against the rules it
competes with and found none that now loses (the one that did, the drawing strip, had already been
given `:not([data-start])`). Fixed from its findings: the heading's `position` rules, which only
placed the removed switch (T8R-4); the focus-ring check's header still naming the switch (T8R-5);
the fit check now wants the tools beside the way switch from 1024 (T8R-6) and names 768 as the
tablet's grid (T8R-7). Not changed: the title's 12rem clearance on its right, sized for the switch
and the theme switch together (T8R-3), so a long title wraps a little early; a one-number change.

**Checked,** by Claude, on local production builds in a sealed headless Chrome (ports 32xx and
94xx). `npm test` (327), the type check, lint and the build passed. On a build of `534459a`:
`lookup-views`, `shell`, `focus-ring`, `touch-size`, `circle`, `lookup-start`, `rail-return`,
`responsive`, `icon-align`, `motion`, `map` and `credit` passed. After the review's fixes, on a
build of `23cd0b9`: `lookup-views`, `shell`, `focus-ring`, `icon-align`, `lookup-start` and
`touch-size` passed again.

**Failing before and after, not this task's:** `plot-pane` and `lookup-head` both stop at "drawing
tools off centre … at 1440px", and `palettes` at "moss light selected link"; each fails the same way
on a build of `plan/lookup-layout` at `7144176`. The first two still expect the tools centred,
which the owner replaced on 2026-11-21 with the tools at the strip's right end; task 11 makes
`plot-pane` pass. `interface-browser` was not run: it needs a database.

- **Not verified:** the page at widths between the four measured; a real browser other than
  headless Chrome; the other three palettes; the title's wrap with the 12rem clearance (T8R-3);
  `docs/decisions/screens.md` still describes the Wide map layout (task 12 writes the plan's
  decisions there).


### Task 14: Finish boundary below the map, centred

Added at the owner's request in chat on 2026-11-22 and landed the same day on `plan/lookup-layout`,
on top of task 8's layout. Under Draw on map the drawing's one button sits in a row of its own below
the map, centred under it: Finish boundary, and the Look up that takes its place once an outline or
circle is finished
([Q5](lookup-layout-questions.md#q5-task-14-does-look-up-move-below-the-map-with-finish-boundary)).
The corner count and the hint stay above the map; the button now comes after the map for the
keyboard and a screen reader, as the next step after drawing. The row keeps 6 pixels round the
button for its keyboard ring. Pictures: [1440](pictures/task-14-finish-below-1440.webp) and
[390 under touch](pictures/task-14-finish-below-390.webp).

The new `scripts/finish-place-browser.mjs` measures it at 390 under touch and at 768, 1024, 1440 and
1920: below the map, its middle 0 pixels from the map's, 6.4 pixels of room, the count above; and
once a circle is finished, Look up in the same place. It passed on a local production build of the
task branch, with `shell`, `touch-size` and `outline` beside it.

- **Not verified:** a real phone; a very short window, where the row below the map takes height
  from the map.

## Tasks

### 1. Pictures of the result pane's faults

The owner named the close button, the scroll bar and the squeezed satellite pictures, with "etc".
This task finds the rest and records each before anything moves.

**Done when** a local production build of `main`, given a made-up plot answer (as
`scripts/plot-pane-browser.mjs` does), has been photographed with a plot result open, with and
without satellite pictures, at 1280, 1440 and 1920 pixels wide in light and dark; each fault is
listed under this task with an id (LP-1, LP-2, …), what goes wrong for a person and its picture in
this folder; and the owner has confirmed the list in chat.
**Blocked by** nothing.

The faults found (2026-11-22, a build of `779f77f`, pictures in [`pictures/`](pictures/), named
`before-<width>-<theme>[-pictures]`):

| Id | What goes wrong for a person | Picture |
| --- | --- | --- |
| LP-1 | The satellite pictures are squeezed into half the pane, 73 to 104 pixels wide, so nothing in them can be made out; their captions wrap into narrow columns and "Sentinel-2" breaks over two lines. | [1440, light](pictures/before-1440-light-pictures.webp) |
| LP-2 | The scroll bar runs the pane's whole height, from the rounded top corner beside the close button to the bottom corner, hard against the pane's edge and the boxes. | [1280, light](pictures/before-1280-light.webp) |
| LP-3 | Scrolled, the result passes under the close button and is cut at the pane's top edge: no row of its own holds the close button. | [1440, dark](pictures/before-1440-dark-pictures.webp) |
| LP-4 | The scroll bar appears only once the result outgrows the pane, so everything in it narrows and shifts sideways by 15 pixels when the pictures open (87 to 83 pixels at 1440). | [1440, light](pictures/before-1440-light-pictures.webp) |
| LP-5 | At 1280 "Show satellite pictures" is taller than its words, which sit at its top edge, and it does not match "Print evidence sheet" beside it. | [1280, light](pictures/before-1280-light.webp) |

### 2. The footer without its i button

**Done when** `src/components/AppFooter.tsx` no longer renders the "About this app" `Note`; no
browser check looks for it; and the footer at 390 and 1440 pixels wide shows the lock, its line,
Sign in when signed out, and Privacy, nothing else.
**Blocked by** nothing.

### 3. The map's credit folds after 3 seconds

**Done when** the OSM Foundation's attribution guidelines have been read and what they allow is
written in this task's note (the plan's first open question), and the owner told if they forbid it;
the map's credit is open when the map loads and folded 3 seconds later (P10D-11), or sooner on the
first drag, as MapLibre already does; the i button opens it again and the timer does not fold it
after that; and one browser check shows all three, beside the credit open before 3 seconds.
**Blocked by** nothing.

### 4. The circle on a phone, and Clear

Reported by the owner on 2026-11-22: drawing a circle does not work on a phone, and on a desktop a
circle stays on the map after Clear.

**Done when** the cause of each is found and written in this task's note before it is fixed (the
plan's guess about touch is tested, not assumed); a circle can be drawn by tapping on a phone-sized
touch screen and by clicking on a desktop, and is then looked up; Clear removes a finished circle,
a circle half drawn, and an outline, and "Boundary ready" and Look up go with them; and a browser
check covers the circle drawn by touch and by mouse and Clear removing it, beside Clear on an
outline still working.
**Blocked by** nothing.

### 5. The outline drawn with Terra Draw

**Done when** `PlotMap.tsx` draws outlines with Terra Draw's polygon mode, and its own click
handler and `draft` layers are gone; a line stretches from the last corner to the cursor; the first
corner is highlighted when a click would close the shape; a click on the first corner, a
double-click or Enter finishes, and a double-click no longer zooms in while an outline is open;
Backspace and Ctrl+Z remove the last corner, and Escape drops the outline; a dragged corner can be
moved while drawing; a new corner snaps to the shape's own corners; dragging still pans the map;
the corner count, Finish boundary, Undo and the reopen after finishing read from Terra Draw; the
circle tool still works as task 4 left it; a shape refused as invalid still shows its message; the
MapLibre and Terra Draw entry in `docs/decisions/code.md` notes that the outline now uses Terra
Draw; and `map-browser`, `shell-browser`, `rail-return-browser` and `lookup-views-browser` pass
against the new drawing.
**Blocked by** 4.

### 6. Two toggles

**Done when** the drawing strip shows two switches, [Hand | Pointer] and [Outline | Circle], then
Undo and Clear; exactly one tool is chosen across both; finishing a shape chooses Pointer (P10D-8);
Circle and Pointer cannot be chosen while an outline is half drawn; each glyph keeps its tooltip
and its spoken name; the hint line names the chosen tool; and the strip fits at 768, 1024 and 1440
pixels wide and on a phone.
**Blocked by** 5.

### 7. The drawing guide

**Done when** under Draw on map, with no click for 6 seconds before the first corner or 8 seconds
between corners (P10D-10), a see-through ghost cursor plays the next step on the map: a click for
the first corner, a dashed line growing from the last corner for the next, the first corner pulsing
once three corners are placed, and for a circle a click at the centre and a ring growing out; each
play ends within 5 seconds, fades, and leaves a line of text; moving or zooming the map restarts the
wait; any press, key or wheel stops it at once; it never takes a click; it shows at most twice per
step and stops for a tool once one shape is finished with it, for the rest of the visit; the same
words are said once to the page's hidden status line; under reduced motion it is a still picture
with the text; there is none under Hand or Pointer or once the shape is finished; and a browser
check shows it appearing after the wait, not appearing before it, and leaving on a click.
**Blocked by** 5, 6.

### 8. One layout: map in the middle, result on the right

**Done when** on a desktop the lookup has one arrangement, the map in the middle and the result in
a pane on its right (P10D-3); the Wide map layout, its switch, `VIEWS` and the `data-lookup-view`
rules are gone from `Workspace.tsx` and `LookupWorkspace.module.css`; the start page and its glide
still work; the browser checks that chose a layout no longer do; and the page fits at 768, 1024,
1440 and 1920 pixels wide.
**Blocked by** nothing.

### 9. The chat behind its button

Odyss's chat, as the owner shared it, is in [`odyss/`](odyss/).

**Done when** with a plot result open, the chat shows only as an "Ask about this plot" button at
the foot of the result pane (P10D-2); pressed, it opens under the result in the same column, about
60/40 (P10D-6), each part scrolling on its own and the typing box always in view; the panel has a
header with its title and a close button, an empty screen with one or two "Try asking" questions,
the conversation and the typing box, and no history, new-chat or usage bar (P10D-4); closing and
reopening keeps the conversation while the plot is open; an AI explanation keeps its AI-generated
label; on a phone the same button opens the chat inside the result's sheet (P10D-12); the button's
colours were chosen by the owner from pictures in chat (the plan's second open question); and a
browser check covers closed by default, opening, the stacked layout and closing.
**Blocked by** 8.

### 10. Expand to half the screen

**Done when** a glyph beside the result's close button widens the right column to half the page
and folds the sidebar, and pressing it again shrinks it and opens the sidebar again unless the
person had folded it before (P10D-5, P10D-13); pressing Satellite pictures expands the pane too;
the sidebar's fold state is shared, not local to `Rail.tsx`; the glyph says Expand or Shrink to a
screen reader and is pressed state; how the open chat behaves when expanded was asked of the owner
(the plan's third open question) and built that way; there is no Expand on a phone; and a browser
check covers expand, shrink and the sidebar returning, beside a sidebar folded by hand staying
folded.
**Blocked by** 8.

### 11. The result pane's faults fixed

**Done when** every fault listed in task 1 is fixed or struck by the owner, each with a new picture
at the same width and theme beside the old one; the close button no longer covers the result's
heading; the scroll bar sits clear of the content; the satellite pictures show at a readable size in
the normal and the expanded pane; and `plot-pane-browser` passes.
**Blocked by** 1, 8, 9, 10.

### 13. Shorter, square controls and buttons

Asked for by the owner in chat on 2026-11-22, with a phone screenshot of the way switch, the drawing
tools and Look up.

**Done when** on a touch screen the drawing toggles are square and shorter, and the way switch,
Undo, Clear, Look up, Finish boundary and the lookup's other buttons are shorter to match, each
still at least 24 pixels with its neighbours clear (WCAG 2.5.8); every other button on the lookup
was measured and any that stood out is listed and fixed; the mouse sizes are unchanged; and a
browser check measures them at 390 and 768 pixels wide under touch.
**Blocked by** nothing. Built before task 5, on today's strip, so it ships even if the drawing track
does not; task 6 keeps its sizes.

### 14. Finish boundary below the map, centred

Asked for by the owner in chat on 2026-11-22, during the run: "when in map view, move the finish
boundary button below the map center aligned."

**Done when** under Draw on map the Finish boundary button sits below the map, centred under it,
and the Look up that takes its place once an outline or circle is finished sits there too
([Q5](lookup-layout-questions.md#q5-task-14-does-look-up-move-below-the-map-with-finish-boundary));
the corner count and the hint line stay above the map; the button keeps its keyboard ring clear of
the map's frame; it fits at 768, 1024, 1440 and 1920 wide and on a phone; and a browser check
measures it centred under the map.
**Blocked by** 8, which rebuilds the layout round the map.

### 12. Checks, reviews and the pull request

**Done when** `npm test`, lint, the type check and the build pass on the plan branch; every browser
check this plan touched passes on a fresh local production build, its commit named; the diff review,
`/code-review` and the Next.js and Vercel security scans have run and their findings are fixed or
decided by the owner; `docs/decisions/screens.md` holds the plan's decisions; the pull request from
`plan/lookup-layout` to `main` is open with what was not verified; and the owner has said in chat
whether to merge.
**Blocked by** 1 to 11, 13, 14.
**This one is the user's** at its last step: the merge.
