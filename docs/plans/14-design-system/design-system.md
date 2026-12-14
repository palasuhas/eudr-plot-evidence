# Plan 14: one design system

*Written 2026-12-13. Tasks: [design-system-tasks.md](design-system-tasks.md). **Shipped** 2026-12-14: all ten tasks squash-merged into `main` through PR #72 as `e9d1b12`, after a final review (ids `PR72-`). Nothing here is repeated there. The owner's answers: [design-system-questions.md](design-system-questions.md). The measurement this plan argues from: [inventory.html](inventory.html).*

**Purpose.** Deforest Lens looks slightly different from screen to screen. The same heading is two
sizes on two pages, cards round their corners four ways, and gaps come in 92 sizes. Nobody chose
this: each screen was polished on its own, and nothing stopped a hand-typed value. A person sees an
app that feels assembled rather than designed, and every new screen makes it worse. This plan
writes the owner's chosen scales into the app, moves every screen onto them one at a time, and adds
a check that keeps them there.

**Summary.**

- The scales the owner chose on 2026-12-13 go into the shared styles: eight text sizes, five corners,
  twelve gaps, four weights, every colour from the palette, two shadows.
- A check lands early and fails on any new off-scale value. It starts with a list of today's strays,
  and each screen task shortens that list, so the drift stops on day one and ends with the last task.
- Screens move over smallest first and the lookup last, each with before and after pictures that
  the owner approves.
- One way of styling: classes and shared looks. A page style file survives only where classes say a
  thing badly.

## What the owner decided

| ID | Decision |
| --- | --- |
| P14D-1 | Approach: measure, choose the scales, name the shared pieces, write a reference page, move screens one at a time, then guard (owner, 2026-12-13, "start step 1", "start step 2"). |
| P14D-2 | Text: the six sizes plus two display sizes that grow with the window; three named exceptions (DS-Q1). This reopens plan 6's closed scale by two sizes. |
| P14D-3 | Corners: 6, 8, 12, 16 and fully round (DS-Q2). |
| P14D-4 | Gaps and padding: 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64; 2 and 6 only inside small controls (DS-Q3). |
| P14D-5 | Weights: 400, 500, 600, 700; 650 becomes 600 and 750 becomes 700 (DS-Q4). |
| P14D-6 | The result figures' wash and the map legend's green become named palette colours (DS-Q5, DS-Q6). |
| P14D-7 | Two shadows, card and float; everything over the map takes float (DS-Q7). |
| P14D-8 | Classes and shared looks; a page style file only for the map library's parts, print, complex "when this contains that" rules and, from task 4, an animation of several parts on one timeline, using named values only (DS-Q8; owner, 2026-12-13). |
| P14D-9 | The reference page is an app page at `/design`, shown on a laptop and on preview links, answering 404 on the public site (DS-Q9, task 3). |

## The shape

Most of the system already exists. Plan 5 wrote the six text sizes, three corners and two shadows
into `globals.css`, and switched Tailwind's own sizes off so a seventh size cannot be typed as a
class. Plan 6 built the shared looks in `ui.ts`. What broke down is everything outside those two
files. The page style files could type any value, and they did. So this plan is mostly folding and
guarding, with a little adding.

### The scales, in one place

The new values go where the old ones live: text sizes, corners and shadows in the `@theme` block of
`globals.css`, colours in `palettes.css`, so each palette can set its own. They are:

- **Two display sizes.** Each grows with the window between a fixed smallest and largest size,
  written once as a named size. Today's 13 hand-made growing sizes on the landing and lookup pages
  collapse into them.
- **A large corner**, 16 pixels.
- **The gap list.** Tailwind's gap classes are a multiplier, so `gap-7` (28 pixels) is legal to it.
  The list is enforced by the check, not by Tailwind, and written in the decision record.
- **Named colours** for the figures' wash, a pair with light and dark versions per palette, and for
  the JRC map's green, one value for every palette because it must match the map's picture.

The scale itself is a convention, so its reasons and its numbers go into
[`screens.md`](../../decisions/screens.md) as one decision entry. `AGENTS.md` keeps only a pointer.

### The check, early and shrinking

A check that lands last protects nothing during the work, and one that demands zero strays on day
one cannot land at all. So the check lands second. It reads every style file and every class in the
code, the way the inventory script does. It fails on any value off the scale that is not on a
written list of today's strays, each with its file. A screen task removes its file's entries as it
fixes them, and the check then fails if one comes back. The last task deletes the empty list.

It reuses the inventory script's reading code rather than writing a second reader, so the inventory
and the check can never disagree about what counts as off the scale.

### Screens, one at a time

Each screen task moves one page style file, or one group of small ones, onto the scales and the
shared looks. The work follows the same steps each time:

1. Pictures before: light, dark and phone, from a fresh production build in a sealed headless
   browser.
2. Fold each value to its scale step, move what classes can say into classes, and keep in the file
   only what P14D-8 allows.
3. Pictures after, set beside the before pictures for the owner.
4. Remove the file's entries from the check's list, and rerun that screen's browser checks.

A fold changes how a screen looks, slightly. Screens the owner already approved will shift by a
pixel or two, and a few things move more: the result's table headings get lighter, the map's
controls get the float shadow. That is why every task shows its pictures, and why the owner
approves each one before it merges.

### The reference page

The inventory shows what is there. The reference page shows what should be: each size, corner, gap,
colour and shared look, drawn from the real code in light and dark, with a line on when to use it.
It lives at `/design` in the app, hidden on the public site (P14D-9).

## The order

The scales come first because everything else checks against them. The check comes second so it
guards the rest of the work. The reference page comes third, so the screen tasks have one place to
look up a value. Screens go smallest first. The small files teach how much a fold changes a screen
before the 772-line lookup file is touched, and the lookup goes last because it is the most-used
screen and the most recently approved.

Plan 13's pull request ([#68](https://github.com/palasuhas/eudr-plot-evidence/pull/68)) is open and
fixes or retires failing browser checks, including `lookup-box` and `pane-shots`. The screen tasks
rerun those same checks. They start once that pull request is merged or closed, so this plan's
pictures and checks are measured against the same set. The first three tasks touch no screen and
can start now.

## Deliberately not in this plan

- **New looks.** No new component designs, colours or fonts beyond what the owner chose in DS-Q1 to
  DS-Q8. This plan makes the existing design consistent; it does not redesign it.
- **The palette chooser.** It stays hidden (plan 11). The new palette colours are written for every
  palette, so turning it back on later needs nothing from this plan.
- **Line heights and letter spacing.** Each text size already carries its line height. The landing
  page's tight letter spacing goes with its display sizes. A separate scale for these waits for the
  owner to ask.
- **Motion.** Plan 5 already wrote four lengths, and `motion.test.mjs` holds them.
- **A component library or design tool.** No Storybook and no Figma file. Both would be new
  dependencies doing what the reference page does.

## Open questions

- **Where does the reference page live?** Answered in task 3: in the app, hidden on the public
  site (DS-Q9, P14D-9).
- **The exact display sizes.** DS-Q1 chose two growing sizes. Their smallest and largest values come
  from the landing page's current headings and are set in task 1, with pictures for the owner.
- **Does the lookup task split?** `LookupWorkspace.module.css` holds the start page, the intake row,
  the toolbar, the result and its phone sheet. If its first pictures show many visible changes, the
  task may split into the start and intake, then the result.
- **Plan 13's dependency** is written here only. Plan 13's documents sit on its open pull request's
  branch, so they were not edited.
