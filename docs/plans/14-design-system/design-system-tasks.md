# Plan 14: one design system, tasks

*Written 2026-12-13. Plan: [design-system.md](design-system.md). The argument for every choice below is there.*

**Purpose.** Turn the owner's chosen scales into ten tasks, each checkable on its own, that end with
every screen on one system and a check that keeps it there.

**Summary.** Written 2026-12-13. Tasks 1 and 2 are done on the plan branch. Plan 13's pull request
(#68), which tasks 4 to 8 waited for, merged on 2026-12-13, so tasks 3 to 8 can start.

**Branches.** `plan/design-system` off `main`. Each task is `task/design-system/<n>-<slug>` off the
plan branch, in a worktree of its own, merged back when its done line is true; the `sp-land-a-task`
skill lands each. Merge `main` into the plan branch at the start of each task.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Write the scales into the shared styles | done, not merged into main (on plan/design-system) | the new values on a real screen; no page uses them yet |
| 2 | The scale check, with today's strays listed | done, not merged into main (on plan/design-system) | inline styles in code are not read |
| 3 | The reference page | not started | — |
| 4 | Small pages: file check, account, settings, draw guide | not started | — |
| 5 | The map's pieces | not started | — |
| 6 | Plot chat and the save form | not started | — |
| 7 | Reading pages | not started | — |
| 8 | Landing page | not started | — |
| 9 | Lookup page | blocked by 4 to 8 | — |
| 10 | Review and deliver | blocked by 9 | — |

## Progress notes

### Task 1: Write the scales into the shared styles

Done 2026-12-13 on `task/design-system/1-scales`, merged into `plan/design-system` the same day.
`main` was merged into the plan branch first (`275a52e`); its only clashes were the plan 13 and
plan 14 entries in `docs/status.md` and `docs/plans/README.md`, settled by keeping both.

- **`globals.css`** names two display sizes and the large corner. `display-lg`, the landing hero's,
  is `clamp(36px, 14cqi, 88px)`: it grows with the width of its column, as the hero does today,
  because a vw-based size first tried, `clamp(40px, 6px + 4.45vw, 88px)`, broke the hero onto
  three lines on a 768-pixel tablet, where its column beside the picture is narrower than on a
  phone. `display`, the landing sections' and the lookup title's, is
  `clamp(28px, 16px + 1.65vw, 40px)`. Each carries today's line height and letter spacing.
  `--radius-main` is 16 pixels.
- **`palettes.css`** names the figures' wash, `--figure-wash-from` and `--figure-wash-to`, with
  today's values in light and dark, in the block every palette takes; no palette overrides it, so
  all four keep Paper and moss's wash as before. `--map-jrc-forest` is `#4d9221`, once for all.
- **`screens.md`** holds the scale as one entry, *One scale for type, corners, gaps, weights,
  colours and shadows*, and `AGENTS.md`'s *Conventions* points to it.
- **`contrast.test.mjs`** measures the figure's ink, the label's result green, result red and
  muted, and body words against both ends of the wash, in all four palettes and both modes. All
  eight pass. Beside it, the same check run with the wash's second end set to `#7a7a7a` failed,
  naming all five words; the value was then put back.
- **The owner approved the two display sizes** on 2026-12-13 from pictures of the landing page and
  the lookup start page, today against proposed, at 1440, 768 and 390 pixels wide, light and dark
  ([landing, light](pictures/task-1-display-sizes-landing-light.webp),
  [landing, dark](pictures/task-1-display-sizes-landing-dark.webp),
  [lookup, light](pictures/task-1-display-sizes-lookup-light.webp),
  [lookup, dark](pictures/task-1-display-sizes-lookup-dark.webp)). They were drawn in a sealed
  headless Chrome over a production build of this branch, with the new sizes set on the headings by
  script, since no page uses them yet. Measured, light, today → proposed: the hero 68 → 68 at
  1440, 36 → 36 at 768 and 46 → 50 at 390; the sources heading 40 → 39.8 at 1440 and 26.4 → 28 at
  390; the lookup title 41.6 → 39.8 at 1440 and 28 → 28 at 390.
- **Left for task 8:** the three "How it works" step titles are not drawn at `display`. At that size
  "Read the evidence" wraps on a 768-pixel tablet, where it is 22.4 pixels today. A text size from
  the six is recommended for them instead.
- **Checks,** on this branch: `npm test`, 375 of 375 passing, none skipped; lint; the type check; the production build. The links check passes with the new links into `screens.md`.

**Not verified:** the new values on a real screen, since no page uses them until tasks 5 to 9; the
pictures' sizes are set by script, so the hero's short-window cap (`9svh`) was copied in by hand;
real phones, Safari and Firefox.

### Task 2: The scale check, with today's strays listed

Done 2026-12-13 on `task/design-system/2-scale-check`, merged into `plan/design-system` the same
day, after `main` was merged into the plan branch.

- **One reader.** The inventory script's reading code moved, unchanged in what it finds, into
  `scripts/design-reader.mjs`. `design-inventory.mjs` now calls it. The inventory page written
  after the move is byte-identical to the one written before it, on the same commit and build.
  Its line lookup was rewritten to halve a list of line starts instead of counting from the top,
  which took a read of `src/` from seconds to a quarter of one; the page stayed identical.
- **The scale's rules,** `onScale` in the same file: a text size, corner or shadow in a style file
  or class must be a named value (P14D-8), so one typed by hand is off even when its number is
  right; a gap is judged by its pixels against the list, 2 to 64; a weight must be 400, 500, 600
  or 700; every hand-typed colour is off. The display sizes count as named, as a class or a
  `var()`.
- **The check,** `scripts/design-scale.test.mjs`, runs under `npm test` with no build, since GitHub
  runs the tests first. It fails on a value off the scale that is neither a named exception nor on
  the list, saying the file, line and value, and fails when the list holds a stray the code no
  longer has, saying to take it off. Four tests: the real code passes; each exception is still in
  the code; on a copy with `font-size: 14px` added to `check.module.css` and a `rounded-[5px]` class
  in a new file it fails, naming both, and the copy without them passes; on a copy with one listed
  stray fixed it reports exactly that stray as fixed.
- **Five named exceptions,** from DS-Q1 and DS-Q6, written in the check with their reasons: the
  16-pixel dropdown on a touch screen (`globals.css`), the 16-pixel lookup text box on a touch
  screen (`LookupWorkspace.module.css`), the print page's `10pt`, the chat's source number at `.75em`,
  and the chat's fade mask, `#000`.
- **The starting count,** in `scripts/design-scale-strays.json`: **291 uses, as 166 entries, in 14
  files.** By kind: 236 gaps, 21 text sizes, 17 corners, 7 weights, 7 colours and 3 shadows (the
  five exceptions are not counted). By file, most are in `LookupWorkspace.module.css` (95),
  `editorial.module.css` (67), `landing.module.css` (41) and `PlotChat.module.css` (40).
- **Checks,** on this branch: `npm test`, 379 of 379 passing, none skipped; lint; the type check.
  The build was not rerun, since no app code changed.

**Not verified:** inline `style={{}}` values in code, which the reader has never read; a class
built from parts at run time, which a text search cannot see. The inventory page still sorts
values by its own older rules (any multiple of 4 counts as a gap on the scale, every weight
counts), so it and the check disagree on what is off the scale until task 10 moves the page onto
`onScale`.

## Tasks

Every screen task (4 to 9) follows the four steps in the plan's *Screens, one at a time*: pictures
before, fold, pictures after for the owner, then shorten the check's list and rerun that screen's
browser checks. Its done line names only what is particular to it.

### 1. Write the scales into the shared styles

Add the two display sizes, the 16-pixel corner, the figures' wash and the JRC map green to
`globals.css` and `palettes.css`, and write the scale as one decision entry in `screens.md`, with
`AGENTS.md`'s *Conventions* pointing to it. No screen changes look in this task.

**Done when**

- `globals.css` names the two display sizes, each with its smallest and largest value, and the
  large corner. The owner has seen the two display sizes drawn at desktop and phone width and
  approved their values.
- `palettes.css` names the figures' wash, in light and dark, for every palette, and the JRC green
  once for all.
- `screens.md` holds the scale: the eight sizes, the three text exceptions, the five corners, the
  gap list, the four weights, the two shadows and the styling rule of P14D-8, each with its reason.
- `contrast.test.mjs` covers the new wash against the text that sits on it, in every palette and
  both themes, and passes.
- `npm test`, lint, the type check and the build pass.

**Blocked by** nothing.

### 2. The scale check, with today's strays listed

A check in `scripts/` that fails on any off-scale text size, corner, gap, weight, shadow or
hand-typed colour, in a style file or a class, unless it is on a written list of today's strays.
It reads the code with the inventory script's reader, moved into a shared module both use.

**Done when**

- `scripts/design-scale.test.mjs` runs under `npm test` and passes on the plan branch.
- The list of strays names each value with its file, and its length is recorded in the progress
  notes as the starting count.
- Beside the check, the same check run on a copy with one new stray added (a `font-size: 14px` in
  a style file, and a `rounded-[5px]` class) fails, naming the file and value; and the same copy
  without them passes.
- `scripts/design-inventory.mjs` uses the same reader and its page shows the same counts as before
  the move.

**Blocked by** 1.

### 3. The reference page

One page that draws every scale value and shared look from the real code, in light and dark, with a
line on when to use each. Where it lives is the plan's first open question; this task asks it first.

**Done when**

- The owner has chosen where the page lives, recorded in the questions file as DS-Q9.
- The page shows the eight text sizes, five corners, gap list, four weights, every palette colour,
  both shadows and every shared look in `ui.ts`, each drawn with the app's own built styles.
- It is checked in light, dark and at 390 pixels wide, with pictures in the progress notes.
- It cannot drift from the code: it is drawn by the app or generated from it, and the generator, if
  any, runs in `npm test` or the build.

**Blocked by** 1.

### 4. Small pages: file check, account, settings, draw guide

`check.module.css`, `AccountFrame.module.css`, `Settings.module.css` and `DrawGuide.module.css`.
The draw guide's pointer takes the float shadow, and its spotlight uses the scrim colour.

**Done when**

- Each of the four files holds only what P14D-8 allows, or is deleted.
- The check's list holds no entry for any of them.
- The owner has approved the before and after pictures of the file check, sign-in, settings and the
  draw guide.
- `file-check-browser`, `account-browser` and `guide-browser` pass on a fresh build. A failure
  caused by this task is fixed; any other failure is reported and not fixed here.

**Blocked by** 2 and plan 13's pull request (#68) being merged or closed.

### 5. The map's pieces

The map rules in `globals.css` and the map's code in `PlotMap.tsx`. Every control over the map takes
float. The legend swatch uses the named JRC green, and its `rounded-sm`, which does nothing today,
becomes a scale corner. The map's three hand-made buttons (`PlotMap.tsx` near lines 899, 912 and
918) and its Retry button move onto shared looks, or get one if none fits, with the owner's
approval.

**Done when**

- No colour, corner or shadow in the map's rules or code is off the scale, and the check's list
  holds no map entry.
- The owner has approved pictures of the map in light and dark, with the zoom buttons, the credit,
  the layer menu and the drawing bar showing.
- `map-browser`, `map-controls-browser`, `credit-browser` and `drawing-tools-browser` pass on a
  fresh build.

**Blocked by** 2 and plan 13's pull request (#68).

### 6. Plot chat and the save form

`PlotChat.module.css` and `SavePlot.tsx`. The chat bubbles' corners and gaps fold. `text-18` in
the save form, which does nothing today, becomes a scale size.

**Done when**

- `PlotChat.module.css` holds only what P14D-8 allows, or is deleted, and the check's list holds no
  entry for it or `SavePlot.tsx`.
- The owner has approved pictures of a chat with a question, an answer and its sources, and of the
  save form.
- `chat-button-browser` and `ai-browser` pass on a fresh build, or are reported if they need a paid
  AI call.

**Blocked by** 2 and plan 13's pull request (#68).

### 7. Reading pages

`editorial.module.css`: About, Sources and method, Privacy, next steps and the countries pages.

**Done when**

- `editorial.module.css` holds only what P14D-8 allows, or is deleted, and the check's list holds no
  entry for it.
- The owner has approved pictures of two reading pages in light, dark and phone.
- `links.test.mjs` and the reading pages' browser checks pass.

**Blocked by** 2 and plan 13's pull request (#68).

### 8. Landing page

`landing.module.css`. Its 11 growing sizes move onto the two display sizes; its gaps and corners
fold.

**Done when**

- `landing.module.css` holds only what P14D-8 allows, and the check's list holds no entry for it.
- The owner has approved pictures at 1440×900, 1280×600, 768×1024 and 390×844, light and dark.
- `landing-fold-browser` passes at its 20 sizes.

**Blocked by** 2 and plan 13's pull request (#68).

### 9. Lookup page

`LookupWorkspace.module.css`, 772 lines: the start page, the intake row, the toolbar, the result and
its phone sheet. The title moves to the smaller display size, the lookup box and result card take
the large corner, the figures take the named wash, the table headings become semibold, and the
toolbar's outline becomes a border. If the first pictures show many changes, the task splits into
start and intake, then the result, before any code moves (the plan's third open question).

**Done when**

- `LookupWorkspace.module.css` holds only what P14D-8 allows, and the check's list holds no entry
  for it.
- The owner has approved pictures of the start page, a plot result, a point result and a country
  result, at 1440, 1366×768 and 390, light and dark.
- Every lookup browser check that plan 13 left passing still passes on a fresh build.

**Blocked by** 4, 5, 6, 7 and 8. The small files go first so the size of a fold's change is known
before the largest file is touched.

### 10. Review and deliver

**Done when**

- The check's list of strays is empty and deleted, and the check passes with none.
- The inventory, rerun on the plan branch, shows nothing off the scale outside the named exceptions,
  and its page is saved beside the first as `inventory-after.html`.
- A diff review and a security scan of the whole plan branch have run, and each finding is fixed or
  answered by the owner.
- `npm test`, lint, the type check and the build pass; a pull request from `plan/design-system` is
  open, with a Vercel preview.
- `docs/status.md`, `docs/plans/README.md` and this progress table are up to date.

**Blocked by** 9.
