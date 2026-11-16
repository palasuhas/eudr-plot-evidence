# Plan 6: the redesign from the mockups, tasks

*Written 2026-11-16. Plan: [`redesign.md`](redesign.md). The argument for every choice below is
there.*

**Purpose.** These are the steps from plan 5's pages to the layouts the owner picked from the
ChatGPT mockups, each checked for contrast, for unchanged words and on a phone.

**Summary.** Nothing is started. Tasks 1 to 9 can be built now. Task 10 waits for plan 4. Tasks
11 to 14 each wait for the owner's words, and tasks 7 and 15 hold steps only the owner can do.

**Branches.** `plan/redesign` off `main`. Each task is `task/redesign/<n>-<slug>` off the plan
branch, merged back when its *done when* line is true. At the start of each task, `main` is
merged into the plan branch.

**The mockups** are in
[`../5-interface/chatgpt-design-brief/Chatgpt output/`](../5-interface/chatgpt-design-brief/).
Each task names its file. A mockup gives the layout only: no colour, word or number is copied
from one.

**Every page task also holds these.** `scripts/contrast.test.mjs` and
`scripts/result-colour.test.mjs` pass. The page's result text is unchanged, letter by letter, by
`scripts/result-text-browser.mjs` or the page's own browser check. The window does not scroll at
1440 by 900 and nothing scrolls sideways at 390. Before and after screenshots at 1440 and 390, in
both themes, from a fresh production build, are filed in `screenshots/` here with their commit.

## Progress

| # | Task | Status | Landed | Not verified |
| --- | --- | --- | --- | --- |
| 1 | Colour: gradient, edge and layers | not started | — | — |
| 2 | The theme switch from Odyss | blocked by 1 | — | — |
| 3 | The shared pieces | blocked by 1 | — | — |
| 4 | The lookup page | blocked by 3 | — | — |
| 5 | The country result | blocked by 3 | — | — |
| 6 | The file check result | blocked by 3 | — | — |
| 7 | The three source pictures | not started; the owner's | — | — |
| 8 | Sources and method | blocked by 3 | — | — |
| 9 | The phone | blocked by 2, 4 | — | — |
| 10 | Saved plots and sign-in | blocked by 3, plan 4's tasks 7 to 9 | — | — |
| 11 | To-do: About S3 | blocked by 3, its words | — | — |
| 12 | To-do: Next steps | blocked by 3, its words | — | — |
| 13 | To-do: Settings | blocked by 3, its contents | — | — |
| 14 | To-do: Country overview | blocked by 3, its design | — | — |
| 15 | The name and the logo | not started; the owner's first | — | — |
| 16 | The review | blocked by 4 to 9 | — | — |

## Tasks

### 1. Colour: gradient, edge and layers

**Done when** the main button runs `#4A2A55` into `#A44562` in both themes with white words at
4.5 to 1 or better on both ends. The second-choice button has a gradient border, with its own two
edge colours at 3 to 1 or better on its resting fill and its hover fill, in both themes. Canvas
is `#FAFAF7` and surface `#F4F1EA` in light mode. Raised and overlay are neutral greys the owner
picked from a swatch page shown on a real screen, each a step darker than the layer under it in
light mode and lighter in dark. `scripts/contrast.test.mjs` holds every one of these and is seen
failing on a planted miss. The two copies of the dark values still match. No heading, icon or
rail row carries the accent, and a check fails on a planted one.

**Blocked by** nothing. Open questions 1 and 2 are asked at its start.

### 2. The theme switch from Odyss

**Done when** `src/components/ThemeToggle.tsx` is Odyss's file with only colour names changed,
and a comment at its head names the Odyss commit it was copied from. Any style or helper it
needs comes with it, under the same rule. A choice a visitor stored before the change still
applies. No flash of the wrong theme on load. `scripts/shell-browser.mjs` passes with it, and it
is reachable and usable by keyboard.

**Blocked by** 1.

### 3. The shared pieces

**Done when** the shared-style file holds a tile, a fold, a facts row, a step strip and a summary
tile, and the icons file holds every glyph tasks 4 to 9 need, copied from Lucide with its notice.
A fold is the browser's `<details>`: it opens by keyboard, its height animates on the plan's
lengths, and it is instant under reduced motion. Tiles in a column sit an even gap apart and no
tile sits inside a tile. `scripts/motion.test.mjs` passes with no fifth length.

**Blocked by** 1.

### 4. The lookup page

Mockups: "Plot Evidence Map Interface", "EUDR Plot Lookup in Europe", "Forest Plot Evidence
Lookup".

**Done when** the title, sentence, way picker and tool row take less height than today, measured
and recorded. After a lookup the map is zoomed to the plot, its outline is drawn, and its area
shows beside it. The result pane leads with the forest-map finding as a tile, then the yearly
table, each with its source line under it. No tick and no green appears on the result. The
drawing hint sits on the map. The map's own colours are quieter than the plot's outline.

**Blocked by** 3.

### 5. The country result

Mockup: "EUDR Evidence Lookup for Côte d’Ivoire" (P6D-4).

**Done when** a country result shows the background sentence above two yearly tables side by
side at 1440, stacked at 390, each with its own source line under it and right-aligned tabular
figures. The background is labelled as background and quoted as its source's, with no badge. No
tick and no green.

**Blocked by** 3.

### 6. The file check result

Mockup: "EUDR Plot Check Results Dashboard-2" (P6D-5).

**Done when** a checked file shows the count chip, three summary tiles, and one fold per plot
that lists each fault with its EU source. "The file" and the corrections section are folds, open
before a check and shut once a result is on screen, and each can be reopened. Every tile has the
same gap above and below. The corrected download still makes only the chosen changes:
`scripts/file-check-browser.mjs` passes.

**Blocked by** 3.

### 7. The three source pictures

**This one is the owner's.** Run
[`prompt-source-pictures.txt`](../5-interface/chatgpt-design-brief/prompt-source-pictures.txt),
pick three pictures, and put them in the folder it names.

**Done when** three pictures are in the repo, each recorded with the tool that made it and the
date, and open question 3 is answered.

**Blocked by** nothing.

### 8. Sources and method

Mockup: "EUDR Plot Evidence Sources and Method-1" (P6D-6).

**Done when** each source is a card with a picture, its name, what it is used for, and a facts
row of version, coverage and licence, and the method is a step strip. Every sentence is the
page's present wording. Until task 7 lands, an icon tile stands where each picture goes.
`scripts/method.test.mjs` passes.

**Blocked by** 3. The pictures wait for 7.

### 9. The phone

Mockups: "EUDR Plot Evidence Navigation Drawer", "EUDR Plot Evidence Result Panel".

**Done when** the drawer and the result sheet match tasks 2 to 5 at 390 wide, the sheet's
"look up another" is a second-choice button, and `scripts/phone-browser.mjs` passes.

**Blocked by** 2, 4.

### 10. Saved plots and sign-in

Mockup: "Saved Plots and Sign In Mockup".

**Done when** the two screens plan 4 built use the shared pieces and the mockup's layout: a
search field, a table-shaped list, and the result in the reading pane.

**Blocked by** 3, and by [plan 4](../4-finish/finish-tasks.md)'s tasks 7 to 9. Plan 5's task 6
covers the same screens; whichever lands second builds on the first.

### 11. To-do: About S3

Mockups: "About S3_ Transparent EUDR Evidence", "About S3_ EUDR Evidence Guide".

**Done when** the owner has approved the page's words in a file, the page is built from the
shared pieces with those words, and it is in the rail. It claims nothing the app cannot back.

**Blocked by** 3, and open question 4.

### 12. To-do: Next steps

Mockup: "EUDR Next Steps Workflow Guide".

**Done when** the owner has decided whether the app gives advice, approved the words, and the
page is built and in the rail.

**Blocked by** 3, and open question 5.

### 13. To-do: Settings

Mockups: "EUDR Plot Evidence Settings", "EUDR Plot Evidence Settings Dashboard".

**Done when** the owner has listed what can be set, each setting does something real, and the
page is built. A setting that changes a result says so on that result.

**Blocked by** 3, and open question 6.

### 14. To-do: Country overview

Mockup: "EUDR Country Overview Dashboard".

**Done when** the owner has approved a design that carries no label, colour or word of
judgement on a country, and the page is built to it with every figure sourced.

**Blocked by** 3, and open question 7.

### 15. The name and the logo

**This one is the owner's first.** Run
[`prompt-app-names.txt`](../5-interface/chatgpt-design-brief/prompt-app-names.txt), choose a
name, then run
[`prompt-logo-kit.txt`](../5-interface/chatgpt-design-brief/prompt-logo-kit.txt) with it.

**Done when** the chosen name and mark are in the rail, the page titles and the favicon, and
nowhere does the old name show to a visitor.

**Blocked by** nothing.

### 16. The review

**Done when** every page is shot before and after at 1440 and 390 in both themes, `axe-core`
has run on each in a sealed headless Chrome with its findings fixed or listed, the five-second
test has been answered for each screen, and the owner has looked at the app on a real screen and
a real phone.

**Blocked by** 4 to 9. Open question 9 decides whether this replaces plan 5's task 9.
