# Plan 2: the scaffold, questions answered without you

*Started 2026-11-13. Plan: [`scaffold.md`](scaffold.md). Tasks: [`scaffold-tasks.md`](scaffold-tasks.md).*

**Purpose.** These questions came up while plan 2 ran unattended. Each would have been put to you;
instead the run picked the recommended option, the one that breaks no rule, can be undone by
reverting its task and does only what the plan says, and carried on. They are here for you to
review. Any you would answer differently can be reverted with its task.

**Summary.**

- One entry per question, numbered in the order they came up, naming the task it came from.
- *None selected: blocked* means no option was safe, so that task stopped instead.
- Each task's **Not verified** cell in the task list names the questions answered for it.

## Questions

### Q1. Copy the task list onto `main` after each task?

*From task 2, and every task after it.*

The task-landing routine copies the task list onto `main` after each task, so `main` shows where the
plan stands. The unattended-run rules forbid pushing to `main`.

- **Leave `main` alone during the run** *(Recommended)*. The progress table on `plan/scaffold` is the
  record; it reaches `main` when you conclude.
- **Commit the copy to `main` locally, unpushed.** The shared checkout's `main` moves while you are
  away, under any other session working there.
- **Commit and push it.** Breaks the run's rule against pushing to `main`.

**Selected at first:** leave `main` alone, the only option that pushed nothing to `main`.
**Overruled by the owner, 2026-11-13,** who asked mid-run for the task list on `main`. From task 2
on, the task list and this file are copied onto `main` and pushed after each task, as the
task-landing routine says.

### Q2. Where does the one "Not available" constant live?

*From task 2.*

Task 2's reader has to return "Not available" before task 5, which owns the constant, has run.

- **Create it now in `src/lib/wording.ts`** *(Recommended)*, the plan's one place for fixed text.
  Task 5 adds the component that shows it and reuses the constant.
- **Write the words inline in the reader**, and move them in task 5. Two spellings exist for a while.
- **Copy Odyss's `src/lib/format.ts`** now. Brings in formatting code nothing needs yet.

**Selected:** `src/lib/wording.ts`. One constant from the start, in the place the plan names.

### Q3. What "date" does the forest map's source line give?

*From task 2.*

The plan asks for the source's name, version, date and link. The map has several dates: the year it
shows (2020), its metadata date (28 Nov 2025) and the file's last change on JRC's server (14 Sep 2026).

- **The map's year, 2020** *(Recommended)*, as JRC names the map. It is the date a reader needs to
  judge the evidence.
- **The file's last-changed date**, read from JRC's server on each start. More moving parts, and it
  says when the file was copied, not what it shows.
- **The metadata date.** Not shown anywhere a user would check.

**Selected:** 2020. The version, 4, is given beside it.

### Q4. Keep the map's tile index in memory?

*From task 2.*

The plan says the file's header and tile index stay in the server's memory. The single 38 GB file's
index is about 110 MB, too big for that.

- **Keep only the parsed header in memory, and read the two index entries for a spot by range**
  *(Recommended)*. Two 8-byte reads side by side, then the tile. Nothing about a spot is kept.
- **Load the whole index once per server.** 110 MB per server instance, on every cold start.
- **Use JRC's 10° tiles instead of the single file.** A second file layout to support, for no
  gain shown.

**Selected:** header in memory, index entries by range. It keeps the plan's rule that nothing keyed
by a spot is cached, and a lookup measured 86 ms with the header already read.

### Q5. How does every page render per request?

*From task 4.*

A fresh nonce exists only per request, so a page built ahead of time would carry Next's scripts
without it, and the policy would refuse them. The project has Next's Cache Components on, which
refuses to build a page that waits for a request unless told so.

- **Mark the root layout as rendering per request** *(Recommended)*: `await connection()` and
  `export const instant = false`, as the build's own error message offers. Every page waits for its
  request, like Odyss's.
- **Turn Cache Components off.** A config change the plan does not ask for.
- **Keep a prebuilt shell and render the rest per request.** The shell's scripts carry no nonce and
  are refused, so the page would not work.

**Selected:** the root layout renders per request. It is the one option that keeps the policy and
leaves the project's config alone. The cost: no page is served from a prebuilt copy.

### Q6. How much of Odyss's theme switch comes across?

*From task 5.*

Odyss's switch slides its glyphs open on hover, folds on a phone's results page and shows tooltips,
using its own icon, tooltip and transition code. None of those exist here.

- **Three plain text buttons: Light, System, Dark** *(Recommended)*. Keeps the three-way choice, the
  stored key, the script that applies it before the first paint and the fix for the first render;
  leaves the sliding and folding for the design.
- **Copy it whole**, with its icons, tooltip and transition code. Brings in four files the plan
  leaves for later, for a look the design has not chosen.

**Selected:** three text buttons. The plan says the toggle carries over and Odyss's look does not.

### Q7. Task 8's preview is behind Vercel's sign-in. What now?

*From task 8.*

Task 8 is done when a script drives a Vercel preview in a sealed headless browser. Every preview of
this project answers with a redirect to Vercel's sign-in page, and a sealed browser has no sign-in.

- **Block the task, with everything else ready** *(Recommended)*. The code is on
  `task/scaffold/8-point-lookup`, pushed, and passes on a local production build. You create a
  Protection Bypass for Automation secret and run the script against the preview.
- **Turn Deployment Protection off for previews.** A dashboard setting, and it loosens a guard.
- **Count the local production build as enough and merge.** Does not meet the plan's done-when.

**Selected:** none, so the task is **blocked**. Every option that finishes it needs your dashboard,
a secret, or a looser guard. Steps for you are in task 8's row.
**Settled by the owner, 2026-11-13,** who created the bypass secret the same day; task 8 then
passed on its preview.

### Q8. How much of Odyss's waiting pattern comes across?

*From task 8.*

Odyss's `Waiting.tsx` also holds results to a minimum wait, shows lines one by one, draws a ring
for icon buttons and reserves room for other labels. The lookup form needs none of them.

- **The timing rule, the busy label and the screen-reader line only** *(Recommended)*. Nothing for
  a fast answer, "Looking up…" from 0.4 s, the seconds from 3 s; `waiting.ts` copied as it is.
- **Copy it whole.** Brings in Odyss's `floors.ts` and button styles for features nothing uses.

**Selected:** the timing rule, the busy label and the screen-reader line. The rest arrives with the
first feature that needs it.
