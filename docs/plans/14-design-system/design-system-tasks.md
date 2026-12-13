# Plan 14: one design system, tasks

*Written 2026-12-13. Plan: [design-system.md](design-system.md). The argument for every choice below is there.*

**Purpose.** Turn the owner's chosen scales into ten tasks, each checkable on its own, that end with
every screen on one system and a check that keeps it there.

**Summary.** Written 2026-12-13; no task started. Tasks 1 to 3 can start now. Tasks 4 to 9 wait for
plan 13's pull request (#68) to be merged or closed.

**Branches.** `plan/design-system` off `main`. Each task is `task/design-system/<n>-<slug>` off the
plan branch, in a worktree of its own, merged back when its done line is true; the `sp-land-a-task`
skill lands each. Merge `main` into the plan branch at the start of each task.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Write the scales into the shared styles | not started | — |
| 2 | The scale check, with today's strays listed | blocked by 1 | — |
| 3 | The reference page | blocked by 1 | — |
| 4 | Small pages: file check, account, settings, draw guide | blocked by 2, plan 13 | — |
| 5 | The map's pieces | blocked by 2, plan 13 | — |
| 6 | Plot chat and the save form | blocked by 2, plan 13 | — |
| 7 | Reading pages | blocked by 2, plan 13 | — |
| 8 | Landing page | blocked by 2, plan 13 | — |
| 9 | Lookup page | blocked by 4 to 8 | — |
| 10 | Review and deliver | blocked by 9 | — |

## Progress notes

None yet.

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
