# Plan 13: safer AI answers and checks that stay green, tasks

*Written 2026-11-27. Plan: [ai-and-checks.md](ai-and-checks.md). The argument for every choice below is there.*

**Purpose.** Turn cut-off AI answers, the paste sent to the AI, the failing browser checks and the
React Compiler into seven tasks, each checkable on its own.

**Summary.** Started 2026-11-27 at the owner's go; from task 5 on it ran while the owner was away. On 2026-12-13 the owner answered the run's seven questions and approved task 6's dependency. All seven tasks are on `plan/ai-and-checks`, in [PR #68](https://github.com/palasuhas/eudr-plot-evidence/pull/68), which merges at the owner's word.

**Branches.** `plan/ai-and-checks` off `main`. Each task is `task/ai-and-checks/<n>-<slug>` off the
plan branch, in a worktree of its own, merged back when its done line is true; the `sp-land-a-task`
skill lands each. Merge `main` into the plan branch at the start of each task.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Refuse cut-off answers | done, merged into main | The new sentence on screen |
| 2 | Settings per model | done, merged into main | Gemma 4's thinking left at its default |
| 3 | Send only the lines needed | done, merged into main | The filter against a real model |
| 4 | Find the failing browser checks | done, merged into main | The 22 checks needing an account, database or paid AI |
| 5 | Fix or retire each failing check | done, merged into main | The map on the live site; Q1, Q2 answered without you |
| 6 | React Compiler on | done, merged into main | Sign-in and password change not tried by hand |
| 7 | Review and deliver | done, merged into main ([PR #68](https://github.com/palasuhas/eudr-plot-evidence/pull/68), squashed after a final review on 2026-12-13) | Sign-in and password change by hand; the live map's streets seen on screen |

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

### Task 4: Find the failing browser checks

Landed 2026-11-27 on `task/ai-and-checks/4-find-failing`, merged into `plan/ai-and-checks`.

- **The run.** Every browser check that needs no database, account or paid AI, one at a time, on one
  fresh production build of `main` at `c251ce9` (built 2026-11-27 at 11:36), each in the sealed
  headless Chrome that `scripts/shoot.mjs` starts and ends. 37 checks ran: 22 passed, 15 failed.
  No port was busy and no environment fault stopped a check. Run by a subagent of this session; its
  verdicts were spot-checked against the code (the toolbar selector, the satellite button's name,
  the radius buttons) and the map fault against OpenFreeMap itself.
- **One fault in the app explains five failures.** OpenFreeMap's style now names its street map
  `backup_planet`; the basemap pass-through (`src/lib/basemap.ts`) allows only `planet`, so the
  app's server refuses it. A person sees a background map with no streets or place names, and the
  map's credit box is empty, so OpenStreetMap, OpenMapTiles and OpenFreeMap are not credited.

| Check | Result | Failing step | Likely cause | Kind | Owner's choice |
| --- | --- | --- | --- | --- | --- |
| credit | fail | the credit is not open a second after the map shows (same on a rerun) | the credit is empty: map fault | app fault | fix the app here |
| map | fail | no vector tile was requested | map fault | app fault | fix the app here |
| map-controls | fail | the credit's i is far from the corner (same on a rerun) | the empty credit hides its i | app fault | fix the app here |
| rail-return | fail | the page logged a 404 for `/api/basemap/backup_planet` | map fault | app fault | fix the app here |
| spot-map | fail | the deepest tile after the answer is zoom 0 | no street-map tile is fetched | app fault | fix the app here |
| lookup-head | fail | no drawing toolbar in `.area-strip` | plan 11 moved the toolbar into the map | stale | update |
| lookup-views | fail | no drawing toolbar on the start page | since plan 11 it shows only under Draw on map | stale | update |
| plot-pane | fail | the results and drawing tools are not together | the old selector; plan 12 moved the tools | stale | update |
| finish-place | fail | at 390 the corner count is not above the map | plan 11 moved the count into "How to draw" | stale | update |
| plot | fail | no button holding "satellite" | plan 12 named it "Satellite pictures" | stale | update |
| panes-motion | fail | no closed chat to open | plan 12: the chat waits for a summary, which needs sign-in | stale | update, signing in on the development database |
| forest-baseline | fail | the layer's box is not clickable beside the results (same on a rerun) | plan 11: the box folds itself after a few seconds; read from the code, not tested | stale | update |
| result-text | fail | the result's words changed | plan 12 dropped a repeated sentence and moved the heading; every figure matches | stale | save its copy again |
| shell | fail | the map's Undo, Clear and How to draw are 38 by 36 under touch, not square | plan 12 sized them a choice's size plus 2 pixels | app against the convention | the app meets 36 square |
| touch-size | fail | the radius plus and minus buttons are 26 by 28 at 390 | added in PR #47, after the check last changed | app against the convention | the app meets 36 tall |
| palettes, lookup-box, pane-shots and 19 more | pass | | | | |

- **Passed:** palettes, lookup-box (the card shadow in light mode), pane-shots (the heading box,
  112 by 22, shows "Plot evidence"), circle, country, csp, drawing-tools, evidence-sheet, file-check,
  font, guide, icon-align, landing-fold, lookup, lookup-polish, lookup-start, motion, outline, phone,
  plot-file, plot-queue and responsive. The three named as failing before this plan now pass.
- **Not run, 22.** Database or account: account, chat-button, delete-account-check, expand (its
  drawing-tools step uses the stale toolbar selector, `expand-browser.mjs:159-162`, so it will fail
  the same way; the owner chose to update it with the six), focus-ring, interface, lookup-intake
  (run for task 3 on its branch, and passed), result-actions, result-file-check, save-dialog,
  saved-plots-browser, saved-plots-check, settings-layout, sign-in-browser, sign-in-check,
  sign-out-back and splitters. An account and a preview deployment: intake-preview. A database read:
  setup-check. Paid AI and an account: ai-browser, preview-browser and `lookup-views --live`.
- **The owner's choices** (question panel, 2026-11-27): fix the map fault inside this plan, in task
  5, rather than as a separate pull request to `main`; update all nine stale checks; and bring the
  app's touch sizes up to the convention rather than loosen the checks.
- **Not verified.** Whether the live site has the empty map: a plain request to
  `deforestlens.eu/api/basemap/...` was turned away by its bot protection (429). Only credit,
  forest-baseline and map-controls were rerun to rule out a flaky failure. The steps after each
  failing one did not run.

### Task 5: Fix or retire each failing check

Landed 2026-11-27 on `task/ai-and-checks/5-fix-checks`, merged into `plan/ai-and-checks`. From
this task on the plan ran while the owner was away; the questions it answered itself are in
[ai-and-checks-questions.md](ai-and-checks-questions.md).

- **The map fault, fixed in the app** (owner's choice). `src/lib/basemap.ts` lets the street map
  through under either name OpenFreeMap's style gives it, `planet` or `backup_planet`, and nothing
  else: `scripts/basemap.test.mjs` serves both end to end (the style, the tile index and a tile) and
  refuses five near names. The new check fails on the unfixed code. With it, the map has its streets
  and place names again, and its credit names OpenFreeMap, OpenMapTiles and OpenStreetMap
  (`map-browser.mjs` reads the credit).
- **The touch sizes, fixed in the app** (owner's choice). Under a finger, Undo, Clear and How to
  draw on the map are 36 pixels square, and the radius plus and minus buttons a 32-pixel square
  (Q1). With a mouse nothing changed. Both in `LookupWorkspace.module.css`.
- **Nine stale checks updated** (owner's choice), each pointed at where the thing is now, keeping
  what it proves. `lookup-head`, `plot-pane` and `expand` find the drawing tools floating inside the
  map and check them centred there. `lookup-views` finds no drawing tools beside a result looked up
  by coordinates, and reaches the chat through a summary. `finish-place` finds the corner count in
  the "How to draw" note and the screen-reader status line. `plot` presses Satellite pictures by its
  own marker. `forest-baseline` opens the layer's box with its tree button once the box has folded,
  and presses Retry by its word: it had been pressing the tree button, so its retry step never ran.
  `panes-motion` and `lookup-views` sign in a throwaway account on the development database, since
  the chat now waits for a summary, and delete it at the end. `map` accepts either name for the
  planet's tiles.
- **`result-text`'s saved copy saved again** (owner's choice) from this build. Against the old copy:
  the plot's result lost the "Plot evidence" heading text, the repeated sentence "Tree cover the map
  shows lost inside the plot in each year since 2021, in hectares", which now opens "The map counts
  trees removed or dead…", and the row of Satellite pictures and Print words, which plan 12 moved
  out of the result; the spot's result lost "The map labels this spot Forest.", said by its label.
  Every figure in the year table is unchanged; the one number gone is that sentence's "2021", and a
  timer's "00s". The country's result is unchanged.
- **Retired:** nothing. One assertion went with what it checked: `lookup-views` read a signed-out
  line under a result, which the app no longer has (Q2).
- **The second full run.** All 37 checks of task 4's run, plus `expand` and `lookup-intake`, pass on
  one fresh production build (build `YBJ6v0MaTdke8kgKT4RJF`, of this task's app code on top of
  `plan/ai-and-checks` at `00a0c6f4`; only checks changed after it was built), one at a time, each
  in the sealed headless Chrome that `scripts/shoot.mjs` starts and ends. `npm test` (359 of 359),
  `npm run lint` and the type check pass.
- **Not verified.** The live site's map: its bot protection turns a plain request away, and the fix
  reaches it only when this plan merges. The 19 checks that need an account, a preview deployment or
  paid AI were not run, apart from `expand`, `lookup-intake`, `lookup-views` and `panes-motion`, which
  ran on the development database. `plot` spends about four of Copernicus's processing units a run.

### Task 6: React Compiler on

Built and checked 2026-11-27 on `task/ai-and-checks/6-react-compiler`, pushed and **not merged**:
it adds a dependency, which waits for the owner's approval of it and of its decision entry (Q4).
Merging that branch into `plan/ai-and-checks` adds it to the plan's pull request.

- **What changed.** `babel-plugin-react-compiler` 1.0.0 is a development dependency, pinned, and
  `reactCompiler: true` is set in `next.config.ts`, as the installed Next.js docs describe
  (`node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/reactCompiler.md`).
  Next.js runs the compiler on browser code only, with default options for React 19. Its entry,
  "The React Compiler memoises the screens", is drafted in `docs/decisions/code.md` for the owner.
- **Every component run through the compiler.** `scripts/react-compiler.test.mjs` runs all 141 files
  in `src/` through it, with Next.js's own copy of Babel, and reads its log: 146 components and hooks
  compiled, five left out. It fails if the left-out set changes, or if a compiled file still memoises
  by hand.

| Left out | Why the compiler skips it | Kept |
| --- | --- | --- |
| `AccountForm` (sign-in and sign-up) | optional chaining inside a `try`, line 54 | no hand-written memo to keep |
| `ChangePassword` | a `try` with a `finally`, line 24 | no hand-written memo to keep |
| `PlotLookup` | an `import()` inside the component, line 247 | its four `useMemo` |
| `useLookupIntake` | a `try` with no `catch`, line 55 | no hand-written memo to keep |
| `useWaiting` (`Waiting.tsx`) | a `try` with no `catch`, line 59 | its two `useCallback` |

  Each fix moves an event handler's body out of the component. They were left, not fixed, because
  they are in sign-in, the password change, the lookup's reading and the waiting timer, and nobody
  was there to check them by hand (Q3).
- **Hand-written memos removed** where the compiler compiles the component: `FileCheck`'s list of
  corrections (`useMemo`), `PlotMap`'s file preview (`useMemo`, now a plain function the compiler
  keeps per file), `PlotQueue`'s print copy `Full` (`memo`) and `Workspace`'s pane ref
  (`useCallback`).
- **Lint.** The installed `eslint-plugin-react-hooks` (7.1.1) compiler rules report nothing, the five
  skips included: those come from the compiler's "not supported yet" list, which the recommended
  rules do not turn on. So the check, not lint, holds the skips (the plan's open question 5).
- **The map is not rebuilt.** A new check, `scripts/map-rebuild-browser.mjs`, counts the map canvases
  the page builds while the lookup is used. Before the compiler (build `YBJ6v0MaTdke8kgKT4RJF`) and
  with it (build `h-oiL-PBXkixohNTLaxoi`), the first result builds two and none is built after,
  through typing, a new radius, Expand, Shrink, Draw on map, the "How to draw" note and a window
  resize.
- **Checks.** On the compiled build, all 39 browser checks of task 5's run pass, one at a time in
  the sealed headless Chrome of `scripts/shoot.mjs`. `npm test` (361 of 361), `npm run lint`, the
  type check and the production build pass; the build's browser files carry the compiler's output.
  `npm audit` finds 0 vulnerabilities.
- **Not verified.** Nobody has used the compiled app by hand. Whether the compiler makes screens
  faster was not measured; it was checked only to change nothing a check can see. The 19 browser
  checks that need an account, a preview or paid AI, other than the four run on the development
  database, did not run on the compiled build.

#### 2026-12-13, with the owner

Landed 2026-12-13: merged into `plan/ai-and-checks` once the owner approved the dependency and its
decision entry (Q4), which now reads as approved in `docs/decisions/code.md`.

- **The five left out are fixed** (owner, Q3, reversing the run's choice). Each shape the compiler
  cannot read moved out of its component, with nothing changed for a person: sign-in's request is
  `sendAccount` and where it goes next `goOn`, still inside the form's error catcher; the password
  change's request is `sendChange`; the lookup's map preload is `preloadMap`; the lookup's and the
  waiting timer's `try ... finally` became `.finally`. Fixing the first `PlotLookup` shape showed a
  sixth, a function used before its declaration, so `lookUp` now sits above `useLookupIntake`.
  `react-compiler.test.mjs` now expects no component left out.
- **Four hand-written memos are kept on purpose** (owner, Q6, reversing the run's choice):
  `PlotMap`'s file preview, `Workspace`'s pane ref and `PlotQueue`'s `Full`, put back, and
  `PlotLookup`'s `looked`, which the map zooms to. The check counts them, one per file, so a
  speed-only memo beside one fails (review P13-R2). `PlotLookup`'s other three memos and
  `useWaiting`'s two went, since they only saved time.
- **Reviewed** by a fresh `tc-diff-reviewer` read of these changes: no change a person sees in
  normal use. Fixed: after a successful sign-in, a throw while moving on would have left the button
  spinning (P13-R1), so the move sits in a catcher again; the check counts memos per file (P13-R2);
  `status.md` no longer says five components are left out (P13-R3).
- **Checks.** `npm test`, lint, the type check and the production build pass. On one build of these
  changes, before the P13-R1 fix, 44 of 52 browser checks passed in the sealed headless Chrome of
  `scripts/shoot.mjs`, `map-rebuild` among them; three need paid AI or a preview and did not run.
  The eight that failed fail the same way on a build of the plan branch without the compiler, so
  none comes from this task. `plot` and `responsive` pass when given no address (the run handed
  them one by mistake). `phone`, `lookup`, `rail-return` and `credit` wait on the live forest and
  street maps, which were slow from this laptop that day; `phone` passes with its `--fixture`
  answer. `result-text` sees "+5:30" after the time, because the laptop is on India time.
  `interface` fails on `main` too: it expects Tab to reach the radius buttons, which are kept out
  of the Tab order on purpose, and a Tab in the empty lookup box fills in the example. After the
  P13-R1 fix, on a fresh build of the committed code (`dFpmLPujLSKlzjfZhTvMO`), `npm test` (362 of
  362), lint and the type check pass, and so do `sign-in-browser`, `account-browser`,
  `sign-in-check`, `settings-layout-browser`, `sign-out-back-browser` and `map-rebuild-browser`.
- **Not verified.** Nobody has signed in or changed a password by hand on the compiled app. The
  four live-map checks were not seen passing that day. `interface` and `result-text` need updating
  for the app as it is; that is past this plan. Whether the compiler makes screens faster was not
  measured.

### Task 7: Review and deliver

Done 2026-11-27 on `task/ai-and-checks/7-review`, merged into `plan/ai-and-checks`, while the owner
was away. The plan branch went through a diff review (ids `P13-D`), `/code-review` (reported in the
session, named below by what it found), the Next.js data-security scan (`P13-S`) and the Vercel
deployment scan (`P13-V`). Task 6's branch had the diff review and both scans too. Nothing was
Critical or High.

| Finding | What was wrong | What happened |
| --- | --- | --- |
| A dropped line put a direction beside the wrong number (P13-D1, P13-S1) | Dropping the lines between a number and a lone "S" made them touch, so the "S" counted as written beside it | Fixed: a "…" line marks dropped lines, and the checks stop at it; a check shows it, beside the next line still read as beside |
| An "E-mail:" line was sent (P13-D2) | "E" followed by a hyphen counted as a compass letter | Fixed: a capital before a hyphen or slash does not count; the check sends an "E-mail:" line and it is absent |
| Some line breaks were not seen (P13-D15, P13-S2) | A paste broken by `\r` alone or Unicode line breaks was one line | Fixed: every kind of line break splits |
| The Privacy page implied dropped lines are kept (P13-D14, code review) | "Other lines stay on Deforest Lens's server" | Fixed: "go no further than Deforest Lens's server, which drops them" |
| A cut shipment choice's cost went uncounted (code review) | The cost was added after the refusal | Fixed: counted first |
| A browser check passed with the tools missing (P13-D7) | `lookup-views` read "no tools" as clear | Fixed: under Draw on map, missing tools fail |
| The paid run's budget stop could fail (P13-D8) | A reply with no cost added nothing | Fixed: it counts at one US cent |
| Two check headers described the old state (P13-D13) | `result-text`'s save date, `touch-size`'s glyph note | Fixed |
| The page offers to send text the server will not send (P13-D6, code review) | For a paste with no number or direction, the notice and sign-in still show | Left for the owner (Q5) |
| The words "long", "east", "west" and lone initials keep a line (P13-S2, code review) | A name line with a middle initial, or prose with "a long way", is sent | Left: the plan names these words; the notice's wording is the owner's (Q7) |
| Three memos the compiler now holds (P13-D3, P13-D5) | `PlotMap`'s preview and `Workspace`'s pane ref feed an effect and a ref; `Full` guarded the print copies' redraws | Left as the plan says, on task 6's branch, for the owner (Q6) |
| The skip check named files, not components (P13-D4) | A second skip inside a named file would pass | Fixed on task 6's branch: it counts the skipped functions per file |
| A 422 answer before the sign-in check (code review) | A signed-out caller with no coordinate line gets 422, not 401 | No change: the scan found it reveals nothing and spends nothing |
| The shipment preview's AI settings changed (P13-D9) | It also goes through `ask`, untested live | Recorded under task 2's gap; the preview is switched off in production |
| Small tidy-ups (P13-D10, P13-D11, P13-D12) | An unread `checked` field, a one-job hook, two copied helpers | Left (Q7) |
| The live site's headers were not seen (P13-V1) | Bot protection turns a script away | Left: one look in a browser after the merge (Q7) |
| The preview bypass secret is not in the leak check (P13-V2) | Older than plan 13 | Left: a small task of its own (Q7) |

- **Checked, no action** (the reviews' words, confirmed against the code): the basemap allow-list
  is anchored and only an exact `backup_` prefix was added; the cut-off refusal runs before every
  other check with each job's control beside it; no key or server-only module reaches the browser;
  the safety headers are unchanged in effect; the new dependency has no install script, a pinned
  version and an integrity hash; no `NEXT_PUBLIC_` secret exists.
- **Checks after the fixes.** `npm test` (360 of 360), `npm run lint` and the type check pass. The
  new checks fail on the code before each fix and pass after. On a fresh build of the fixed branch
  (`MnW3DLK4MMsFJbizg9SPW`), `lookup-views`, `lookup-intake` and `touch-size` pass; the other browser
  checks last ran on task 5's build, and the only app code changed since is the server's line filter,
  the shipment chat's cost line and the Privacy page's sentence.
- **The pull request** goes from `plan/ai-and-checks` to `main`, holds tasks 1 to 5 and 7, and is not
  merged (owner, 2026-11-27: "don't merge until I return").
- **Not verified.** The owner has answered none of the findings; each choice taken without them is in
  [ai-and-checks-questions.md](ai-and-checks-questions.md). The live site, its map and its headers.

### Final review of PR #68 (2026-12-13)

Run in a session of its own at the owner's word ("review the pr in a new session and then merge and
deploy"), on the whole pull request: a diff review, `/code-review`, the Next.js data-security scan
and the Vercel deployment scan, ids `PR68-`. Nothing was Critical or High; the Vercel scan found
nothing. The owner answered the four decisions in the question panel; every fix is on
`plan/ai-and-checks` before the merge, and the fixes had two fresh reads of their own (ids `PR68F-`,
`PR68G-`).

| Finding | What was wrong | What happened |
| --- | --- | --- |
| A dropped direction let an answer in the other hemisphere through (PR68-1) | `readLocated` read only the lines sent, so a lone lowercase "s" on its own line was gone before the check | Fixed, owner's choice: the answer is checked against the whole paste; a check shows the refusal beside the same answer kept |
| A name with an initial was sent (PR68-2) | The "S" of "Maria S. Lopez" counted as a compass letter | Fixed, owner's choice: a capital before a full stop keeps no line |
| "long" sent ordinary sentences (PR68-3) | "a long drive" counted as a coordinate word | Fixed, owner's choice: "long" counts only before a colon |
| The page announced an AI request that is never sent (PR68-4, earlier P13-D6, Q5) | With no line that can hold a coordinate, the notice and sign-in still showed | Fixed, owner's choice: the page runs the same line test (`linesToSend`, now in `read-place.ts`) and shows "could not read" |
| An answer stopped by a filter or an error was shown (PR68-5) | Only `length` was treated as unfinished | Fixed: `content_filter` and `error` are a failure for every job and the shipment chat, each beside the same answer shown |
| The motion check dropped a step without a reason (PR68-6) | The chat's button rising back went from `panes-motion-browser` | Fixed: the header says plan 12 removed that button |
| The memo guard missed `useMemo<Type>(` (PR68-7) | Its pattern needed a bracket right after the name | Fixed |
| The motion check started its server before the database guard (PR68-8) | The stand-in sign-in secret came after the server started | Fixed: the guard runs first, as in the sibling checks |
| Checking the whole paste read "E-Mail" or "N/A" as a direction (PR68F-1, PR68F-2: a fresh read of the fixes) | After PR68-1, a line after a number starting "E-Mail:" counted as "E", which the AI was never sent, so a good answer was refused | Fixed: one definition of a lone compass letter, `LONE_COMPASS` in `read-place.ts`, for the line filter and the check; a lone lowercase letter is now sent as well as read |
| The page change had no browser check (PR68F-3) | Nothing showed the plain message for prose with no coordinate line | Fixed: `lookup-intake-browser` checks it, beside the sentence that shows the AI line |
| "Long" alone on a line is dropped (PR68F-4) | A "Long" label on its own line above its number is not sent | Left: the owner chose "only before a colon or a number"; the person confirms and can Swap |
| The memo guard missed nested type arguments (PR68F-5) | `useMemo<Map<K, V>>(` was not counted | Fixed |
| The shared definition stopped reading "9°54'S" and "9.91S/63.02W" (PR68G-1, PR68G-2: a second read) | It refused a letter after any apostrophe and before any slash, so a correct answer was refused | Fixed: only an apostrophe after a letter ("it's") and a hyphen or slash before a letter ("E-Mail", "N/A") stop it; a check for each, beside the answer that leaves the direction out refused |
| A Portuguese "e" sent name lines (PR68G-3) | Counting a lone lowercase letter sent "Boa Vista e Santa Rita" | Fixed, owner's choice: a lowercase letter keeps its line only as the whole line |
| A line of only "S." under a number can never succeed (PR68G-4) | The AI is not sent it, the check reads it | Left: the safe way round, from the owner's PR68-2 choice |
| The new browser case accepted any status line (PR68G-5) | It did not look for the "could not read" sentence | Fixed |

- **Checked, no action:** the headers in `next.config.ts` are unchanged; the compiler package is
  pinned, a dev dependency, from the npm registry with a matching hash; no secret is in the diff;
  the map relay admits only the two planet names; the reworked components behave the same; the
  `.finally` workaround written twice is two lines and stays.
- **Checks after the fixes:** `npm test` (367 of 367, on a fresh build), lint, the type check,
  the build, and `lookup-intake-browser` with its new case.
- **Not verified:** the line filter and the answer check against a real model (recorded answers
  only); any paid AI call; sign-in and the password change by hand.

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
