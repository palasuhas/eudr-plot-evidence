# Plans

**Purpose.** A plan says what a body of work was going to be, before anyone built it. It is the one
document here that can be wrong on the record, and the wrong parts are the valuable ones: they show
where the thinking moved. This page lists every plan the repo has had and where each one stands.

**Summary.**

- **A plan is never deleted**, not when it ships, not ever. It is marked shipped and left, and none
  is rewritten to agree with the code. Every other document is written afterwards, so it is correct
  by construction.
- A rule that came out of a plan is copied into [`../decisions/`](../decisions/), never moved,
  because rules are read from there.
- A plan is a folder of two documents, the plan and its task list. The `sp-write-a-plan` skill
  writes them, and `sp-land-a-task` takes each task from branch to merge.

→ [`../decisions/process.md#a-plan-document-is-never-deleted`](../decisions/process.md#a-plan-document-is-never-deleted)

**A plan is a folder of its own**, `<name>/`, and it holds:

- `<name>.md`, the plan: what the work is for, the order, what is deliberately out, the open
  questions.
- `<name>-tasks.md`, the task list: one numbered task per item, what *done* means for each, and what
  has to land first. It **opens with a progress table**, one row per task: number, task, status
  and what was not verified, each a short phrase; the full record goes under it, in *Progress
  notes*. A task's row is filled in on its task branch, before it merges.
- `<name>-questions.md`, only if building the plan raised decisions nobody said out loud: what was asked,
  which way it went, and how to undo it. Questions the plan opened with stay in the plan.
- Anything else the work produces: a measurement, a sketch, a screenshot it argues from.

→ [`../decisions/process.md#a-plan-and-its-task-list-are-two-documents`](../decisions/process.md#a-plan-and-its-task-list-are-two-documents),
[`../decisions/process.md#a-tasks-progress-is-written-into-its-task-list-before-it-merges`](../decisions/process.md#a-tasks-progress-is-written-into-its-task-list-before-it-merges)

**A project that works in sprints files each plan under its sprint**: `<sprint>/<name>/`. Plans that
build in a sequence number their folders, never the files in them: `<sprint>/<n>-<name>/<name>.md`.
That sprint gets a `README.md` holding the order and any cross-plan dependency.

One row per plan, added the day the plan is written.

| Plan | What it was | Status |
|---|---|---|
| [`1-foundation/`](1-foundation/foundation.md) | Environments, database roles and row rules, sign-in, storage and backups, on Neon and Vercel | Written 2026-11-05. On hold from 2026-11-13, when the owner decided Deforest Lens v1 stores nothing; plan 2 took over its repo, settings and CI tasks. **Superseded 2026-11-15 by plan 4**, which folds in its design for Deforest Lens (its tasks 4 to 8 and 10); its object-storage trial is not needed |
| [`2-scaffold/`](2-scaffold/scaffold.md) | Deforest Lens's skeleton: repo and Vercel, safety plumbing adapted from Odyss, the forest map read from Node.js, and a point lookup working on a preview. No database or sign-in | **Shipped.** Written and approved 2026-11-13, with a stateless v1, and built the same day: all ten tasks merged into `main` through PR #2 at `0a246a4`. The owner ruled on its three open recommendations on 2026-11-13, before plan 3 was written: see plan 3's summary |
| [`3-plot-lookup/`](3-plot-lookup/plot-lookup.md) | The plot lookup: outline, point with a circle and country, with GFC2020, TMF, Hansen and Sentinel-2 pictures on click, a drawable map, and each line labelled evidence or background | **Shipped.** Written and approved 2026-11-13, and built the same day by an unattended run: tasks 1 to 7, 9 and 10 merged on `plan/plot-lookup`, and into `main` through PR #3 at `49ee0aa` on 2026-11-14. TMF is read for countries only (owner, Q4). Task 8, the owner's firewall rule, was done through plan 4's task 2 on 2026-11-17. Task 11's checks ran on the `plan/finish` preview on 2026-11-18 through plan 4's task 19 and passed, except that the Côte d'Ivoire outline was pasted rather than drawn |
| [`4-finish/`](4-finish/finish.md) | Finishing Deforest Lens v1 to every requirement of the course's brief: the EU plot-file check with a corrected download, a CSV reader and whole-file lookup; accounts and saved plots on Neon with Better Auth, row-level security and delete my data (plan 1's design); three AI features through OpenRouter; the evidence sheet; then an interface review, README, security pass, reviewed pull request, evaluation on the live site, showcase and presentation | Written and approved 2026-11-15; 29 tasks (26 to 29 added on 2026-11-17 and 18). Tasks 1 to 24 and 26 to 29 are done and merged into `main`, through PRs #4 (`b4d7b73`), #7 (`f4f50e0`), #9 (`4201094`, 2026-11-19, the live site) and #11 (`51a80e1`, 2026-11-19). Task 25, the presentation, is started: outline approved and the slides built as a PowerPoint in the approved brand kit on `task/finish/25-presentation` (2026-11-19), not rehearsed; task 21's step 8 waits on plan 7's task 8; task 10 waits on its first scheduled backup. Its questions are in [`finish-questions.md`](4-finish/finish-questions.md) |
| [`5-interface/`](5-interface/interface.md) | The interface: one workspace with a rail, the map and a reading pane; a pistachio palette measured from photographs; Public Sans; Odyss's design system without its look. Two studies sit beside it: what Odyss's design teaches, and the free libraries checked one by one | Written 2026-11-16 and revised the same day. 9 tasks: 1 to 5, 7 and 8 built by an unattended run on 2026-11-16 and merged into `main` through PR #5 at `27c2bb3` the same day, with both reviews' fixes; palette and words approved by the owner the same day. Not approved as a whole. Task 9 struck for plan 6's task 16. Task 6 built on 2026-11-19 as plan 6's task 10, merged into `main` through PR #12 at `9c269b4` |
| [`6-redesign/`](6-redesign/redesign.md) | The redesign from the ChatGPT mockups: the layouts the owner picked for the lookup, the country result, the file check and the sources page; an aubergine-into-berry main button, a gradient-edged second button and warm ivory layers; Odyss's theme switch copied; four new pages as to-dos | Written 2026-11-16 from the owner's picks in chat (P6D-1 to P6D-22). Not approved as a whole. Tasks 1 to 6, 8 and 9 built by an unattended run on 2026-11-16 on `plan/redesign`, merged into `main` by PR #6 at `5f5f916` the same day, after the owner approved the colours. Tasks 17 (result labels), 11 (About) and 10 (My plots and sign-in, with plan 5's task 6) built on 2026-11-19 and merged into `main` through PR #12 at `9c269b4` the same day; PR #15 adds the source pictures, Next steps, Country overview and brand assets. Its tracker records the browser review. Account Settings is in review. Analysis and language settings await a separate plan |
| [`7-agent-fences/`](7-agent-fences/agent-fences.md) | Stronger fences for the coding agent, from A1 to A5 of [`agent-access.md`](../agent-access.md): a trial of what a deny rule and a hook really stop, a checked-in fence file against live deploys and force-pushes, a commit check that keeps code off `main`, an alarm on GitHub, GitHub's own rule on `main`, a smaller GitHub key for the agent, the `vercel` tool signed out, the Neon tool kept off the live database, and a check that the launch key is gone | Written 2026-11-18 with ten choices the owner made in the question panel (P7D-1 to P7D-10); an eleventh, P7D-11, added task 11 on 2026-11-19. Two questions are open: the key box, and how the Neon tool stops reaching the live database. Approved by the owner 2026-11-18; nothing started. 11 tasks; 5, 6, 7, 10 and 11 are the owner's. Its tasks 1, 7 and 10 wait for plan 4's unattended runs to end, and its task 8 is proven at plan 4's task 21, whose step 8 names it (2026-11-18) |
| [`8-model-menu/`](8-model-menu/model-menu.md) | A menu of cheap AI models for Deforest Lens's three AI helpers: the person picks which model answers, each answer names its model, and only models tried live against Deforest Lens's rules go on the menu | **Shipped.** Written and approved 2026-11-19; all five tasks built the same day and squash-merged into `main` through PR #13 at `5476923` after its review |
| [9-evidence-intake/](9-evidence-intake/evidence-intake.md) | Sort dropped files and pasted notes into reviewable places, then answer questions with cited shipment and map evidence | **Merged, switched off.** Backend verified on a protected Preview with synthetic shipments, then merged as `3a475a4` (PR #29, 2026-11-20) with the feature off. Tasks 9 to 11 were built on 2026-11-20 and merged into `main` through PR #34 after its review. Production still needs migration `0010` and the switch, both the owner's. [Results and rollout gates](9-evidence-intake/preview-verification.md) |
| [`10-lookup-layout/`](10-lookup-layout/lookup-layout.md) | The lookup's panes, drawing and guide: one layout with the map in the middle and the result on the right, the chat behind an "Ask about this plot" button and stacked under the result, Expand to half the screen with the sidebar folded, the outline drawn with Terra Draw, two drawing toggles, a ghost-cursor guide when a person hesitates, the circle's two faults, and small fixes to the footer, the map credit and the result pane | Written 2026-11-22 from the owner's nine points and thirteen answers in the question panel (P10D-1 to P10D-13), with [research notes](10-lookup-layout/research.md). Approved by the owner the same day, who asked for an unattended run in a new session. 12 tasks, all before the presentation (P10D-1) |
| [`11-lookup-polish/`](11-lookup-polish/lookup-polish.md) | Compact input and map controls, code-first AI extraction with auth return, summary/chat sequence, save naming dialog, resize handles and organised Settings | **Shipped.** Merged into `main` through [PR #50](https://github.com/palasuhas/eudr-plot-evidence/pull/50) at `8633c15` on 2026-11-23, with its review's fixes. [Task evidence](11-lookup-polish/lookup-polish-tasks.md) |
| [`12-lookup-fit/`](12-lookup-fit/lookup-fit.md) | The owner's thirteen points after plan 11: the start page's help line, a working Swap, map controls in dark mode, a roomier input row beside a result, the drawing bar without its panel, window titles in the corner row, one row of result actions, and a result that fits a 1366×768 window until pictures or a summary are asked for | Written 2026-11-23 from the owner's points and four answers in the question panel (P12D-1 to P12D-4). Built the same day, all 11 tasks (one added by the owner), reviewed, and **shipped**: merged through PR #55 on 2026-11-24. [Task evidence](12-lookup-fit/lookup-fit-tasks.md) |

**Historical prose keeps the old names.** Where a plan names the project, a file or a storage key by
what it was called at the time, that is left alone. Editing it would make the record a fiction.
