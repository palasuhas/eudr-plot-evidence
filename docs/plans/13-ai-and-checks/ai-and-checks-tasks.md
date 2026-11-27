# Plan 13: safer AI answers and checks that stay green, tasks

*Written 2026-11-27. Plan: [ai-and-checks.md](ai-and-checks.md). The argument for every choice below is there.*

**Purpose.** Turn cut-off AI answers, the paste sent to the AI, the failing browser checks and the
React Compiler into seven tasks, each checkable on its own.

**Summary.** Started 2026-11-27 at the owner's go. Progress is in the table below.

**Branches.** `plan/ai-and-checks` off `main`. Each task is `task/ai-and-checks/<n>-<slug>` off the
plan branch, in a worktree of its own, merged back when its done line is true; the `sp-land-a-task`
skill lands each. Merge `main` into the plan branch at the start of each task.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Refuse cut-off answers | done, not merged into main (on `plan/ai-and-checks`) | The new sentence on screen |
| 2 | Settings per model | done, not merged into main (on `plan/ai-and-checks`) | Gemma 4's thinking left at its default |
| 3 | Send only the lines needed | done, not merged into main (on `plan/ai-and-checks`) | The filter against a real model |
| 4 | Find the failing browser checks | not started | — |
| 5 | Fix or retire each failing check | blocked by 4 | — |
| 6 | React Compiler on | blocked by 5 | — |
| 7 | Review and deliver | blocked by 1 to 6 | — |

## Progress notes

### Task 1: Refuse cut-off answers

Landed 2026-11-27 on `task/ai-and-checks/1-cut-answers`, merged into `plan/ai-and-checks`.

- **What changed.** `aiRoute` in `src/lib/ai.ts` now refuses any answer the model marked as cut off
  for length (`finish_reason: 'length'`), for every job, before any other check, so the person is
  told the answer was cut rather than that it broke a rule. The four rewording jobs (`plot-chat`,
  `explain`, `summary`, `columns`) answer with the new sentence `AI_CUT_OFF` in `wording.ts`: "The
  AI ran out of room before it finished its answer, so it is not shown. You can ask again, or pick
  another AI model." The coordinate reader keeps its own sentence, `AI_TOO_MANY_COORDINATES`, now
  for every cut answer: before, a cut answer that still parsed was kept, which could drop the
  corners the model never reached.
- **The shipment chat** (`intake-chat.ts`) refuses a cut choice with `answer_cut_off`. Its route
  answers with codes, not sentences, like all its other failures (`model_unavailable`,
  `invalid_tool_choice`), so it carries a code rather than `AI_CUT_OFF`. It is switched off in
  production.
- **On screen.** No screen code changed. Each AI button already shows the server's sentence under
  it and stays, so the person can try again: `AiText` keeps its button while no answer is shown,
  Summarise turns into its retry label (`RETRY_SUMMARY`), and the plot chat keeps its explain
  button under the turn.
- **Checks.** `scripts/ai.test.mjs` sends each of the five jobs an answer it accepts, once marked
  `stop` (shown, 200) and once marked `length` (refused, 502, the sentence and nothing of the
  answer). `scripts/intake-chat-check.mjs` sends the shipment chat the same choice as an accepted
  step, marked `length`, and it is refused and counted. Both failed on the unfixed code (the
  shipment chat accepted the cut choice; `plot-chat` showed its cut answer) and pass on the fixed.
  `npm test` (355 of 355), `npm run lint` and the type check pass.
- **Not verified.** The new sentence was not seen on screen: showing it needs a signed-in account
  and an AI answer cut off, which no browser check can produce without a paid call. A refused cut
  answer still spends one of the day's 20 requests (the plan's open question 1).

### Task 2: Settings per model

Landed 2026-11-27 on `task/ai-and-checks/2-model-settings`, merged into `plan/ai-and-checks`.

- **What OpenRouter lists** (`GET /api/v1/models`, read 2026-11-27). Gemma 4
  (`google/gemma-4-31b-it`) takes a temperature, and does not think before answering unless asked
  (`reasoning.default_enabled: false`, no effort levels listed). GPT-6 Luna (`openai/gpt-6-luna`)
  takes no temperature, and thinks by default at "medium", with efforts listed from "max" down to
  "none".
- **What changed.** Each entry in `src/lib/ai-models.ts` records `temperature`, `effort` and the date
  it was `checked`. `requestBody()` in `src/lib/ai.ts` builds what `ask()` sends: a temperature only
  to Gemma 4, and `reasoning: { effort: 'low' }` only to Luna. A model off the menu, as plan 8's
  trial sends, keeps the settings every model had before: a temperature and no reasoning setting.
- **Why "low", not the lowest** (owner, 2026-11-27, in the question panel). The owner first chose
  "none". A comparison on Luna alone (Explain and the coordinate reader, five times each at "none",
  "low" and "medium") showed that with no thinking Luna broke the rules: 4 of 5 explanations held
  a digit ("such as 3") and all 5 coordinate answers dropped decimals (9.91 became 9), so they were
  refused. At "low" all 10 kept the rules, thinking took about 110 to 125 of the 400-piece room,
  and none was cut; "medium" also passed with about 190. On that evidence the owner chose "low".
- **The live run** (owner's go, 2026-11-27). `ai-repeat-live.mjs` signs up an account on the live
  site, which writes to the production database, and tests the live code, not this branch. In its
  place the owner chose a new script, `scripts/ai-cut-live.mjs`: it runs this branch's own AI route
  on this laptop against OpenRouter, with a stand-in for the daily count, so no site, account or
  database is touched. On the final settings, every job on both models, five times each:

  | Job | Model | Shown | Cut | Refused | Failed |
  | --- | --- | --- | --- | --- | --- |
  | plot-chat | Gemma 4 | 5 | 0 | 0 | 0 |
  | explain | Gemma 4 | 5 | 0 | 0 | 0 |
  | summary | Gemma 4 | 5 | 0 | 0 | 0 |
  | columns | Gemma 4 | 5 | 0 | 0 | 0 |
  | locate | Gemma 4 | 5 | 0 | 0 | 0 |
  | plot-chat | GPT-6 Luna | 5 | 0 | 0 | 0 |
  | explain | GPT-6 Luna | 5 | 0 | 0 | 0 |
  | summary | GPT-6 Luna | 5 | 0 | 0 | 0 |
  | columns | GPT-6 Luna | 5 | 0 | 0 | 0 |
  | locate | GPT-6 Luna | 5 | 0 | 0 | 0 |

  No answer was cut. The three runs that day (the first at "none", the comparison, and this one)
  cost under one US cent in all, by OpenRouter's reported cost.
- **Checks.** `scripts/ai.test.mjs` asserts the whole request body for each model on the menu, and
  for a model off it; it fails if a model is added to the menu without its expected settings.
  `npm test` (356 of 356), `npm run lint` and the type check pass.
- **Not verified.** Gemma 4 can think when asked; it is sent no reasoning setting, so it answers as
  it did in plan 8's trial. Five runs per job is a small sample: a cut answer rarer than about one
  in ten would not show. The Method page does not mention these settings, and was not changed.

### Task 3: Send only the lines needed

Landed 2026-11-27 on `task/ai-and-checks/3-lines-sent`, merged into `plan/ai-and-checks`.

- **What changed.** `locateInput` in `src/lib/ai.ts` now cuts a pasted text down to its lines that
  hold a digit, a compass word or a coordinate word (`linesToSend`), on the server, before anything
  is sent. A compass letter (N, S, E, W) counts only as a capital standing alone, so the "s" of
  "it's" keeps no line; the words north, south, east, west, lat, lon, long, latitude and longitude
  count in any case. `readLocated` checks the AI's numbers against the lines sent, since that is
  the text the job holds from then on. A paste with no such line is answered "no coordinates found"
  (`AI_FOUND_NOTHING`, status 422) without asking the AI or counting one of the day's requests.
- **The words.** The notice under the lookup box (`AI_WILL_READ`) now says Look up "will send the
  lines with numbers or directions". The Privacy page and Sources and method say the same, and
  Sources and method names the test and that a line with a phone number on it is still sent.
  `code.md`'s decision on the AI pointing at coordinates has a dated "Since plan 13" paragraph. The
  exception in `AGENTS.md` now reads "may send the lines with numbers or directions from the text a
  person pasted, and the AI may point at the coordinates in them", the words the owner chose in the
  question panel (2026-11-27); the rest of it is unchanged.
- **Checks.** `scripts/ai.test.mjs` sends a paste with a name, an address and a chatty line, each on
  its own line, beside two coordinate lines and a label: the request holds only the coordinate lines
  and the label, none of the name or address, and the coordinates are read. A paste with no such
  line is answered without the AI or a count, beside the same paste with a coordinate line, which
  is sent and counted. Both failed on the unfixed code and pass on the fixed. `npm test` (358 of
  358), `npm run lint` and the type check pass.
- **In the browser.** `lookup-intake-browser` passes on a fresh production build of this branch (on
  top of plan branch `34abb82e`), with recorded AI answers and a throwaway account on the development
  database, deleted at the end. It answers `/api/ai` in the browser, so it checks the notice and
  the steps around it, not the server's line filter; `ai.test.mjs` checks that.
- **Not verified.** The filter was not tried with a real model: the checks answer with recorded
  text. A line with a phone or ID number is still sent, and a label in another language on its own
  line is dropped (the plan's open question 2).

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
