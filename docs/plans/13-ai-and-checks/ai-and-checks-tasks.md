# Plan 13: safer AI answers and checks that stay green, tasks

*Written 2026-11-27. Plan: [ai-and-checks.md](ai-and-checks.md). The argument for every choice below is there.*

**Purpose.** Turn cut-off AI answers, the paste sent to the AI, the failing browser checks and the
React Compiler into seven tasks, each checkable on its own.

**Summary.** Not started; waiting for the owner's go.

**Branches.** `plan/ai-and-checks` off `main`. Each task is `task/ai-and-checks/<n>-<slug>` off the
plan branch, in a worktree of its own, merged back when its done line is true; the `sp-land-a-task`
skill lands each. Merge `main` into the plan branch at the start of each task.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Refuse cut-off answers | not started | — |
| 2 | Settings per model | blocked by 1 | — |
| 3 | Send only the lines needed | blocked by 2 | — |
| 4 | Find the failing browser checks | not started | — |
| 5 | Fix or retire each failing check | blocked by 4 | — |
| 6 | React Compiler on | blocked by 5 | — |
| 7 | Review and deliver | blocked by 1 to 6 | — |

## Progress notes

None yet.

## Tasks

### 1. Refuse cut-off answers

**Done when** an AI answer that stopped for length is refused for every job (`plot-chat`, `explain`,
`summary`, `columns` and the shipment chat), with one plain sentence in `wording.ts` saying the AI ran
out of room and offering to try again or pick another model; the coordinate reader keeps its own
sentence; on screen, the refusal offers to try again as a failed summary does today; a check in
`scripts/` sends a recorded answer marked `length` for each job and is refused, and beside it the
same answer marked `stop` and is shown; the check fails on the unfixed code.

**Blocked by** nothing.

### 2. Settings per model

**Done when** each entry in `ai-models.ts` records whether its model takes a temperature and whether it
reasons, read from OpenRouter's model list on the day and dated in the entry; `ask()` sends
temperature only where it is taken and the lowest reasoning effort where the model reasons; a check
asserts the request body for each model on the menu; a live run of every AI job on both models,
five times each (`ai-repeat-live.mjs`, paid, run only after the owner's go), shows how many
answers were cut, recorded in this task's note.

**Blocked by** 1 (same file).

### 3. Send only the lines needed

**Done when** the server sends the AI only the lines of a pasted text that hold a digit, a compass word
or a coordinate word, and `readLocated` checks the AI's numbers against those lines; a check sends a
paste with a name-only line and shows it absent from the request, and beside it the same paste's
coordinate lines present and read; the notice under the lookup box, the Privacy page, Sources and
method, the decision in `code.md` and the exception in `AGENTS.md` say "the lines with numbers or
directions", the last in words the owner approved; `lookup-intake-browser` passes with recorded
answers.

**Blocked by** 2 (same file).

### 4. Find the failing browser checks

**Done when** every browser check that needs no database, account or paid AI has been run on one fresh
production build of `main`, in a sealed headless browser, and this task's note holds a table: each
check, its commit, pass or fail, and for each failure the failing step and its likely cause; the
checks that need a database, an account or paid AI are listed as not run; the owner has chosen, per
failing check, fix, retire or name an app fault, in the question panel.

**Blocked by** nothing.

### 5. Fix or retire each failing check

**Done when** each failing check from task 4 is fixed and passes on a fresh build, or is deleted with
its reason in this task's note, as the owner chose; an app fault a check found is named, with a
proposed task, not fixed here; a second full run of task 4's checks passes on one build.

**Blocked by** 4, and the owner's choices on it.

### 6. React Compiler on

P13D-2.

**Done when** `babel-plugin-react-compiler` is a dev dependency with its entry in `docs/decisions/code.md`
and `reactCompiler: true` is set in `next.config.ts`, as the installed Next.js docs describe; every
component in `src/` has been run through the compiler, and this task's note lists each one it
skipped and why, with each small fix made and each larger one left and recorded; the
`eslint-plugin-react-hooks` compiler rules report no skip that the note does not name; each
hand-written `useMemo`, `useCallback` and `memo` in a compiled component is gone, and those in a
skipped component stay, named in the note; the map is not rebuilt on a re-render, shown by a
browser check that counts map creations while the lookup is used; task 5's browser checks, the
automated checks, lint, the type check and a production build pass.

**Blocked by** 5.

### 7. Review and deliver

**Done when** the plan branch has had a diff review, `/code-review` and the Next.js and Vercel security
scans, with ids that start `P13-`; the owner has answered each finding; the fixes are on the branch;
a pull request is open with GitHub's checks and Vercel's preview passing; this task list's progress
table and notes are filled in; `docs/status.md` records it.

**Blocked by** 1 to 6.
