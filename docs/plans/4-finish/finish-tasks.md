# Plan 4: finishing Deforest Lens v1, tasks

*Written 2026-11-15. Plan: [`finish.md`](finish.md). The argument for every choice below is there.*

**Purpose.** These are the steps from plan 3's plot lookup to a finished capstone that meets every
requirement of the course's brief: the EU file check and its helpers, accounts and saved plots on
Neon, the three AI features and the evidence sheet, then the live site proven, documented, reviewed
and presented.

**Summary.** Written and approved by the owner on 2026-11-15. Tasks 1 to 24 and 26 to 29 are done and merged into `main` (PRs #4, #7, #9 at `4201094` and #11 at `51a80e1`); task 25, the presentation, is left, with task 21's step 8 and task 10's first scheduled run. An unattended run started 2026-11-16; its questions are in [`finish-questions.md`](finish-questions.md). Tasks 2, 3 and 21 are
the owner's; tasks 4, 10, 25 and 26 have owner steps. Tasks 26 and 27 were added on 2026-11-17. Plan 3's tasks 8 and 11 land through tasks 2 and 19
here; plan 3's task list names this dependency too. Plan 1's tasks 4 to 8 and 10 are taken over by
tasks 3 to 7 and 10 here.

**Branches.** `plan/finish` off `main`. Each task is `task/finish/<n>-<slug>` off the plan branch, and
is merged back when its *done when* line is true. At the start of each task, `main` is merged into the
plan branch. Owner tasks need no branch.

**New packages.** The `pg` driver arrived with task 4 (`@types/pg` with task 5), `@vercel/functions`
with task 6, Better Auth with task 7, and Amazon's `@aws-sdk/client-s3` with task 26. Drizzle
was the first choice; the owner dropped `drizzle-kit` (task 4, its install script) and the ORM (task
5) on 2026-11-17. Neon's serverless driver was replaced by `pg`, which Neon's Vercel guide recommends
on Vercel's Fluid compute and which holds the transaction task 5's helper needs. Each goes in only if it passes plan 3's five checks (an open-source licence
that allows this use, active maintenance by a known publisher, no high or critical `npm audit` issue,
no install script, an exact version pinned in the lockfile), and each gets an entry in
`docs/decisions/code.md`. One that fails blocks its task for the owner.

## Progress

One row per task, at a glance. Each task's full record is under [*Progress notes*](#progress-notes), below the table.

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | The EU's rules, written down | done, merged into `main` (PR #4) | The EU's v1.5 PDF not compared; the owner hasn't read the sentences |
| 2 | Firewall rules and the OpenRouter key | done, 2026-11-17 | The rule's exact condition in Vercel not read |
| 3 | Neon projects and branches | done, except step 5 (needs a paid plan) | Production's branch is unprotected: that needs a paid plan |
| 4 | First migration and roles | done, merged into `main` (PR #7) | The `--on` guard stops a slip, not intent |
| 5 | Row rules proven through the pooler | done, merged into `main` (PR #7) | The pooler not stressed by clients at once |
| 6 | Three environments shown apart | done, merged into `main` (PR #9) | Whether `attachDatabasePool` keeps Vercel alive not seen |
| 7 | Sign-in | done, merged into `main` (PR #9) | A person's own sign-up by hand not tried |
| 8 | Saved plots | done, merged into `main` (PR #9) | Not used by a person; a saved sheet not printed to PDF |
| 9 | Delete my data, and the privacy page | done, merged into `main` (PR #9) | The privacy page not read by anyone with legal training |
| 10 | Nightly backup and a tested restore | steps 1 to 4 done, merged into `main`; the first scheduled run is the night of 2026-11-19 | The first scheduled 02:30 run not yet seen |
| 11 | The file check | done, merged into `main` (PR #4) | Not looked at by a person |
| 12 | The corrected file | done, merged into `main` (PR #4) | A real download to disk not tried |
| 13 | The spreadsheet reader | done, merged into `main` (PR #4) | Not tried with a real exporter's spreadsheet |
| 14 | The evidence sheet | done, merged into `main` (PR #4) | Not printed with pictures or on paper |
| 15 | Every plot in a file, looked up in one go | done, merged into `main` (PR #4) | A real 429 not seen; 100 plots not tried |
| 16 | The AI module, and AI explains the errors (s11) | done, merged into `main` (PR #9) | The AI's wording not read by the owner; Q17 needs your look |
| 17 | AI finds the location columns (s12) | done, merged into `main` (PR #9) | Tried on one spreadsheet only |
| 18 | AI sums up a plot (s13) | done, merged into `main` (PR #9) | The summary not printed to PDF |
| 19 | Everything on a preview | done on a preview and on the live site, merged into `main` (PR #9) | A drawn lookup hung in 2 of 5 runs; milestones k09 and k10 marked |
| 20 | A review of the interface | done, merged into `main` (PR #9) | No screen reader, phone, Safari or Firefox tried |
| 21 | Launch settings | the owner's: steps 1 to 5 done, checked live; step 8 open, 6 and 7 optional | `account_eraser`'s own login untried until the nightly run |
| 22 | README, method and privacy pages, and docs | done, merged into `main` (PR #9) | The owner hasn't read the README or architecture page |
| 23 | Security scan and the reviewed pull request | done, merged into `main` (PR #9 at `4201094`) | Nothing looked at by a person on the live site |
| 24 | Known plots run on the live site | done, merged into `main` (PR #11) | KP03's loss year not told apart by eye; JRC read from its map service |
| 25 | Presentation outline, showcase upload and presentation | started (on task/finish/25-presentation): outline approved, slides built in Slidev | Not rehearsed; the brag video not started |
| 26 | Each saved result keeps its original file | done, merged into `main` (PR #9) | The workflow's file-deleting step has never run |
| 27 | Next.js security upgrade | done, merged into `main` (PR #9) | The advisory not reproduced; not run on a preview |
| 28 | The third run's four open findings | done, merged into `main` (PR #9) | Two saves at once can pass the cap by one |
| 29 | The file check's sentences without number words (Q22) | done, merged into `main` (PR #9) | The owner hasn't read the new sentences |

## Progress notes

The full record of each task, moved here word for word from the table on 2026-11-19 (owner: keep the table lean).

### Task 1: The EU's rules, written down

**Status.** done, merged into `main` through PR #4 at `b4d7b73`, 2026-11-16

**Landed.** 2026-11-16: `src/lib/eu-file-rules.ts` lists 25 rules, each with a code, its EU page and section, and a fixed sentence, plus nine rules not adopted with why. Read in full: the live GeoJSON page (updated 17 Aug 2026), the Validation Rules page, and the FAQ's geolocation answer. The EU's four examples are in `scripts/fixtures/eu/` with their source. `scripts/eu-file-rules.test.mjs` checks every rule has a source and no verdict word, with the word test seen catching a planted one. Tests, typecheck, lint and build pass.

**Not verified.** The v1.5 PDF was not read or compared: no copy is on an EU site (Q1). The EU pages disagree with each other in two places, recorded below. The sentences have not been read by the owner. Q1 to Q4 answered without you.

### Task 2: Firewall rules and the OpenRouter key

**Status.** **done** (2026-11-17). Step 2: the OpenRouter key comes from the owner's organisation, which sets its spending limit, and the owner pasted it into `.env.local` and Vercel the same day

**Landed.** 2026-11-16, session: `scripts/rate-limit-check.mjs` (on `main` through PR #7) rotates through the five limited routes and passes only when each answers the app first and 429 after the limit. 2026-11-17, owner: the lookup rule renamed *Rate limit the costly routes*, widened to the five paths and set to 40, through the dashboard's rule generator, and published. 2026-11-17, session: the check passed on the live site, `eudr-plot-evidence.vercel.app`: first answers 400, 400, 200, 400 and 404 (`/api/ai` not built), then 429 on all five; Vercel refused request 41. **Step 4** (PR #9's review, SEC9-1), 2026-11-18: the owner added `/setup-check` as a sixth row joined by OR to the rule, which is still named *Rate limit the lookup*. The check, now sending the site's own Origin (without it `/api/ai` answers its own 403, "did not come from this site", which the check read as deployment protection), passed on the `plan/finish` preview: first answers 400, 400, 200, 400, 400 and 405 (`/setup-check`), then 429 on all six; Vercel refused request 41

**Not verified.** Step 4 was checked on the preview only; the live site has no `/setup-check` until PR #9 merges. The check ran on the live site, not a preview; the rule covers every deployment. Its bodies are refused before any outside call, so no JRC, Copernicus or AI allowance was spent. The window's reset after 60 seconds was not timed. The rule's exact condition in the dashboard was not seen by the session, only its effect. The key: the session found it in `.env.local` and OpenRouter's key-information route accepted it, with a limit of 33, about 18.69 left, and no reset date, so it does not refill each month. Vercel's copy of the key was not seen; the Vercel CLI is not installed

### Task 3: Neon projects and branches

**Status.** **done** (2026-11-17), except step 5, which the Free plan does not allow

**Landed.** 2026-11-17, owner, with the session filling the forms in Chrome: the STL accepts Neon in place of Supabase (step 0). Neon account already on the Free plan. `eudr-plot-prod` (`muddy-boat-01440213`) and `eudr-plot-dev` (`hidden-base-33086419`), both AWS Europe Central 1 (Frankfurt), Postgres 18, the newest offered; the owner shortened the names from `eudr-plot-evidence-*`. Prod's default branch is Neon's `production`; dev's was renamed `main` (owner), with `local` and `preview` from it, auto-delete Never (the console's default was 1 day). Object Storage switched on for dev at creation; no bucket yet in either project. The owner kept two projects after comparing with Rekha's Kitchen's one-project setup, so a dev branch never copies real people's data

**Not verified.** Step 5: the Free plan fixes compute at 0.25 to 2 CU, and the settings page says changing it needs a paid plan; left at 2 CU, scaling to zero after 5 idle minutes. Each project's region, version and plan were read on its own Overview page by the session. Prod's `production` branch is not protected: Neon's protected branches need a paid plan

### Task 4: First migration and roles

**Status.** done, merged into `main` through PR #7 at `f4f50e0`, 2026-11-17

**Landed.** 2026-11-17: plain SQL in `db/migrations/` applied by `scripts/migrate.mjs` with `pg` 8.23.1, `drizzle-kit` dropped for its install script (owner). `0001_first.sql`: schemas `app` and `auth`; `setup_check`, `plots`, `results`, `ai_calls`; row-level security enabled and forced on each, policies on a per-transaction `app.user_id`; a result's plot must share its owner. `db/roles.sql`: `app_user` and `auth_service`, run by the owner on dev `main` (both `rolbypassrls` false). The diff review (T4-R1 to R11) led to `0002` (no empty `user_id`: after one transaction sets it, an unset id reads `''`, not null, seen on dev) and `0003` (an AI-call count only goes up; `app_user` cannot delete it), the runner writing only with `--on <host>`, and `scripts/rls.mjs` flagging views and showing its control beside the probe. Applied on dev `main` by the session; `local` and `preview` reset from it by the owner and checked by the session in the SQL Editor: all three list 0001 to 0003 with 0 unprotected. `scripts/rls.mjs --show-failure` passed, then flagged exactly the probe table and rolled back. `scripts/rls.test.mjs` (3 tests) seen catching a missing force, a table outside `app` and `auth`, and a hidden unlogged table. Tests 173, lint, type check and build pass

**Not verified.** Nothing reaches the database as `app_user` yet: whether the policies keep one person out of another's rows through the pooler is task 5. The 0002 and 0003 rules were tried as the owner inside rolled-back transactions here; PR #7's review later tried 0003's as `app_user` on `local` (task 5's row). The `--on` guard stops a slip, not intent: its refusal prints the host. T4-R6 and R9 left by choice (a clearer message for a role without BYPASSRLS; an index on `plots.user_id`). The build stops once on Next.js's security reminder before passing on a retry (task 27). `drizzle-orm` not installed: task 5 decides

### Task 5: Row rules proven through the pooler

**Status.** done, merged into `main` through PR #7 at `f4f50e0`, 2026-11-17

**Landed.** 2026-11-17: `src/lib/db.ts`'s `asUser(userId, work)` opens a transaction on `app_user`'s pooled connection (`APP_DATABASE_URL`), sets `app.user_id` with `set_config(..., true)`, runs the work and commits; an empty id is refused, and a connection that cannot roll back is discarded. No ORM (owner): plain parameterised SQL through `pg`; `@types/pg` 8.23.1 added for the type check. `scripts/row-rules-check.mjs`, through the same helper, as `app_user` over the pooler on `local`: A saves and reads back a plot (the control); B cannot read, change, delete it or save one in A's name; A's plot unchanged; a query outside `asUser` sees no plots; A's id never showed in the next transaction in 20 of 20 rounds; clean-up deletes it. 9 of 9 pass. Seen failing on `scratch`, a branch of `local` made by the owner, whose plots policy the session replaced with `using (true)`: six checks failed, the control and the id check passed. `local` re-checked afterwards, 9 of 9. Plan 1's fallback driver was not needed: `pg` holds the setting through the pooler. Tests 173, lint and type check pass. 2026-11-17, PR #7's review (PR7-1 to PR7-20, by a diff reviewer and three security scanners, each finding checked against the code; report in the session's notes): the owner chose to fix and push. `db.ts`'s pool logs a dropped idle connection instead of crashing the process (PR7-1). A malformed connection string is refused without being printed, password and all (PR7-2). Migration `0004` takes `app_user`'s right to edit a saved result (PR7-7, owner), applied to dev `main` by the session, `local` and `preview` reset from it by the owner. The firewall check fails a redirect, 401 or 403 as a first answer (PR7-6, owner). The row-rules check grew to 20: it confirms `app_user` over the pooler without BYPASSRLS, covers results (B cannot read or attach to A's plot; nobody edits one), AI-call counts (up yes, down and delete refused), rollback on error and the empty id, and wants each refusal's error code; its clean-up always runs. On `local` it scored 19 of 20 before the reset (only the 0004 line failed) and 20 of 20 after. `.env.example` says Secret, separate Preview and Production values, and the one-off launch migration (PR7-11, PR7-12, owner). Carried: PR7-17 to task 6, PR7-9 to task 7, PR7-10 to task 21. Left by choice: PR7-18 and PR7-20 (optional), PR7-19 (accepted). Tests 172 and 1 skipped, lint, type check and build (on its retry, task 27) pass

**Not verified.** The 20 rounds ran one after another, not side by side, so whether the pooler ever hands a reused server connection mid-transaction to another client was not stressed. PR #7's review: the dropped-connection crash (PR7-1) was not reproduced, only read in node-postgres's docs and pg-pool's source; `preview`'s ledger after its reset was not seen (the session has no string for it); the review fixes were written by the reviewing session and read by nobody else before the merge. Vercel's `attachDatabasePool` waits for task 6. `scratch` was deleted by the owner the same day; the session did not see it gone

### Task 6: Three environments shown apart

**Status.** done, merged into `main` through PR #9 at `4201094`, 2026-11-19

**Landed.** 2026-11-17, unattended run: `/setup-check` reads the `app.setup_check` label of the branch the app reached, fresh on each visit, and says "Not available" for a branch with no label, or that the database could not be reached, without the error's text. `src/lib/db.ts`'s pool gives up on a connection after ten seconds (PR7-17); `scripts/db-timeout.test.mjs`, against a stand-in server that never answers, passes in about 10 s with it and was seen failing (cancelled at 20 s) with the timeout removed, with a closed port refused at once beside it. `scripts/setup-check.mjs` passes only on exactly the expected label. `local`'s label written by the run with the owner role (`insert into app.setup_check (label) values ('local')`), after checking the owner, app and auth strings all name `local`'s endpoint. On a local production build: `local` passes; asked for `preview` it fails (the control); with the database string pointed at a closed port it reports the database unreachable and fails. README gains a table of the three environments, each branch and where its values come from. Pushed `task/finish/6-environments` and `plan/finish`; [PR #8](https://github.com/palasuhas/eudr-plot-evidence/pull/8) into `plan/finish` for the preview. On the preview `eudr-plot-evidence-git-task-finish6-environments-suhas-1596.vercel.app`, the first build of this branch, the page reached a database holding no label, so not `local`. Tests 174 of 174, lint, type check and build pass

**Not verified.** **Done 2026-11-17:** the owner wrote `preview`'s label; `scripts/setup-check.mjs preview` then passed on the previews of `task/finish/6-environments` and of `plan/finish` at `d6ea91e`. Vercel's `attachDatabasePool` was added afterwards, the same day, once the owner approved `@vercel/functions` (Q9): both pools are attached, `scripts/db-timeout.test.mjs` checks the app's is and was seen failing without it; whether it keeps an instance alive on Vercel was not seen. The preview's second build, with the unreachable-database fix, was checked later the same day: it reached a database (not "unreachable") holding no label. Nothing looked at by a person. Q9 and Q10 answered without you; reviewed by the owner the same day

### Task 7: Sign-in

**Status.** done, merged into `main` through PR #9 at `4201094`, 2026-11-19; the check on a preview passed with task 19

**Landed.** 2026-11-17, unattended run: `better-auth` 1.7.19 added with the owner's go-ahead (decision entry in `code.md`: MIT with 19 MIT dependencies, no install script, `npm audit --omit=dev` 0, pinned, older than the seven-day `min-release-age`). `src/lib/auth.ts` runs it on a `pg` pool as `auth_service` (`AUTH_DATABASE_URL`), email and password only, rate limits stored in the database, telemetry stated off (1.7.19's default is off; the code was read), hosts limited to Vercel's own addresses for the deployment or this machine. Migration `0005_sign_in.sql`: Better Auth's five tables in `auth`, copied from its own generator run read-only on `local`, row-level security forced, a policy for `auth_service` only, `auth_service`'s search path set to `auth`, and `user_id` in `app.plots`, `app.results` and `app.ai_calls` linked to the account with `on delete cascade`; applied by the run to `local` only, where `scripts/rls.mjs` lists all five new tables as protected. Pages `/sign-up` (it says there is no password reset) and `/sign-in`; the rail shows "Sign in", or the account's address and "Sign out". The forms post to `/api/auth/*`, because Better Auth's rate limits apply only there. PR7-9: `asSignedInUser` takes the id from Better Auth's session lookup of the cookie; `scripts/secrets.test.mjs` (was `cdse-secret.test.mjs`) now covers `APP_DATABASE_URL`, `AUTH_DATABASE_URL`, `OWNER_DATABASE_URL` and `BETTER_AUTH_SECRET` beside the Copernicus key, and fails if anything in `src/` but `auth.ts` imports `asUser`. `scripts/sign-in-check.mjs` on a local production build against `local`, 16 of 16: signs up, reads the session, signs out, a wrong password refused beside the right one, past the sign-in limit one address answered 429 while another was not, the counts are rows in `auth."rateLimit"`, `app_user` refused (42501) on the sessions and accounts tables while `auth_service` reads sessions, the helper runs as the cookie's account and runs nothing signed out or with a made-up cookie, and deleting the account deleted its saved plot. Seen failing with the helper given a fixed id. `scripts/sign-in-browser.mjs` in a sealed headless Chrome: signs up through the page, the rail names the account, signs out, a wrong password is told plainly, the right one signs in, no script error or refused script. `scripts/row-rules-check.mjs` now makes two real throwaway accounts first: 21 of 21 on `local`. The shell check's rail list gained "Sign in"; the shell, motion and CSP checks pass; phone passes with its fixture, while its live run timed out twice because JRC's map server did not answer (a direct request timed out too). A diff review (R7-1 to R7-7, each checked against the code by the run): fixed R7-1 (the sign-in pool had no error listener, so a dropped idle connection would crash the server), the logging half of R7-2 (the layout now logs why a session could not be read), R7-3 (`scripts/secrets.test.mjs` also fails if any app file but `db.ts` names `appPool`) and R7-7 (the check deletes only its own rate-limit rows); the sign-in check then passed 16 of 16 twice running and the browser check again. Tests 175 of 175, lint, type check and build pass

**Not verified.** **Done by the owner, 2026-11-17:** `BETTER_AUTH_SECRET` in `.env.local` (32 characters, seen by length only) and in Vercel's Preview (seen there by the owner); migrations 0005 and 0006 pasted into Neon's SQL Editor on `main` and on `preview`, each then listing 0001 to 0006. On the preview of `plan/finish` at `d6ea91e`, built before the secret was added, `/sign-up` and `/sign-in` loaded but every `/api/auth/` request answered 500. On the next build, `b4f3a7a`, the session checked over HTTP: the session lookup answers 200 (nobody signed in), a wrong password 401 `INVALID_EMAIL_OR_PASSWORD`, and a sign-in from a foreign origin 403 `INVALID_ORIGIN`. A sign-up by hand on a preview has not been done: no throwaway account was made there, since the session holds no string to delete it with. Then "the same works by hand on a preview" is still to do. The check's secret was made in memory for each run, so the owner's real secret has not been tried. Not looked at by a person, in dark mode or on a phone. Better Auth's rate limit behind Vercel's own `x-forwarded-for` was not seen; the local checks set that header themselves, and Better Auth counts every visitor together if the header ever holds several addresses (R7-5, left for a preview check). Left for the owner: whether to add Better Auth's session cookie cache so a signed-in page load stops reading the database (R7-2); the live site's full address list before launch, task 21 (R7-4); pages read the session on the server and cannot renew the cookie, so a person is probably signed out seven days after signing in however much they use the app, not traced in Better Auth's code (R7-6). Q11 and Q12 answered without you

### Task 8: Saved plots

**Status.** done, merged into `main` through PR #9 at `4201094`, 2026-11-19

**Landed.** 2026-11-18, unattended run: under a plot result, a signed-in person names the plot (the file's name filled in) and presses "Save this plot"; signed out, the result says to sign in instead. Saving goes to `/api/lookup` with `save: { name }`: the server looks the plot up again and keeps that result, so nothing the browser could edit is saved, and saving shares the lookup's firewall limit (Q14). `src/lib/plots.ts` saves, lists, looks up again (`again: <plot id>`) and deletes, every query through `asSignedInUser`; saving and deleting also need the request's Origin to be this site. Each result keeps its date, both map lines (Not available included) and `VERCEL_GIT_COMMIT_SHA`, or Not available off Vercel. "My plots" (`/plots`), in the rail for a signed-in person only (Q15), lists each plot with its result dates; `/plots/<id>` opens a result as it was saved, with its date and Deforest Lens's version, through the same `PlotResult` as a lookup, so it prints as an evidence sheet; "Look up again" adds a result; "Delete this plot" asks, then deletes it with its results (`DELETE /api/plots/<id>`). The home page now says nothing is stored unless the plot is saved. No migration: 0001's tables held everything. `scripts/saved-plots-check.mjs` on a local production build against `local`, 20 of 20: A saves (the control), lists, opens it identical to the save's answer, looks it up again (two results, newest first), a row with both lines Not available reads back so, and deletes it with its three results; B lists nothing and cannot open, look up again or delete A's plot; refused beside the control: an empty name, signed out, another Origin or none, a delete from another Origin; a plain lookup signed in saves nothing. Seen failing with the results read oldest first. `scripts/saved-plots-browser.mjs` in a sealed headless Chrome: sign up, save a circle, My plots lists it, the saved result shows its date and version, look up again, delete, and signed out the result offers sign-in; no script error or refused script. The shell and CSP checks pass. `scripts/secrets.test.mjs` lists the two new checks as readers of the sign-in keys. Tests 175 of 175, lint, type check and build pass

**Not verified.** Not run on a preview: the preview's database has the tables (0001), but nothing was saved there and nobody has used it by hand. Whether Vercel hands `VERCEL_GIT_COMMIT_SHA` to the function at run time was not seen; off Vercel it reads Not available. Both checks use the live JRC and Google map servers. A saved result's evidence sheet was not printed to PDF, only its button seen. Dates in My plots are in UTC with the zone named, since the server cannot know the reader's zone; the opened result shows local time. Not looked at by a person, in dark mode or on a phone. The plot file a result came from is not kept yet: task 26. Q14 and Q15 answered without you

### Task 9: Delete my data, and the privacy page

**Status.** done, merged into `main` through PR #9 at `4201094`, 2026-11-19

**Landed.** 2026-11-18, unattended run: `/account` (opened from the rail's "Signed in as …" line) shows the account's address, says an account unused for 12 months is erased without warning, and holds "Delete my account and data": the password, a confirmation, then Better Auth's own `/api/auth/delete-user` (switched on in `src/lib/auth.ts`, so its rate limits and origin check apply), which deletes the sessions, sign-in record and account; 0005's foreign keys cascade to plots, results and AI-call counts. `/privacy`, linked from the rail's foot and the sign-up form (Q16), says what is kept, where (Neon and Vercel, Frankfurt; backups in Cloudflare R2), for how long (until deleted, 12 months unused, backups 30 days more), who else sees it, how to delete it, and what the hosts' terms offer free plans. **Terms read 2026-11-18:** Neon's DPA page (updated 14 Oct 2026) covers "Self Service Plans", accepted by use, without saying whether Free is one, and the contract is with Databricks, Neon's parent; Neon's terms (14 Oct 2026) say the same; Vercel's DPA (17 Mar 2026) names Pro and Enterprise customers only; Vercel's terms (19 Oct 2026) keep Hobby personal or non-commercial and let Vercel train AI on a Hobby customer's content. The page says neither host clearly promises a DPA for Deforest Lens's plans. The method page now names Neon and no longer says Deforest Lens keeps nothing; the home page says nothing is stored unless saved (task 8). `scripts/delete-account-check.mjs` on a local production build against `local`: A with two plots, two results and an AI count, B with one of each; a wrong password deletes nothing (400 `INVALID_PASSWORD`), the right one leaves 0 rows of A's in `user`, `session`, `account`, `plots`, `results` and `ai_calls`, A's cookie opens no session, every row of B's remains; 8 of 8. Seen failing with Better Auth's delete switched off. `scripts/account-browser.mjs` in a sealed headless Chrome: privacy links from sign-up and the rail, the account page, a wrong password told plainly, the right one deletes and signs out, the privacy page's facts; no script error or refused script. The saved-plots, sign-in, shell (its rail list gained "Privacy"), CSP and phone checks pass. `scripts/secrets.test.mjs` lists the two new checks as readers of the sign-in keys. Tests 175 of 175, lint, type check and build pass

**Not verified.** The terms were read through a web fetch's summary, not line by line, and nobody with legal training has read the privacy page. The 12-month erasure and the nightly backups it describes are not running yet (task 10 waits for the owner and task 21); the R2 bucket's location is not stated because it is not known. The page will need OpenRouter once task 16 lands. Not tried on a preview or by a person, in dark mode or on a phone. Q16 answered without you

### Task 10: Nightly backup and a tested restore

**Status.** steps 1 to 4 done, merged into `main` through PR #9 at `4201094`, 2026-11-19; the first scheduled 02:30 run is tonight

**Landed.** 2026-11-18, the owner, step 1: a private R2 bucket `eudr-plot-backups` in the EU jurisdiction, Standard class, with a lifecycle rule deleting objects 30 days after upload; an R2 token `eudr-plot-backup-upload`, Object Read & Write on that bucket only; a GitHub environment `backup`, deployment branch `main` only, no reviewer, holding `BACKUP_DATABASE_URL` (production's owner role, direct), `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ENDPOINT` and `R2_BUCKET`. Seen by the session through GitHub's API: the branch rule `main`, no reviewer, the five names in the environment, no repository secrets. 2026-11-17, unattended run, step 2: `.github/workflows/backup.yml` runs at 02:30 UTC and on demand: installs `pg_dump` 18 from the PostgreSQL project's apt repository (Neon runs Postgres 18), dumps production in custom format to a dated file, uploads it to R2 with the AWS CLI, and only then runs `db/jobs/erase-inactive.sql` and logs how many accounts it erased; every value comes from GitHub secrets (`BACKUP_DATABASE_URL`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ENDPOINT`, `R2_BUCKET`), and the token can only read the repository. Migration `0006_last_seen.sql` gives each account a `lastSeenAt`, set by a trigger whenever a session is made or renewed (Q13); applied by the run to `local` only. `scripts/erase-inactive-check.mjs` on `local`, inside one rolled-back transaction, runs the job's own SQL file: an account unused for 13 months erased with its saved plot, one unused for 11 months kept (the control), one idle 13 months that got a session today kept; 5 of 5. Seen failing with the interval cut to 10 months (the 11-month account went). The sign-in check still passes 16 of 16 with the trigger in place. The workflow file parses (js-yaml): two triggers, four steps. Tests 175 of 175 and lint pass

**Not verified.** Step 1: the secret values, the bucket's privacy and its 30-day rule were seen by the owner only. Production was migrated on 2026-11-18 evening (task 21, step 1), so the erasure now waits only on the `UPLOADS_*` secrets; `UPLOADS_*` follow in task 21, step 4. **Steps 3 and 4** (one run on demand after task 21, then the restore into a throwaway project) wait for task 21. Migration 0006 on `preview` and `main` is the owner's, like 0005. The workflow has never run: the apt install, `pg_dump` against Neon, the R2 upload and `psql`'s output were not tried, and GitHub only runs a scheduled workflow from `main`. The trigger was proven with a session written by the owner role; with Better Auth's own writes it fired without error but its date was not read back. Since task 26 the job also deletes erased accounts' files (`db/jobs/erase-inactive.mjs`) and needs four more GitHub secrets, `UPLOADS_*`. Q13 answered without you


**Step 3, 2026-11-19, the owner with a session.** The owner ran `backup` on demand from the Actions tab (run 44528419296, at `d5a6150` on `main`): it passed. The log shows `uploaded eudr-plot-prod-2026-11-19.dump (27029 bytes)` and `erased 0 accounts`. That erasure ran as `account_eraser` through `ERASER_DATABASE_URL`, the role's first login with its own password, and under GitHub's pinned-actions rule. Not seen: the file in R2 (the session holds no R2 key).

**Step 4, the test restore, 2026-11-19, the owner with a session.** The owner created a throwaway project `eudr-plot-restore-test` (Frankfurt, Postgres 18), made `app_user`, `auth_service` and `account_eraser` in it with throwaway passwords (the dump's policies and grants name them), downloaded `eudr-plot-prod-2026-11-19.dump` from R2 (27,029 bytes, as the run logged) and put the project's direct owner string in `.env.local`. The session checked the string's host against Neon's listing for that project, then restored with `pg_restore --no-owner --clean --if-exists --exit-on-error --use-list`: the first try stopped on Neon's own `ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin` (permission denied in any customer database), so the two `DEFAULT ACL` entries for `cloud_admin` were left out of the list, 96 of 98 entries, and the rerun passed. **A real recovery needs the same: create the three roles first, and skip the `DEFAULT ACL` entries.** On the restored copy: every table's row count matched the dump's own (9 migrations, 1 label, the rest empty; sessions, verifications and sign-in counts empty by design), row-level security on and forced on all ten tables, 11 policies (as on dev `local` at nine migrations), `0009` and `0008`'s rights kept, the label reading `production`. The owner then deleted the project and the string; the session saw the project gone from Neon's listing and no such line in `.env.local`. Not verified: a large data volume (production has no real users yet), and a count of production taken at the dump's moment. The session listed the owner's Downloads folder (filtered to the dump's name) without asking first; the owner objected, and a session now asks before touching any folder outside the project. **Left for done:** one scheduled run (02:30 UTC on 2026-11-20).
### Task 11: The file check

**Status.** done, merged into `main` through PR #4 at `b4d7b73`, 2026-11-16

**Landed.** 2026-11-16: `/api/file-check` and `src/lib/file-check.ts` check every plot against every rule and list each fault by plot, with the corner or property and a count; a "Check a plot file" card sits under the plot lookup. The file is read through `featuresOf`, now shared with the lookup in `geometry.ts`. Over 4 MB is refused naming the EU's 25 MB. **Timing, on the dev machine:** 4 MB files of 2,000 to 5,000-corner outlines took 0.1 to 0.2 s; a ring built so every edge must be compared took 2.7 s at the limit chosen, 30 million edge comparisons per file. Outlines past it are checked for every other rule and say their crossings were not checked. A first try comparing every edge with every other took 8.7 s on real-shaped 4 MB files and was replaced. `scripts/file-check.test.mjs` (8 tests) and `scripts/file-check-browser.mjs`, which passed in a sealed headless Chrome on a production build of this task's tree. Tests, typecheck, lint and build pass.

**Not verified.** The timing is from the dev machine, not Vercel. `/api/file-check` has no firewall rate limit: task 2 names none for it. The browser check ran on a build of the uncommitted task tree on top of f4adafa, not on a preview. The card was not looked at by a person, in dark mode or on a phone. A plot whose outline folds back is reported as both overlapping and crossing. Q5 and Q6 answered without you.

### Task 12: The corrected file

**Status.** done, merged into `main` through PR #4 at `b4d7b73`, 2026-11-16

**Landed.** 2026-11-16: `src/lib/file-correct.ts` lists the changes with one right answer (close an open outline, drop a corner that merges at six decimals, Area as plain-number text, a property or geometry type differing only in capitals, a lower-case country code, a one-part Multi geometry) and makes only the ticked ones, on a copy, in the browser. The file check card lists them unticked, with "Download a corrected file", and says the other faults need the person. `scripts/file-correct.test.mjs` (4 tests) checks each change alone against task 11's check, all together, and none; `scripts/file-check-browser.mjs` now also ticks one change in a sealed headless Chrome and reads the download. Tests, typecheck, lint and build pass.

**Not verified.** A real browser download to disk was not tried: the check catches the file the page hands to the browser. Not looked at by a person. A property named "geometry" is left to the person rather than removed.

### Task 13: The spreadsheet reader

**Status.** done, merged into `main` through PR #4 at `b4d7b73`, 2026-11-16

**Landed.** 2026-11-16: the file check card also takes a CSV. `/api/spreadsheet` reads it on the server within the 4 MB limit and describes each column (could be latitudes, longitudes, areas in hectares, or text); the person picks the columns, and the same route builds a plot file of points and returns it with the EU file check of it. Every row left out is named with its row number and reason, blank rows included, so rows in equal plots built plus rows named. `src/lib/spreadsheet.ts` is the project's own CSV reader: commas or semicolons, quoted fields, doubled quotes, decimal commas, no new package. A column's description holds no cell value, for task 17. `scripts/spreadsheet.test.mjs` (5 tests) and three more steps in `scripts/file-check-browser.mjs`, which passed in a sealed headless Chrome. Tests, typecheck, lint and build pass.

**Not verified.** Not tried with a real exporter's spreadsheet, a CSV saved by Excel with a byte-order mark, or tab-separated files. No ProducerCountry column is offered: the plan names points and areas only. Not looked at by a person.

### Task 14: The evidence sheet

**Status.** done, merged into `main` through PR #4 at `b4d7b73`, 2026-11-16

**Landed.** 2026-11-16: "Print evidence sheet" under a plot result prints that result alone (`src/components/EvidenceSheet.tsx`, print rules in `globals.css`), adding a sketch of the outline, the lookup's date and time, each source link written out, and the method page's address; light colours are forced on paper. The lookup now returns the outline with the result, so nothing is asked again. `scripts/evidence-sheet-browser.mjs` looked up a plot on a production build in a sealed headless Chrome, pressed the button, found the title, date, both source names and the method link and no verdict word in print, and printed one page on A4 portrait and one on US letter. Tests, typecheck, lint and build pass.

**Not verified.** Not printed with satellite pictures loaded: the run had no Copernicus key, so a sheet with pictures may run past one page. Not printed from dark mode or on a real printer. The text check read the page in print mode, not the PDF's text. The saved-result button waits for task 8.

### Task 15: Every plot in a file, looked up in one go

**Status.** done, merged into `main` through PR #4 at `b4d7b73`, 2026-11-16

**Landed.** 2026-11-16: under the file check's report, a file of 2 to 100 plots (pasted, chosen or built from a CSV) offers "Look up every plot"; a larger one is told to go one by one. `src/lib/plot-queue.ts` sends one plot at a time to `/api/lookup`, starts at least two seconds apart retries included, waits and tries once more on a 429 or a 30 s timeout, then marks the plot "Not looked up" with "Try again". A refusal with a reason is shown as it is. A table fills with each plot's GFC2020 and Hansen line, a count and a Stop button; any row opens the full result, and "Print all evidence sheets" prints one page per looked-up plot. Points go as spots (Q7). No server route was added. `scripts/plot-queue.test.mjs` (4 tests, fake clock, stand-in lookup answering, refusing with 429 once, refusing, hanging; seen failing with the gap halved) and `scripts/plot-queue-browser.mjs`: on a production build in a sealed headless Chrome, the EU's many-farmers file filled all four rows (two farms refused as over 10,000 ha, two answered), four lookups at least two seconds apart, a row opened and print-all marked both sheets. Tests, typecheck, lint and build pass.

**Not verified.** Not run against the live firewall rule or a preview, so a real 429 was not seen. The print-all sheets were marked but not printed to PDF, so pages per sheet are unchecked. Not tried at 100 plots (about three and a half minutes). The plot card does not offer it (Q8). Q7 and Q8 answered without you.

### Task 16: The AI module, and AI explains the errors (s11)

**Status.** done, merged into `plan/finish` through PR #10 at `13aed75` (2026-11-18), then merged into `main` through PR #9 at `4201094`, 2026-11-19

**Landed.** 2026-11-18, unattended run: `src/lib/ai.ts`, the only reader of `OPENROUTER_API_KEY`, sends one `fetch` to OpenRouter (no package) with the model pinned as `openai/gpt-6-luna` and `provider.data_collection: "deny"`. The key's organisation blocks Anthropic's current models by a guardrail (OpenRouter: "Model blocked by guardrail"), so the model is the cheapest current one the key allows whose live answers kept to the rules (Q17). `/api/ai` (already in the firewall's costly-routes rule) takes `{ job, input }`: from another site 403; an unknown job, code or field 400, before anything is counted; signed out 401; past 20 a day 429, counted in `app.ai_calls` before the AI is asked; an AI that fails, is slow (20 s) or answers with a digit, a number word (ordinals included) or a verdict word: 502 and none of its text. The first job, s11, sends each error code found with Deforest Lens's own sentence for it and the EU field names involved, never a coordinate, plot name or producer name (Q18). "Explain in plain words" sits under the file check's fault list (`src/components/AiText.tsx`); signed out it says it needs an account; the answer shows under code's own lines, labelled "AI-generated". `sameOrigin` moved into `src/lib/auth.ts` so the plots and AI routes share it. The method page has a section naming OpenRouter, the model and what the button sends; the privacy page says what OpenRouter receives. `scripts/ai.test.mjs` (8 tests, offline, recorded answers): an accepted answer labelled and from the pinned model; the request holds the codes and field name and not a coordinate or plot name planted in the input; each refusal rule beside the control; signed out refused beside signed in, the AI not asked; the 21st request refused; another site and bad inputs refused before counting; a failing or empty AI answered with a sentence. Seen failing with "pass" dropped from the verdict words. `scripts/ai-limit-check.mjs` on `local`, 5 of 5: 20 counted, the 21st refused, the database holds 20, another person unaffected. **Live:** `scripts/ai-live.mjs` explained a closed-outline and a text-area fault correctly, accepted, for 0.0001765 dollars; the first two tries wrote "first corner" and were refused, which led to the prompt naming "the starting corner"; all live requests in the run together cost under a tenth of a cent. `scripts/ai-browser.mjs` in a sealed headless Chrome: signed out the button says it needs an account; signed in it showed a labelled explanation with no digit, the fault list unchanged; no script error or refused script. The file-check, plot-queue, shell, CSP browser checks and the saved-plots check pass. `scripts/secrets.test.mjs` names `OPENROUTER_API_KEY` as read only by `ai.ts` and its test. Tests 183 of 183, lint, type check and build pass

**Not verified.** Not run on a preview, and Vercel's copy of `OPENROUTER_API_KEY` was not seen. The firewall's 429 on `/api/ai` was seen in task 2 before the route existed. The refusal lists are Deforest Lens's own and strict: a fair answer using "once" or "half" is refused too. The AI's wording was read by the session only, not by the owner. Whether OpenRouter honoured `data_collection: "deny"` was not verified beyond it answering. A request is counted even if the AI then fails, by design. Q17 and Q18 answered without you; Q17 also needs your look, since a guardrail you or your organisation set decided it

### Task 17: AI finds the location columns (s12)

**Status.** done, merged into `plan/finish` through PR #10 at `13aed75` (2026-11-18), then merged into `main` through PR #9 at `4201094`, 2026-11-19

**Landed.** 2026-11-18, unattended run: a "Find the location columns" button above the column picker sends each column's heading and code's description (what its values look like, how many cells are blank), rebuilt field by field so nothing else reaches the AI, never a cell value. The AI answers in a fixed JSON of column letters (Q19); code turns each letter back into its column, drops a letter that names no column or a column whose values do not fit the role (latitude, longitude, hectares, text), and fills the person's choices with the rest, labelled AI-generated with a note to check each; nothing is built until Build is pressed. An answer that is not that JSON is refused. The method page lists what the button sends. `scripts/ai.test.mjs` grew to 12: task 13's messy German CSV with a recorded answer fills latitude B, longitude A, area C, name D, and the request holds no cell value; a letter naming no column and a text column offered as latitude are dropped while the rest stays; prose refused beside fenced JSON accepted; a column carrying its value range has the range left out. Seen failing with the role check removed. **Live:** `scripts/ai-live.mjs columns` answered B, A, C, D, accepted, for 0.0000469 dollars. `scripts/ai-browser.mjs` in a sealed headless Chrome: signed in, the button filled 1, 0, 2, 3, labelled, with nothing built yet. The file-check browser check passes (signed out the picker has no AI button, so its Build button is unchanged). Tests 187 of 187, lint, type check and build pass

**Not verified.** Not merged into `plan/finish`: during this run the branch was checked out in another worktree (`pr9`, apparently the "Open PRs review" session reviewing PR #9), so tasks 16 to 18 wait on their own stacked branches for you. Not run on a preview. A spreadsheet with more than 100 columns is refused by the AI route, as the reader refuses it. The AI's pick was right on the one spreadsheet tried; others were not tried. Q19 answered without you

### Task 18: AI sums up a plot (s13)

**Status.** done, merged into `plan/finish` through PR #10 at `13aed75` (2026-11-18), then merged into `main` through PR #9 at `4201094`, 2026-11-19

**Landed.** 2026-11-18, unattended run: "Sum up in words" under every plot result (a lookup, a saved result, the whole-file table's full results). Code sorts each map's answer into one category, in `src/lib/wording.ts`: GFC2020 labels some or all of the plot forest, none, does not cover it, or gave no answer; Hansen records loss inside the plot afterwards, none, does not cover it, or gave no answer. Code's written rule says the maps disagree when the forest map shows no forest yet the loss map records loss there. The browser sends only the two category keys; the server words them with each map's name, works out the disagreement itself, and sends nothing else: no coordinate, area, share, year or country. The summary shows under the map lines, labelled AI-generated, inside the part the evidence sheet prints. The method page lists what the button sends. `scripts/ai.test.mjs` grew to 15: the categories and the disagreement rule on an agreeing plot (the control) and a disagreeing one; for both, a request carrying planted coordinates, area, country and year sends none of them; a summary with "deforestation-free" refused beside a plain one shown; an unknown category refused. Seen failing with the rule changed from "and" to "or" (three tests). **Live:** two summaries, agreeing and disagreeing, both accepted, 0.0002252 and 0.0001199 dollars; the disagreeing one said the maps "show different things for this plot". `scripts/ai-browser.mjs` in a sealed headless Chrome: signed in, "Sum up in words" under a circle's result showed a labelled summary with no digit, inside the evidence sheet's part of the page. The evidence-sheet, plot-queue, saved-plots, phone, shell and CSP browser checks pass. Tests 190 of 190, lint, type check and build pass

**Not verified.** Not merged into `plan/finish`, for the same reason as task 17. Not run on a preview. The summary's place on a printed sheet was checked as on screen, not printed to PDF. Only the two category pairs above were tried live; a plot a map does not cover was tried offline only

### Task 19: Everything on a preview

**Status.** **done on a preview and on the live site**, merged into `main` through PR #9 at `4201094`, 2026-11-19; on the preview, two gaps (2026-11-18): the whole list passes on the `plan/finish` preview once the owner fixed its sign-in setting; the Côte d'Ivoire outline was pasted, not drawn, and atlas milestones k09 and k10 since marked

**Landed.** 2026-11-18, fourth unattended run, on the `plan/finish` preview (`eudr-plot-evidence-git-plan-finish-suhas-1596.vercel.app`) at `6b22f31`, after the owner put `OPENROUTER_API_KEY` in Vercel's Preview scope and applied 0007 to dev `preview` and `main`. New `scripts/preview-browser.mjs` walks the task's list in a sealed headless Chrome (shoot.mjs's `withChrome`) through the pages only, and deletes its throwaway account whatever happens. **Passed on the preview:** the four safety headers with a fresh nonce on each load and no X-Powered-By; `/api/health` 200; a country (Côte d'Ivoire) with both tables sourced and the EU class labelled background; signed out, "Explain in plain words" says it needs an account; sign-up; a square drawn in the Amazon, both lines naming their map with the label. `plot-browser.mjs` (a circle in Rondônia, a pasted outline in Côte d'Ivoire, pictures on click, no picture kept across plots) and `lookup-browser.mjs` (two points) pass there; `rate-limit-check.mjs` passes, six routes the app's answer then 429, Vercel refusing request 41. **Fails on the preview:** saving answers 500 "could not be saved" for a drawn plot and for a circle (which now keeps no file, so not the bucket), and the AI route answers 500 with no body. Reading My plots through the same login works, and deleting an account (which lists the bucket) works; locally both save and AI pass. The cause is in the preview's server log, which this run cannot read. **The whole list passes on a local production build against `local`** (sign-up, draw, save, look up again with two dated results, the later result's file Not available, the first's file downloaded, the evidence sheet printed, "Sum up in words" labelled, the broken EU file's two errors, a corrected download, "Explain in plain words" labelled, a CSV read with the AI's suggestion labelled, the many-farmers file's four plots, the account deleted with its session refused 401 and its sign-in refused). Q22 found on the way: the AI's explanation is refused for about one fault in four. **The cause, found the same afternoon with the owner:** the preview's server log said `saving a plot failed: insert or update on table "plots" violates foreign key constraint "plots_user…"`: Vercel's Preview `AUTH_DATABASE_URL` reached a different branch from `APP_DATABASE_URL`, so a new account lived in one database and its plot was saved in another (the AI's daily count failed the same way). The owner replaced Preview's `AUTH_DATABASE_URL` with the `preview` branch's pooled `auth_service` string and redeployed `6b22f31`; `preview-browser.mjs` then passed every step there, about 15:25 Berlin time: sign-up, the drawn square, save, look up again with two dated results, the later result's file Not available, the first's file downloaded, the evidence sheet, "Sum up in words" labelled, the broken EU file's two errors, the corrected download, "Explain in plain words" labelled, the CSV with the AI's suggestion labelled, the many-farmers file's four plots, and the account deleted with its session and sign-in refused

**Not verified.** The preview runs `6b22f31`, so the wrap-up's fixes (`791a3af`, on `plan/finish` only) were not on it. The drawn square's lookup never answered in 2 of 5 preview runs, while the same lookup sent directly answered in about a second: cause unknown, perhaps the clicks landing before the map has moved. The rate limits and the plan 3 checks ran before the setting was fixed, on the same code. Plan 3's task 11 asks for an outline *drawn* in Côte d'Ivoire; it was pasted there and drawn only in the Amazon. `/api/health` touching no database is shown by `scripts/health.test.mjs` on the code, not on the preview. Atlas milestones k09 and k10 are not marked: the atlas is the owner's page. One stopped run's throwaway account was left behind. A `preview-` account found on dev `local` was deleted there with its files the same day; that Preview's old sign-in string pointed at `local` is likely, not checked. Q22 and Q23 answered without you

### Task 20: A review of the interface

**Status.** done, merged into `main` through PR #9 at `4201094`, 2026-11-19

**Landed.** 2026-11-18, fourth unattended run, started before task 19 passed, by the owner's choice that morning. **The `web-design-guidelines` review** ran over every page and component (a subagent, 17 findings W20-1 to W20-17, each checked against its code line here; the table is under this task's entry). Fixed: a skip link as every page's first Tab stop (W20-3); focus moves to the AI's answer and to the "Saved as" line when the button or form it replaces goes (W20-2, two of its three cases); the lookup page's file picker named (W20-5); the corrections list keeps its list meaning (W20-6); the country name is an h2 (W20-7); long plot names wrap (W20-10); no spellcheck on the email field (W20-11); the result sheet and the drawer keep their scrolling to themselves (W20-15). **The contrast check** already returned from `scripts/pending/` on 2026-11-13 and passes in light and dark (`npm test`). **New `scripts/interface-browser.mjs`**, in a sealed headless Chrome on a local production build against `local`: every page, signed out and signed in (/, /check, /method, /privacy, /sign-in, /sign-up, /plots, /account, a saved plot, and / with a plot result), at 400, 900 and 1440 wide in light and dark, has no sideways scroll, measuring the page's own scrolling pane as well as the window, since from 768 wide only the pane scrolls; Tab alone reaches every visible control, 12 to 28 a page, and each shows its focus ring; the skip link takes the next Tab inside the page; saving moves focus to the saved line. 109 of 109. Seen failing: a 2000 px block added to a page, at each width; focus rings removed by inline style. `ai-browser.mjs` now checks focus lands on the AI's answer; `shell-browser.mjs` expects the skip link before the rail. Tests 196 of 196, lint, type check and build pass; the shell, AI, file-check, plot-queue, country, CSP, account and saved-plots browser checks pass

**Not verified.** W20-1 was wrong for the button tried: focus stays on "Look up" for the whole lookup; the other busy buttons were not tried. Left by choice, each in the table: W20-2's third case (the file fold shutting on its own button), W20-4 (a see-through dropdown in Windows dark mode, not seen), W20-8, W20-9, W20-12, W20-13 and W20-14, and W20-16 and W20-17 for plan 6. Not tried: a screen reader, a real phone, Safari or Firefox, and a person's eyes on the pages (plan 6, task 16). `saved-plots-browser.mjs` failed once on a save that never answered in a run of nine checks, then passed alone: most likely a slow live map

### Task 21: Launch settings

**Status.** the owner's, under way: **steps 1 to 5 done** (1 to 3 on 2026-11-18, 4, 4a and 5 on 2026-11-19, the owner with a session); the session's code for steps 1 and 4a merged into `main` through PR #9 at `4201094`, 2026-11-19; step 5's preview check passed; steps 1 to 5 checked live; step 8 open, 6 and 7 optional

**Landed.** 2026-11-18 evening, the owner with a session. **Step 1:** `db/roles.sql` run on `eudr-plot-prod` `production` (first with its placeholder passwords by mistake, then both changed with `alter role` to new ones kept in the owner's password manager); production's owner string put in `.env.local`, `scripts/migrate.mjs --on ep-autumn-haze-baye1178…` run by the owner from `plan/finish`, which applied `0001` to `0007` at 20:29 UTC; the session then read production, read-only: `scripts/rls.mjs` all ten tables `ok`, `app.migrations` all seven files, `app_user` and `auth_service` with `rolbypassrls` false. The owner wrote `production`'s `app.setup_check` label and removed the production string from `.env.local`; the session saw `OWNER_DATABASE_URL` back on dev `local` and no production host in the file. **Step 2:** the owner added `APP_DATABASE_URL`, `AUTH_DATABASE_URL` (production's pooled `app_user` and `auth_service` strings, from Neon's Connect box) and a new `BETTER_AUTH_SECRET` to Vercel, Production only, Sensitive. **Step 3, Neon's production checklist** (read 2026-11-18, fifteen items, with Neon's plans page for Free's limits): region Frankfurt beside Vercel's `fra1`, production the default root branch (task 3), pooled strings for the app and direct for migrations, dev's branches kept on purpose: met. Left undone because Free does not offer them: a paid plan (the owner's rule), a protected branch, autoscaling beyond 0.25 to 2 CU, scale-to-zero off (5 idle minutes), a history window over 6 hours, scheduled snapshots (one manual only), IP Allow, metrics export. Covered elsewhere: the restore rehearsal (task 10, step 4) and longer backups (task 10's nightly dump). The owner's choices: restart production's compute once after the merge and see the live site recover (added to task 23); `pg_stat_statements` skipped for v1. Earlier, 2026-11-18, fourth unattended run, started before task 19 passed, by the owner's choice that morning. **Step 1 (PR7-10):** `scripts/migrate.mjs` takes a session-level advisory lock on the direct connection before reading the ledger, so a second run at once refuses and applies nothing, and sets a 10-second `lock_timeout`, so a run behind a held table gives up instead of hanging. `scripts/migrate-lock-check.mjs` on `local`: the control run finds every file already applied; with the lock held by a second connection a run refuses (exit 1); with `app.migrations` held it gives up in 10.6 s; once both are let go a run succeeds. Seen failing against the old script: the second run went ahead, and the held table kept it waiting until the check was stopped at 120 s. **Step 8 added:** plan 7's task 8, the launch-key check, at that plan's request. Tests 196 of 196 (the key-reader check lists the new check as a reader of the owner string, like `erase-inactive-check.mjs`), lint, type check and build pass **2026-11-19, the owner with a session. Step 4:** a private `uploads` bucket on `eudr-plot-prod` `production` (the owner saw it Private; the session did not); a storage credential `uploads-production`, `storage:read` and `storage:write`, expiring in 1 year (owner's choice over dev's 30 days, so file saving does not stop by surprise), the form seen by the session; its four values put by the owner in Vercel Production as `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, Sensitive, and in GitHub's `backup` environment as `UPLOADS_*`, where the session saw all nine secret names and no repository secrets. Also `OPENROUTER_API_KEY` in Vercel Production, the same key as Preview's (owner's choice; they share its 18.69 credit). **Step 5:** Preview and Production held the same Copernicus client (the owner compared the two `CDSE_CLIENT_ID` rows); a second client `eudr-plot-preview`, Client Credentials, expiring 17 November 2027, not single-page, its ID and secret put by the owner in Vercel's two Preview rows only and in `.env.local`, so local testing no longer draws on the live site's allowance; the session got a token from Copernicus with `.env.local`'s client (200) and the owner matched its ID to the new client. **Step 4a:** the owner created `account_eraser` on dev `local` in the SQL Editor (the session saw it: login, no superuser, createrole, createdb or bypassrls). Migration `0008_account_eraser.sql` grants it `usage` on `auth`, `select (id, "lastSeenAt")` and `delete` on `auth."user"`, with a select and a delete policy both limited to accounts unused for 12 months, and nothing on `app.*`; applied by the session to `local` only. `scripts/erase-inactive-check.mjs` now runs the job's steps as `account_eraser` (the owner role grants itself the role and switches to it inside the rolled-back transaction): 15 of 15 on `local`, adding that it cannot read a plot or an email (42501, while the owner reads the plot), cannot delete an account used 11 months ago even when named, and that the cascade still takes the erased account's plot. Seen failing before 0008 (permission denied for schema auth). `backup.yml`'s erasure step reads a new secret, `ERASER_DATABASE_URL`, and `BACKUP_DATABASE_URL` stays for `pg_dump` only; `db/roles.sql` gains `account_eraser`; the job's comments and `docs/architecture.md` say four logins. Tests 197 of 197, lint and type check pass; `scripts/rls.mjs` on `local` all ten tables `ok`. **Then, the owner:** created `account_eraser` on `eudr-plot-prod` `production`, on dev `main` and on `preview`, each with its own password (titled `eudr-plot-<project> <branch>` in the password manager); put production's direct owner string in `.env.local` (first an `auth_service` string, caught by the session before any run) and ran `scripts/migrate.mjs --on ep-autumn-haze-baye1178…`, which applied `0008` (the session read the terminal). The session then read production, read-only: the role with login and no superuser, createrole, createdb or bypassrls; the two policies at one year; `delete` on `auth."user"` and `select` on `id` and `"lastSeenAt"` only; no `usage` on `app`; the ledger at eight; `scripts/rls.mjs` all ten tables `ok`. The owner took the production string back out, and the session saw no production host left in `.env.local`. The owner added `ERASER_DATABASE_URL` (production, direct, `account_eraser`) to the `backup` environment; the session saw ten secret names there. **Step 5's preview check:** after the push of `c4e3fb0`, the preview's `/api/pictures` (through the bypass header, the recorded test place) returned both pictures, 2020-10-07 and 2026-08-22.

**Not verified.** **Step 4a is blocked:** its migration grants rights to a new role, which the owner creates (`db/roles.sql`), so it cannot be proven on `local` until the owner has created that role there, and once in `db/migrations/` it would stop every migration run on a branch without it (Q24). Step 1: production's label was not read back (the string had left `.env.local`); `/setup-check` on the live site proves it after the merge. Step 2: the three values are Sensitive and were seen by nobody after saving; the `****` in Neon's Connect box was replaced by hand, and whether either password holds a character that breaks an address was not checked. Q24 answered without you. 2026-11-19: Vercel's new Production and Preview values were seen by nobody after saving (no Vercel login here); the bucket's privacy and the storage key's endpoint were seen by the owner only; pictures on a preview with the new client and on the live site, and a saved file on the live site, wait for a deploy and task 23. Step 4a: `account_eraser` was proven by switching to it from the owner's login, not by logging in with its own password, so its login and a connection string holding it were not tried; the role on dev `main` and `preview` was not seen (no string for either), and `0008` is applied on `local` and production only, so `main` and `preview` take it at their next migration run; production's `account_eraser` string was not tried, and the new workflow step has never run (task 10, step 3, after the merge); which Copernicus client served the preview's pictures was not seen, only that the Preview rows were changed before the push

**Later on 2026-11-19, dev `main` and `preview`.** The owner put both branches' direct owner strings in `.env.local` as `DEV_MAIN_OWNER_URL` and `DEV_PREVIEW_OWNER_URL` and chose to keep them there for later migrations (dev data only; production's string stays out). The session read both, read-only: `preview` holds its own label and `main` none; both had `0001` to `0007` and `account_eraser`. It then ran `scripts/migrate.mjs --on <host>` on each, which applied `0008`, and read back eight files in each ledger, `account_eraser`'s two policies and no `usage` on `app`. `scripts/setup-check.mjs preview` on the `plan/finish` preview passed (`preview` and no other). Some check scripts' notes still say this machine holds no string for `preview` (for example `scripts/preview-browser.mjs`); left as they are.

**Vercel's values seen, 2026-11-19.** With the Vercel CLI installed and signed in by the owner, `vercel env ls` (names, scopes and types only; no value printed or downloaded) shows Production holding `APP_DATABASE_URL`, `AUTH_DATABASE_URL`, `BETTER_AUTH_SECRET`, the four `AWS_*`, `OPENROUTER_API_KEY` and both `CDSE_*`, each a row of its own beside Preview's, all Secret except `CDSE_CLIENT_ID` (Config). Not seen: the values, and whether the Preview `CDSE_*` rows hold the new client (an edited row keeps its first date).

**Migration 0009 on production, 2026-11-19 (task 23's SA23-2).** The owner put production's direct owner string in `.env.local` and ran `scripts/migrate.mjs --on ep-autumn-haze-baye1178…`, which applied `0009` (the session read the terminal); the session read production, read-only: `app_user` without `update` on `app.plots`, with `select`, `insert` and `delete`; the ledger at nine; `scripts/rls.mjs` all ten tables `ok`. **The owner then kept the strings in `.env.local` until launch, by name (owner, 2026-11-19, reversing step 1's "for that run only"):** `DEV_LOCAL_OWNER_URL`, `DEV_MAIN_OWNER_URL`, `DEV_PREVIEW_OWNER_URL` and `PROD_OWNER_URL`, with no `OWNER_DATABASE_URL` set, so `migrate.mjs`, `rls.mjs` and the checks refuse until a run names its branch's string. The session recommended removing `PROD_OWNER_URL` between production runs. Step 8 stays the gate: `PROD_OWNER_URL` must be gone before launch, and plan 7's launch-key check should look for production's host under any name. **The same day the owner removed `PROD_OWNER_URL`** on the session's advice; the session saw no production host left in `.env.local`, only the three `DEV_…` strings.

### Task 22: README, method and privacy pages, and docs

**Status.** done, merged into `main` through PR #9 at `4201094`, 2026-11-19

**Landed.** 2026-11-18, fourth unattended run, started before task 19 passed, by the owner's choice that morning. **README:** its opening paragraph already gave the goal, the problem and how Deforest Lens works; added *Accounts, the database and deleting your data* (Neon in place of Supabase by the owner's brief of 2026-11-05, plain SQL through `pg`, the two least-privilege roles, row-level security with the id set per transaction, saved files, delete my data and the nightly erasure) and *How it was built* (Case 2, AI automation; `CLAUDE.md`; plans, tasks and unattended runs; the skills, subagents and slash commands, each with where it was used; the reviewed pull requests #2 to #7, #10 and #9; the project's rule on MCP and the command line; the checks). **`docs/architecture.md`:** a new *Accounts, the database and sign-in* section with its own diagram, and its summary no longer says the database is missing. **Method page:** names GitHub (the nightly job) and Cloudflare (the backups), and Neon's line now says it keeps a saved plot's file; `method.test.mjs` now requires Neon, GitHub and Cloudflare among the services and OpenRouter as the AI's. **Privacy page:** names GitHub beside Cloudflare; it matches task 9 and task 28's change to which files are kept. **The `sp-update-the-docs` sweep:** all 56 tracked markdown files outside `.claude/skills/` grepped for the claims this run changed; `docs/README.md`, `docs/plans/README.md` and the changed files read in full. Corrected: the plans index's rows for plans 3, 4 and 7, the docs index's architecture row, and plan 3's task 11 row, now filled in from task 19's preview run. Tests 196 of 196 with the link check, lint and build pass

**Not verified.** **Not covered:** which MCP servers the owner's sessions used is not recorded anywhere in the repo, so the README names the project's rule rather than a list, for the owner to add to. `docs/status.md` is brought up to date by the run's wrap-up, not here. Not read in full: the decisions files, the reference folder, plans 1, 2, 5, 6 and 7, and the four numbered folders of the owner's research, which this run did not touch. Left stale: plan 7's task 8 still says plan 4's side is not written; it is plan 7's own document, on `main`. The README and architecture page have not been read by the owner

### Task 23: Security scan and the reviewed pull request

**Status.** done, merged into `main` through PR #9 at `4201094`, 2026-11-19; migration 0009 on production, the live checks, the compute restart and milestone k11 done the same day

**Landed.** 2026-11-19, a session started from the owner's session, with the owner answering every decision. `main` was merged into `plan/finish` first; the work is on `task/finish/23-security-review`. **The reviews**, over the whole of `plan/finish` against `main`, in parallel: the Next.js scanner (SEC23), the Vercel and GitHub scanner (DEP23, which found the Vercel CLI and `gh` signed in on this machine and read Vercel's settings read-only, no value printed), a database, sign-in and storage audit (SA23), the diff reviewer (RVF) and the session's own `/code-review` (CR23). Each finding was checked against the code and, for the database, read back on dev `local`, `main` and `preview` (read-only). **Nothing was Critical or High.** `npm audit`: 7 moderate, all one advisory (minimatch GHSA-g3hv-75wg-m249) inside the lint tools through `typescript-eslint` 8.72.1, fixed in 8.73.0 (released 2026-11-16); `npm audit --omit=dev` finds 0, so nothing ships to the site; left until the fix is older (owner). **Fixed, the owner choosing each:**

- **SA23-2:** `app_user` could still edit a saved plot's outline, which every old result is shown against. Migration `0009_plots_unchangeable.sql` revokes it, as 0004 did for results. `scripts/row-rules-check.mjs` now refuses an edit by the owner as well as by another person: seen failing before 0009 (3 fails), 22 of 22 after, on `local`. Applied by the session to dev `local`, `main` and `preview`; read back on all three: no update, insert and delete kept, nine files in each ledger.
- **RVF-W4:** a missing AI key spent one of the person's 20 daily calls and gave an error page. The route now refuses before counting, with the usual sentence; `scripts/ai.test.mjs` shows nothing counted without the key beside one count with it, seen failing on the old code.
- **SEC23-1:** an account deleted while a save ran in another tab could leave that file in storage. Better Auth's `afterDelete` now clears the account's folder a second time, logging a failure rather than showing it (the account is gone by then). New `scripts/account.test.mjs`, seen failing on the old code.
- **RVF-W5:** when the account could not be read, *Account*, *My plots* and a saved plot showed an error page while the rail showed "Sign in". They now say `ACCOUNT_UNREACHABLE` (`orUnreachable` in `src/lib/auth.ts`); checked in `scripts/account.test.mjs`.
- **RVF-W6:** the plot's AI summary is keyed by the lookup's time, so a save's new lookup clears a summary of the first.
- **DEP23-1:** `checks.yml`'s actions pinned to the same commits as `backup.yml`. **DEP23-3:** `.env.example` records the one shared AI key. **RVF-W3:** the privacy page says sign-in attempts are counted briefly without an account too. **RVF-S7, S8, S10, S11:** `letter` and `BUCKET` no longer exported; the key-leak list exact (and the new test listed); the architecture diagram shows the erasure's own login and files deleted before and after; two slips.

**Checks.** `npm test` 201 of 201, lint, `npx next typegen` then `npx tsc --noEmit`, and `npm run build` pass. On `local` against that build: row rules 22 of 22, delete account 10 of 10, result files 14 of 14 (a real bucket: an account's delete takes every file, the other person's stays). **The second scan**, a fresh security agent over the same scope after the fixes: no Critical or High finding; `npm audit --omit=dev` 0.

**Checked, no action.** SEC23-2: the sign-in limit counts each visitor apart, read on dev `preview` (3 of 3 counters hold an address, none shared). CR23-2: account files go before the account on purpose, so a failed file delete keeps the account for a retry. RVF-W1: the vaguer EU sentences are the owner's Q22 choice (task 29). RVF-W2: digits still reach the AI, but task 29 measured no refusal in 72 asks. SEC23-4: React's taint would be a second layer; every server-to-browser path already filters. RVF-S12, SX23-5: the erasure's partial file loss is recorded (RV9-3). SX23-4: `/setup-check` waking the database is SEC9-1, the owner's firewall step. The README's line that PR #9 waits for the merge is still true.

**Left by choice (owner, 2026-11-19).** SA23-1, SEC23-3, SA23-3, SX23-1: free accounts could fill the 5 GB bucket or spend the shared AI key; the owner adds a Vercel firewall limit on sign-up instead of code caps. DEP23-4: Vercel's Bot Protection, turned on by the owner after the merge. After the course: CR23-1 (a plot's files deleted before its delete commits), DEP23-2 (actions on Node 20), DEP23-5 (the PostgreSQL key's fingerprint), SEC23-4, RVF-S1 to S6 and S9 (renames and tidy-ups), the lint tool update, SX23-2 (the backup reads as the owner role; a read-only dump role) and SX23-3 (the dump is not encrypted before upload).

**The owner's next steps.**

1. Apply `0009` to production, as with `0008`: production's direct owner string in `.env.local` for that run only, then `node --env-file=.env.local scripts/migrate.mjs --on <production's host>`, then take the string out. The app works with or without it, so before or after the merge.
2. Merge PR #9 (`plan/finish` into `main`) once its checks and preview are green.
3. On the merge commit: task 19's checks on the live site with a throwaway account deleted afterwards, `/setup-check` showing `production`, a saved result keeping its file, pictures on the live site.
4. Restart production's compute once in Neon and see the live site answer again without an error (task 21, step 3).
5. In Vercel's Firewall: a rate rule on `/api/auth/sign-up` (SA23-1), and the Bot Protection managed ruleset on, then a lookup tried (DEP23-4).
6. In GitHub's Actions settings: require actions pinned to a full commit (DEP23-1).
7. Mark atlas milestone k11 reached.

**Not verified.** Nothing ran on production or the live site. Migration 0009 is on the three dev branches only. The new pages' sentence (RVF-W5) and the summary reset (RVF-W6) were not seen in a browser, only through the unit check, type check and build. The second file pass (SEC23-1) was not tried with two tabs at once; the real check shows the delete still takes every file. Neon's 5 GB limit is from its plans page, not the project. The Neon MCP was not used (it needs the owner's sign-in); the databases were read with `.env.local`'s dev strings. The fixes were written by the reviewing session, and the second scan is the only other reader.


**The merge and the live checks, 2026-11-19.** On the owner's word the session merged PR #9 with a merge commit (`gh pr merge 9 --merge`, as the owner's other GitHub account): `4201094` on `main`, deployed to Production. The live site's `/setup-check` first showed no database (`getaddrinfo ENOTFOUND base` in Vercel's logs, sign-in's session lookup answering 500): both Production database strings from task 21's step 2 were not plain `postgresql://` addresses, which `pg-connection-string` reads as the host `base`. The owner re-copied both from Neon's Connect box (`app_user` and `auth_service`, pooled), tested each with a PowerShell check that reads it hidden and prints only host, user and pooling (both OK), and re-pasted them in Vercel; the session redeployed Production on the owner's word (`vercel redeploy`). Then, at `4201094` on https://eudr-plot-evidence.vercel.app: `scripts/setup-check.mjs production` passed (`production` and no other); the session lookup answered 200; `scripts/preview-browser.mjs` passed every step (headers and nonce, health, a country lookup, signed-out AI refusal, a throwaway account signed up, a drawn plot looked up, saved, looked up again with two dated results, its file downloaded, its sheet printed, the AI summary, explanation and column suggestion each labelled, the broken EU file and its corrected file, the many-farmers file, the account deleted with its session and sign-in refused, no script error); `/api/pictures` returned both pictures (2020-10-07, 2026-08-22); `plot-browser.mjs` and `lookup-browser.mjs` passed; `rate-limit-check.mjs` saw all six limited routes answer 429. `country-browser.mjs` is a local-build check and was run wrongly with an address; the live country lookup is covered by the full run. **Left for the owner:** restart production's compute and see the site recover; the Vercel firewall rule on `/api/auth/sign-up` and Bot Protection; GitHub's pinned-actions setting; milestone k11. Not verified: the AI's live answers were read only by the session; nothing was looked at by a person.

**The restart, 2026-11-19.** The owner restarted production's compute from Neon's *Computes* page. From 12:29:37 UTC, the session called the live session lookup and `/setup-check` every few seconds: six rounds, every one 200 and `production`, the first in about a second and the rest in under 0.33 s; `scripts/setup-check.mjs production` passed. Vercel's logs for those minutes hold only `pg`'s SSL-mode warning, no failed request. Not seen: a request landing during the restart itself, since the first call came after the owner reported it done.

**The firewall, 2026-11-19 (SA23-1, DEP23-4).** The owner added *Request Path starts with `/api/auth/sign-up`* to the one rate-limit rule, *Rate limit the lookup* (40 a minute per IP address, shared with the other paths; the plan allows one rule), and published it. On the live site, 44 empty sign-up requests (no account can be made from them): the first answered 400 from the app, then 429 with `X-Vercel-Mitigated: deny`, a few 400s again as the window rolled over, then 429. Only three got through before the first block, likely because the count is shared and Vercel's is approximate. Bot Protection was set to **Log** by the owner (owner's choice: Log until task 24's scripted checks are done, then Challenge); afterwards `lookup-browser.mjs` passed on the live site and a plain request answered 200.

**GitHub's pinned actions, 2026-11-19 (DEP23-1).** Every `uses:` in `checks.yml` and `backup.yml` was already pinned to a full commit. The owner ticked *Require actions to be pinned to a full-length commit SHA* under the repository's Actions settings; GitHub's API then read `sha_pinning_required: true`. Not seen: a workflow run under the new setting.

**Milestones, 2026-11-19.** On the owner's word the session marked atlas milestones k09, k10 and k11 reached, in the atlas's `deadlines` collection, each with what was seen live at `4201094`. Task 23 is done.
### Task 24: Known plots run on the live site

**Status.** done, merged into `main` through PR #11; the owner switched Bot Protection to Challenge the same day

**Landed.** 2026-11-19, a session started from the owner's session, with the owner answering both decisions. `main` was merged into `plan/finish` first; the work is on `task/finish/24-known-plots`. The record is [`docs/evaluation.md`](../../evaluation.md). Ten made-up plots in `scripts/fixtures/known-plots.json`: standing forest in Amazonas and DR Congo, plots cleared in 2021, 2023 and 2025 near Humaitá (found by scanning Hansen's loss-year pictures for single-colour blocks), farmland in Iowa and Beauce, the North Atlantic, Peary Land north of 80° N, and the corner of 10° S 60° W where four Hansen files meet. `scripts/known-plots-live.mjs` sends each to the live `/api/lookup` and reads the same box from the layers the providers' viewers draw: JRC's GFC2020 v4 WMS (`gfc2020_v4`, published on JRC's GFC page) and Hansen's v1.13 loss-year tiles at zoom 12, decoded with a few lines on `node:zlib`, no new package. **10 of 10 agree** on the headline (forest within 10 points, loss since 2021 or not, its main year), on the deployment of `c5fa5d6` at 13:13 UTC, and again after a lint tidy-up. Differences, none changing a headline, are EV-1 to EV-4 in the record (the viewer's coarser pictures put 3 to 6% of a plot in a neighbouring year). The owner's choice (2026-11-19): the script's reading counts, with KP03, KP05 and KP10 listed for a hand check before the presentation. **EU example files** on the live `/api/file-check`: one fault in `single-point.geojson` (the EU's slip), none in the other three. **AI three times each**, with the owner's go-ahead for a throwaway account on the live site (the permission check had stopped it): `scripts/ai-repeat-live.mjs` on `ab55319`, nine calls, all 200 and labelled; the column finder answered the same three times; explain and summary kept their meaning and changed wording. The same script deleted the account through "delete my data" (200), after which the old cookie opened no session and the password answered 401. **On dev `local`** (`.env.local`'s strings; no production host in the file): `scripts/rls.mjs` 10 of 10 tables protected, `scripts/row-rules-check.mjs` 22 of 22, and `scripts/delete-account-check.mjs` on a local production build 10 of 10. The app code on `main` is unchanged since `4201094` (empty `git diff` over `src`, `db`, `scripts` and the build files). Lint on the two new scripts and the link and secrets checks pass.

**Not verified.** Seven plots were read by script only; the owner checked KP03, KP05 and KP10 in the GLAD viewer, and their JRC side came from JRC's map service, not its viewer. EV-1 and EV-2 not settled against Hansen's full-resolution data. Row security was checked on dev `local`, not production (production was last read on 2026-11-19 in task 21). The AI's wording not judged by the owner. `scripts/ai-repeat-live.mjs`'s stricter checks from PR #11's review have not run against the live site.

**Bot Protection, 2026-11-19.** After the scripted runs the owner set Bot Protection to **Challenge** and published it. A plain request to `/` and to `/api/health` then answered 429 with `x-vercel-mitigated: challenge`. No workflow in `.github/` calls the site, so nothing of the project's is blocked.

**The owner's spot-checks, 2026-11-19.** KP03, KP05 and KP10 were checked: the Hansen side by the owner's eye in the GLAD viewer (longitude first in its search box), the JRC side drawn from the JRC's map service in the browser pane, since the EU Observatory viewer cannot go to coordinates. All three are consistent with Deforest Lens's results; KP03's 2021 cannot be told from 2022 to 2024 by colour. The table is in `docs/evaluation.md` under *For the owner to open by hand*.

**Reviewed, 2026-11-19 (PR #11).** A diff review and a security review found the two scripts' checks weaker than the record said; nothing changed a recorded number. Fixed on `plan/finish` by the reviewing session, read by nobody else: `known-plots-live.mjs` now requires Deforest Lens's loss answer over land (PR11-1), stops on a failed map picture other than "not found" (PR11-3), refuses picture formats it cannot read (PR11-7), and sends the bypass header so it runs past Bot Protection (PR11-R1). `ai-repeat-live.mjs` now shows sign-in and the session working before the delete and requires 401 after (PR11-4), checks each answer is 200 and labelled (PR11-5), prints the throwaway address (PR11-S1), runs each clean-up step on its own (PR11-Deforest Lens) and stops if sign-up fails (PR11-S4). On the owner's word the known plots were run again at 14:19 UTC with the stricter script: 10 of 10, every number the same; the AI script was not rerun (owner). `evaluation.md` says what the owner's spot-check did and did not cover (PR11-E1) and that GLAD's colour key differs from the tiles' (PR11-E2). PR11-2 and PR11-8 left as they are (owner). `npm test`, lint, type check and build pass.

### Task 25: Presentation outline, showcase upload and presentation

**Started 2026-11-19**, on `task/finish/25-presentation`, at the owner's word ("let's start the presentation outline"). Step 2 is drafted: [`docs/presentation.md`](../../presentation.md), nine slides in SCR order for ten minutes, with a proposed SMART goal and a demo path. Every figure on it is taken from `docs/evaluation.md`, the README, `src/lib/ai.ts` or plan 8's `trial.md`, and each one names its source.

**Steps 1 to 3, 2026-11-19.** The owner re-read the brief's page and found no changes (step 1). The owner kept the proposed SMART goal and said to go ahead with the outline (step 2). The owner chose Slidev for the slides, with a Hyperframes "brag video" to follow (step 3): the deck is `presentation/slides.md`, eleven slides from the outline (a cover, the nine, a thank-you), in Deforest Lens's light palette and Public Sans, with presenter notes naming each figure's source and a ten-minute countdown. Its packages live in `presentation/` only (decision: [`code.md`](../../decisions/code.md#the-presentations-slides-are-slidev-in-a-folder-of-their-own)). `npm run build` in `presentation/` passes, and slides 1, 4, 5, 8 and 9 were looked at in a sealed headless Chrome.

**Still to do.** The owner runs through the slides once in ten minutes; the brag video; revoking the preview bypass secret; the showcase upload; presenting.

**Not verified (step 2 draft).** Step 1, the owner re-reading the brief's own page, has not happened; the outline is built on this plan's table of the brief's asks, which came from the handbook. The SMART goal is a proposal the owner hasn't approved. The EUDR's application date is left out because no doc here records it. Plan 8's trial figures are on `plan/model-menu`, not yet on `main`. Steps 3 to 6 (slides, revoking the preview bypass secret, the showcase upload, presenting) have not started.

### Task 25: Presentation outline, showcase upload and presentation

**Started 2026-11-19**, on `task/finish/25-presentation`, at the owner's word ("let's start the presentation outline"). Step 2 is drafted: [`docs/presentation.md`](../../presentation.md), nine slides in SCR order for ten minutes, with a proposed SMART goal and a demo path. Every figure on it is taken from `docs/evaluation.md`, the README, `src/lib/ai.ts` or plan 8's `trial.md`, and each one names its source.

**Steps 1 to 3, 2026-11-19.** The owner re-read the brief's page and found no changes (step 1). The owner kept the proposed SMART goal and said to go ahead with the outline (step 2). The owner chose Slidev for the slides, with a Hyperframes "brag video" to follow (step 3): the deck is `presentation/slides.md`, eleven slides from the outline (a cover, the nine, a thank-you), in S3's light palette and Public Sans, with presenter notes naming each figure's source and a ten-minute countdown. Its packages live in `presentation/` only (decision: [`code.md`](../../decisions/code.md#the-presentations-slides-are-slidev-in-a-folder-of-their-own)). `npm run build` in `presentation/` passes, and slides 1, 4, 5, 8 and 9 were looked at in a sealed headless Chrome.

**Still to do.** The owner runs through the slides once in ten minutes; the brag video; revoking the preview bypass secret; the showcase upload; presenting.

**Not verified (step 2 draft).** Step 1, the owner re-reading the brief's own page, has not happened; the outline is built on this plan's table of the brief's asks, which came from the handbook. The SMART goal is a proposal the owner hasn't approved. The EUDR's application date is left out because no doc here records it. Plan 8's trial figures are on `plan/model-menu`, not yet on `main`. Steps 3 to 6 (slides, revoking the preview bypass secret, the showcase upload, presenting) have not started.

### Task 26: Each saved result keeps its original file

**Status.** done, merged into `main` through PR #9 at `4201094`, 2026-11-19

**Landed.** 2026-11-18. **Step 1, owner:** a private `uploads` bucket on dev `main`, `local` and `preview` reset from it (the bucket seen on all three); two storage keys, one per branch (`local` in `.env.local`, `preview` in Vercel's Preview scope, type Secret), 30-day expiry; the session saw the four names in `.env.local` and that its address names a branch other than `main`. **Steps 2 and 3, unattended run:** `@aws-sdk/client-s3` 3.1166.0 added, as the plan names it (decision entry in `code.md`: Apache-2.0, 25 dependencies Apache-2.0 bar one MIT and one 0BSD, no install script, `npm audit --omit=dev` 0, pinned, published 2026-11-10, older than the seven-day `min-release-age`). `src/lib/storage.ts`, the only reader of the keys, path-style, no presigned links. Migration `0007_result_file.sql` adds `file_key` to `app.results`, which must start with the row's own user id; applied by the run to `local` only. Saving writes the body the person sent (a pasted or uploaded file's own text) as `<user id>/<plot id>/<result id>.json` inside the same transaction as its row, so a failed upload saves nothing; "Look up again" keeps the outline it sent. A saved result offers "Download the plot file it came from", served by `GET /api/plots/<id>?result=<id>` after the row rules let the person read that row, as an attachment with `nosniff`; an older result says Not available. Deleting a plot deletes its files in the same transaction; deleting an account deletes them first through Better Auth's `beforeDelete`, so a failure deletes nothing; the nightly erasure is now `db/jobs/erase-inactive.mjs`, which runs `erase-inactive.sql` (now returning ids) and deletes each account's files before it commits, and `backup.yml` runs it with Node and four new secrets. The privacy page says files are kept with their results, deleted with them, not in the backups, and that Neon's docs do not say whether a deleted file lingers in branch history. `.env.example` lists the four names. `scripts/result-file-check.mjs` on a local production build against `local` and its bucket, 13 of 13: A saves from pasted text and downloads it byte for byte (the control); B gets 404 and signed out 401; look up again keeps a file; deleting a plot deletes its file; deleting A's account deletes every file of A's while B's stays; B deleted the same way. Seen failing with the account hook emptied. `scripts/erase-inactive-check.mjs` grew to 9 of 9: files for three throwaway accounts, a storage failure erases nothing, the 13-month account's file deleted while the others' stay. `scripts/secrets.test.mjs` treats `AWS_SECRET_ACCESS_KEY` as a key read only by `storage.ts`. On `local` the setup label had gone with the owner's reset for the bucket; the run wrote it back. The planted-failure run left its two throwaway accounts' three files in `local`'s bucket; the check now always clears its own files, and a one-off sweep deleted those three. The saved-plots, delete-account, sign-in, row-rules (all on `local`), saved-plots and account browser, shell and CSP checks pass on the same build. Tests 175 of 175, lint, type check and build pass

**Not verified.** **For the owner:** `preview`'s setup label was very likely wiped by the same reset (not looked at: the session holds no string for it), so `scripts/setup-check.mjs preview` would fail until it is written again; migration 0007 on `preview` and `main` is yours, like 0005 and 0006; GitHub secrets `UPLOADS_ACCESS_KEY_ID`, `UPLOADS_SECRET_ACCESS_KEY`, `UPLOADS_ENDPOINT`, `UPLOADS_REGION` for production's bucket come with task 21. Not run on a preview, and Vercel's copy of the preview key was not seen. The workflow's new Node steps have never run. Neon's soft delete: whether a deleted file stays readable from the branch's history was not tested. Newer AWS SDKs add checksum headers Neon's docs do not mention; put, get, list and delete worked on `local`. The download link was not pressed in a browser

**2026-11-19:** `preview`'s setup label was not wiped after all: the preview's `/setup-check` answered `preview` and no other, and the session read the label on the branch itself. Migration 0007 was already on dev `main` and `preview` (both ledgers read). The preview's result-file download was run by task 19.

### Task 27: Next.js security upgrade

**Status.** done, merged into `main` through PR #9 at `4201094`, 2026-11-19

**Landed.** 2026-11-17, unattended run: `next` and `eslint-config-next` pinned to 16.4.6, published 2026-11-09, older than the machine's npm seven-day `min-release-age`, which was left on. The installed docs read for breaking changes: the version 16 guide adds only two experimental flags removed in 16.3 and 16.4, neither in `next.config.ts`; Proxy's docs add limits on `use cache` and `use server`, neither used there; nothing in `src` or `scripts` uses `unstable_cache` or the renamed proxy-matching test helper. `npm audit --omit=dev`: 0 vulnerabilities. Tests 173 of 173 pass (the bundle check, skipped before, now runs), lint and type check pass, and `npm run build` passes on its first try with no security reminder. In a sealed headless Chrome on a production build of this branch: the plot-pane, file-check, phone, shell, country, lookup-head and motion checks pass; result-text, against the live JRC server, failed once inside its server start-up and passed on a rerun

**Not verified.** Not run on a Vercel preview. Nothing looked at by a person. The first result-text failure's message was cut off by the log and was not diagnosed. The advisory itself was not reproduced: Deforest Lens uses neither `use cache` nor `unstable_cache`

### Task 28: The third run's four open findings

**Status.** done, merged into `main` through PR #9 at `4201094`, 2026-11-19

**Landed.** 2026-11-18, fourth unattended run, after the owner chose "fix all four" that morning. **SEC3-3:** one account keeps at most 300 plots (`PLOTS_PER_ACCOUNT` in `src/lib/wording.ts`); the next save is refused with 409 and a sentence, counted inside the save's own transaction, where the row rules count only that person's plots. **DR3-2:** "Sum up in words" has a partly covered case for each map (`part-no-forest`, `part-no-loss`), so a map covering part of the plot says "none" only of that part; a partly covered forest map is no disagreement (Q20). **DR3-3:** the result card is keyed per lookup, not per place, so the same place looked up again drops the last "Saved as" line and AI summary; a save keeps the card. **DR3-6:** a file is kept only when a drawn, pasted or uploaded plot is first saved; a circle from the form and every "Look up again" keep none and say Not available in a new sentence; the privacy page says so. Checks: `scripts/ai.test.mjs` (seen failing without the fix), `saved-plots-check.mjs` (299 fillers, the 300th saved as the control, the 301st refused; 21 of 21 on `local`), `result-file-check.mjs` (look up again and a circle keep no file; 13 of 13 on `local`), `saved-plots-browser.mjs` (the same place looked up again shows a fresh card; seen failing with the old key, in a sealed headless Chrome on a local production build). Tests 196 of 196, lint, type check and build pass

**Not verified.** Not run on a preview (task 19 does). Two saves at the same instant can each pass the cap by one: no lock, said in the code. A plot picked from a many-plot file keeps Deforest Lens's rebuilt outline of that one plot as its file, not the whole file. The AI's actual sentences for the new categories were not read: no OpenRouter call was made. Q20 and Q21 answered without you

### Task 29: The file check's sentences without number words (Q22)

**Status.** done, merged into `main` through PR #9 at `4201094`, 2026-11-19

**Landed.** 2026-11-18, with the owner, who chose Q22's recommendation (reword the sentences) and then the plain swaps in the AI's instructions. **The sentences:** all 17 of the 26 in `src/lib/eu-file-rules.ts` that held a number word now hold none ("like a bow tie" for a figure eight, "the starting corner" for the first, "a short ISO country code in capital letters" for two-letter, "no area at all" for zero, and so on); digits stay where the EU's own limit needs them (25 MB, 4 pairs, 6 decimals). `scripts/eu-file-rules.test.mjs` now refuses a sentence holding a number word, beside a plain one passing, and was seen failing on the old sentences. **The instructions:** the AI is now also told to say "a corner", "a pair of corners", "the duplicate", "a single part", "both" or "several" rather than count (`src/lib/ai.ts`). **Measured** with three asks per fault, 72 in all, about a cent each round: before, 17 refused; with the sentences reworded, 14 (the model wrote "two corners" and "remove one" itself); with the swaps too, none, and one OpenRouter non-answer. The refusal rule is unchanged. Tests 197 of 197 after a build, lint, type check and build pass; `ai-browser.mjs` (explanation and summary shown, labelled) and `file-check-browser.mjs` pass on a local build

**Not verified.** Not run on a preview. The swaps apply to all three AI jobs; the summary and the columns were seen working once each, not measured. 72 asks is a small sample: a rare refusal is still possible. The owner has not read the new sentences one by one


### Wrap-up of the unattended run, 2026-11-16

The run ended with a diff review and a security scan of `plan/finish` against `main`. Fixed on
`task/finish/wrap-up`, each with a check: a crafted CSV could keep the server busy (FIN-SEC-H1, now
capped at 100 columns and 10,000 rows, blank rows found once); the whole-file table could show 0
for ground a map does not cover, and rounded small losses to 0 (P4R-1); a run kept going after its
table was gone, and two tables paced apart (P4R-2, now one pacer a page and a stop on unmount); a
file of millions of empty plots (FIN-SEC-M1, now capped at 10,000 plots); a bare server error on
an unexpected file (FIN-SEC-L1, L2); plots after Stop left as "Waiting" (P4R-3); the "need you"
note counted by totals (P4R-4); "over 4 MB" for a file just under (P4R-5); the Type II note without
its source (P4R-8); the download link withdrawn at once (P4R-12); and a number too long to hold
(FIN-SEC-L4).

Left for the owner: firewall rate limits on `/api/file-check` and `/api/spreadsheet` (FIN-SEC-L6);
how the queue should use the shared request helper (P4R-6); whether to drop the unused `too-large`
rule (P4R-11). Both done on `fix/pr12-open-items`, 2026-11-19, merged through PR #14 at `e5a995d`: the queue sends through `send.ts`'s
`post`, the helper `send` is built on (`send.test.mjs`); the `too-large` rule is dropped, since Deforest Lens
refuses a file over about 4 MB before the EU's 25 MB could apply, and a check now fails on any rule
the file check never reports (`eu-file-rules.test.mjs`). Left by choice, optional: shared copies of the line types and property names
(P4R-7), helpers that could move to a browser-safe file (P4R-9), the queue's own plot-name reader
(P4R-10), the Excel byte-order mark and trailing blank lines in a CSV (P4R-14), hidden sheets
printing on a person's own Ctrl+P (P4R-15), the two-second gap sitting on the limit (P4R-16), and
the collinearity test past 95 degrees of span (FIN-SEC-L5).

### Wrap-up of the third unattended run, 2026-11-18

The run ended with a diff review (DR3) and a Next.js security scan (SEC3) of its own code, from the
merge of `main` at `8c14dba` to task 18, on `task/finish/wrap-up-3`. Each finding was checked against
the code before it was acted on. Nothing was Critical. Fixed there, each with a check where it
changes behaviour:

- **SEC3-1, DR3-1 (High):** a spreadsheet with no heading row sent its top row, coordinates
  included, to the AI as headings. The server now sends a heading that reads as a number or holds a
  coordinate-like decimal as blank, and the method page says the top row is what is sent. A check
  in `scripts/ai.test.mjs` sends a headless sheet beside a normal one, and was seen failing without
  the fix.
- **SEC3-4:** the nightly backup gave its database string and R2 key to every step, the package
  install included; each secret now reaches only the step that uses it.
- **DR3-7:** a storage failure made the download answer with an error page saved as the plot file;
  it now answers with a sentence.
- **DR3-8:** "Explain in plain words" showed for a plot whose only note was unchecked crossings, and
  failed when pressed; it now shows only when a fault code was found.
- **DR3-9:** three stale comments. The unused AI cost is kept: `scripts/ai-live.mjs` prints it.

Left for the owner, each with a recommendation:

- **SEC3-3 (decide):** no cap on how many plots, with files of up to 4 MB, one account can save.
  Recommended: a cap of a few hundred plots per account, refused in a plain sentence, before launch.
- **DR3-2 (fix next):** "Sum up in words" calls a plot GFC2020 covers only in part "none of the plot
  as forest" when its covered part has none. Recommended: a "partly covered" category for each map,
  used by the disagreement rule too.
- **DR3-3 (fix next):** looking up the same place again keeps the last result's "Saved as …" line and
  AI summary under the new answer. Recommended: reset the result card on each new lookup, not on a
  save.
- **DR3-4 (fix the wording):** files are deleted before rows, so if the database step then fails,
  "Nothing was deleted" is untrue for the files, and the nightly job's header says nothing is erased
  on a failure though earlier accounts' files may be gone. Recommended: say so plainly, and keep the
  order, which never leaves a file without a row. *Corrected by PR #10's review (RV10-6): the order
  can leave a row pointing at a file that is gone, not the other way round; such a result's download
  now says its file is Not available instead of "not among your saved plots".*
- **DR3-6 (decide):** "Download the plot file it came from" after "Look up again" gives Deforest Lens's
  rebuilt outline, and for a circle the form's three fields. Recommended: keep a file only for a
  pasted, uploaded or drawn plot, and show Not available otherwise.
- **SEC3-2, DR3-5 (checked):** both reviewers read two comments as disagreeing on whether the
  firewall covers `/api/ai`. They do not: task 2's row records the rule widened to `/api/ai` on
  2026-11-17; `plots.ts`'s comment is about a new path. Accounts are free, so 20 AI requests a day
  per account does not cap total spend; the key's 18-dollar balance and OpenRouter's cap do.
- **Optional:** DR3-10 (two shared helpers written twice, a browser and a server function with one
  name), DR3-11 (the method page pulls in the whole AI module for the model's name).

### Wrap-up of the fourth unattended run, 2026-11-18

The run's own code, from `9b10bc0` to the end of task 22, was reviewed on `task/finish/wrap-up-4` by
a diff review (DR4) and two security scans (SEC4 Next.js, DEP4 Vercel), each a subagent with a time
budget. Each finding was checked against the code before it was acted on. Nothing was Critical or
High. Fixed, each with its check run again:

- **SEC4-1 (Medium):** the new `scripts/migrate-lock-check.mjs` filled in `migrate.mjs`'s `--on`
  confirmation itself, so with production's string left in `.env.local`, as task 21's launch run
  has it, the check would have migrated and locked production. It now needs `--on <host>` typed on
  its own command line, and refuses without it (seen refusing; 4 of 4 with it on `local`).
- **SEC4-2:** the same script printed a malformed connection string in its error; it now has
  `migrate.mjs`'s guard. **DR4-5:** each run it starts has a 60-second limit and a fixed folder.
- **SEC4-3:** saves arriving together could each pass the 300-plot cap; a per-account transaction
  lock now orders them, and the comment says so. **DR4-10:** a comment on the cap corrected.
- **DEP4-1:** `scripts/preview-browser.mjs` sent the bypass secret to any address it was given; it
  now refuses anything but an https `*.vercel.app` address or a build on this machine (seen
  refusing `http://example.com`).
- **DR4-2:** the cap check left one plot file in the dev bucket each run; its two cap saves are
  circles now, which keep no file. **DR4-4:** a save finishing after a newer lookup put the old
  plot's card back; it now applies only to the lookup it came from. **DR4-6:** both new browser
  checks reported a clean-up failure when no account had been made. **DR4-8:** the method page's
  list heading now covers the services that keep a copy, GitHub and Cloudflare among them.
- **DR4-1 (Q25):** the privacy page now says a plot picked from a file of several keeps Deforest Lens's copy of
  that one plot, not the whole file.

Tests 196 of 196, lint, type check and build pass; on `local` against that build, saved plots 23 of
23, result files 14 of 14, the migration lock 4 of 4, and the saved-plots browser check 9 of 9.

Left, each with a recommendation:

- **DR4-3 (optional):** a person at the cap waits for a full map lookup before being refused.
  Recommended: count before the lookup as well, keeping the count inside the save.
- **DR4-7 (optional):** the skip link points nowhere on Next.js's built-in "not found" page.
  Recommended: a small not-found page with a `main` the link can reach, with plan 6.
- **DR4-9, SEC4-4, DEP4-2 (optional):** the Tab key press written three times in two checks; the
  bypass secret not yet in `secrets.test.mjs`'s list; the browser checks keep the bypass header on
  every request after the first, safe today only because the script policy allows no outside host.
  Four older scripts share DEP4-1's unchecked address.

Not verified: none of the fixes ran on the preview, where saving still fails (task 19); the fixes were
written by the run after the reviews, and no reviewer has seen them.

### The review of pull request 9, 2026-11-18

A separate session reviewed PR #9 (`plan/finish` into `main`: tasks 27, 6, 7 and 10 step 2, plus
PR #10's work, which had its own review the same day and got a lighter pass) after merging `main`
into `plan/finish`. A diff review (RV9), three security reviews (SEC9 Next.js and Better Auth, DEP9
Vercel and GitHub Actions, SA9 database and sign-in) and the session's own code review (CR9) ran
in parallel; each finding was checked against the code before the report. Nothing was Critical or
High. The owner answered three decisions and chose every optional item. Everything below is fixed
on `plan/finish`, a check beside each behaviour change:

- **RV9-1, SEC9-2, SA9-7, CR9-2:** the sign-in pool was a hand copy of the app's and lacked its
  guard, so a missing `AUTH_DATABASE_URL` (production's case today) quietly tried a database on the
  same machine. One `makePool` in `src/lib/db.ts` now makes both pools and refuses a missing string
  by name; `scripts/db-timeout.test.mjs` shows the refusal beside a pool made and attached, seen
  failing without the guard.
- **DEP9-1:** the storage client found its own key, and Vercel may put stray `AWS_*` values such as
  `AWS_SESSION_TOKEN` into a function. It now gets exactly the two key values.
  `scripts/storage.test.mjs`, against a stand-in server on this machine, shows no stray token sent
  beside the unaided client sending it; seen failing without the fix.
- **RV9-2, SA9-4:** nothing checked that a renewed session keeps an account from erasure, only a new
  one. `scripts/erase-inactive-check.mjs` adds an account idle 13 months whose session is renewed;
  10 of 10 on `local`, and seen failing with the trigger changed to fire on insert only (inside the
  rolled-back transaction; the trigger on `local` read back unchanged).
- **RV9-3, SA9-3, CR9-3, RV9-8:** the erasure's header now says that when storage refuses a file,
  the accounts handled earlier that night keep their rows without their files until the next night;
  the check's leftover count is gone.
- **DEP9-3, SA9-6, SA9-5, RV9-4, DEP9-4 (owner chose SA9-5 and the checks):** the backup's checkout
  leaves no GitHub token on disk; the job stops if `BACKUP_DATABASE_URL` is a pooled string; the
  dump leaves out the rows of `auth.session`, `auth.verification` and `auth."rateLimit"` (IP
  addresses; a restore just signs everyone out), tried with pg_dump 18 on `local`, data only;
  `scripts/backup-workflow.test.mjs` also refuses a token that may write, a `${{ }}` inside a shell
  script, and the dump deleted after the package install.
- **RV9-5, RV9-6, RV9-7:** the key-leak check reads `db/` too; a comment in the sign-in check counts
  attempts right; `.env.example` names who reads the sign-in values.
- **RV9-9, RV9-10, RV9-11, SEC9-3, RV9-12 (owner chose all):** one session lookup per page render
  (React's `cache`, as Next.js's authentication guide shows); the rail's pages are one filtered list;
  a failed sign-out says so; the drawer's line sits over the whole foot again, as the mockup has it.
- **SA9-1, SEC9-4, CR9-1 (owner: keep the clear sentence):** sign-up says when an address already
  has an account. The session first recommended hiding it, then found that without email it cannot
  be hidden for real (a hidden sign-up must sign in next, which fails only for a taken address) and
  asked again. The owner kept the plain sentence; `src/lib/auth.ts` records the choice. Anyone can
  still take an address that is not theirs, since Deforest Lens sends no email.

Tests 195 of 195 (the bundle check included, after a build), lint, type check and build pass. On
`local`, against that build: setup check, row rules 21 of 21, sign-in 16, saved plots 21, delete
account 10, result files 13, erasure 10, and the sign-in, account, saved-plots and shell browser
checks in a sealed headless Chrome.

Checked, no action: CR9-4 (the first nightly run creates the `backup` environment with no branch
rule; task 10, step 1's check catches it); SA9-2 (a separate erasure login would be blocked by the
row rules: task 21, step 4a already gives it its own row rule and the erasure check as that role);
task 27 clears GHSA-mfr8-8qww-v76h (first patched in 16.4.5) and GHSA-vc7v-qv4w-wrv8; R7-5 and R7-6
now confirmed in Better Auth 1.7.19's code, already recorded in task 7's row.

Left for the owner:

- **SEC9-1 (owner: firewall):** `/setup-check` wakes the database on every visit. Task 2, step 4.
- **DEP9-2 (owner: plan 7):** `main` has no rule, so a changed backup job could be pushed straight
  to it and run with production's key. Noted in plan 7's task 5.

Not verified: nothing ran on a preview, production or a real bucket; the storage fix is shown
against a stand-in server only, since storage has never run on a preview; the one-lookup-per-render
change was checked by type check, build and the browser checks, not by counting database reads;
whether the owner's GitHub plan allows environment rules on a private repo; the fixes were written
by the reviewing session and nobody else has read them.

### The review of pull request 10, 2026-11-18

A separate session reviewed PR #10 (this run's work, `task/finish/wrap-up-3` into `plan/finish`) with
a diff review (RV10), three security reviews (SEC10 Next.js, DEP10 Vercel and GitHub, SA10 database,
sign-in, storage and AI) and its own code review (CR10). Each finding was checked against the code.
Nothing was Critical or High. The owner answered the four decisions and chose every optional item;
everything below is fixed on the branch, a check beside each behaviour change:

- **SA10-1, SA10-2:** deleting an account needed no password from a session under a day old, and
  allowed a hundred guesses in ten seconds. A Better Auth hook now refuses it without a password, and
  `/delete-user` has sign-in's three in ten seconds. `scripts/delete-account-check.mjs` sends no
  password and four rapid guesses beside the right password.
- **SEC10-1, RV10-4, SA10-7 (owner: blank data-like headings):** SEC3-1's fix still sent a
  headless sheet's text cells, such as a farm's name. The headings now go only when the top row looks
  like headings (some column holds numbers and no top-row cell is a number or a coordinate, degrees
  included); otherwise every heading is blank. `scripts/ai.test.mjs`, seen failing on the old code.
- **RV10-1, DEP10-6, RV10-11:** `deleteFiles` looped for ever when storage refused a file; it now
  stops with an error. Storage refuses to start without `AWS_ENDPOINT_URL_S3`. Its unused count is gone.
- **RV10-2, SA10-6 (owner: hedge now, ask Neon), RV10-9:** the method page's Neon line now says what an
  account keeps; the privacy page says Neon soft-deletes a file for an unstated time; a stale header.
- **RV10-5 to RV10-8, CR10-1, SA10-4:** the file check's AI text resets on a new build; one outline
  builder in `src/lib/saved.ts`; a result whose file is gone says Not available; a download reads the
  session once (saving keeps its second read on purpose, said in its comment); the summary sends the
  map names without digits, so a name repeated by the AI is not refused; the stray-file case is
  explained in a comment.
- **DEP10-2 to DEP10-5, SEC10-3, RV10-10 (owner: the `backup` environment):** the backup job's
  actions are pinned to commits, it takes its secrets from a `backup` environment only `main` may use,
  it deletes the dump after uploading it, and installs runtime packages only.
  `scripts/backup-workflow.test.mjs` refuses a copy that drops each one. `.env.example` names
  `OPENROUTER_API_KEY` and production's storage key.

Left for the owner:

- **DEP10-1:** `vercel env ls` on 2026-11-18 showed no `OPENROUTER_API_KEY` in any Vercel scope, so
  every AI button fails on a preview. Add it, type Secret, a separate small-capped key for Preview.
- **DEP10-3:** create the `backup` environment and its secrets (task 10, step 1, rewritten). Done by
  the owner, 2026-11-18.
- **SA10-3 (owner: in task 21):** the erasure's own login, task 21 step 4a.
- **SA10-6:** ask Neon how long a soft-deleted file stays recoverable; the privacy page then says so.

Not verified: nothing was run on a preview, a bucket or OpenRouter; the delete-account check's new
lines and the backup environment have not run; the fixes were written by the reviewing session.

### The review of pull request 4, 2026-11-16

Before the merge into `main`, the PR had a diff review (RV4), a `/code-review` (CR4), and the
Next.js (P4S) and Vercel (VDEP) security scans. Nothing was critical or high. Fixed on
`task/finish/pr4-review`, each with a check: the queue's count counted refused and unsent plots as
looked up (RV4-1, CR4-1); a file over Vercel's 4.5 MB got a bare error, now refused in the page
with Deforest Lens's sentence (RV4-3, VDEP-L1); a CSV of millions of line breaks was read whole before the
caps, now refused while reading (P4S-M1); retired codes such as SU and YU passed as ISO countries,
now checked against the 249 written out (CR4-2); a long-named CSV could build a reply over 4.5 MB
(VDEP-L2); a reply with no answer in it would crash the table (CR4-5); two spellings of one EU
property name were both renamed, losing one value (CR4-6); Stop overwrote answers already shown
(RV4-6); `spreadsheet.ts` marked server-only (P4S-L2).

The owner's decisions, applied: point plots print as full evidence sheets (RV4-2); a CSV-built file
can be downloaded (RV4-4); a file that is not UTF-8 is read again as Windows-1252, as Excel saves
(RV4-5); the sheet's date is the server's stamp on the answer (RV4-10); merged with a merge commit,
then the firewall rules for the two new routes added the same day (P4S-M2, FIN-SEC-L6). Optional
fixes the owner asked for: one verdict check over every fixed sentence (RV4-14); a near-closed
outline closed by rewriting its last corner (RV4-8, CR4-3); the sheet header, footer and print
colours only on a sheet being printed (RV4-11); the "needs you" note counted per fault (RV4-7); an
unclosed CSV quote said (RV4-9); leftovers tidied (RV4-13); the hidden print copies memoised (CR4-9).

**Checked:** 141 tests (140 pass, 1 skipped as before), typecheck, lint, build, and the evidence
sheet, file check and whole-file lookup browser checks in a sealed headless Chrome.
**Not verified:** a real Excel CSV file; a person's own Ctrl+P; Vercel's actual reply to an
oversized upload; anything on the live site before the owner's firewall rules exist.

### 1. The EU's rules, written down

**Done when** the EU's live GeoJSON page (TRACES, updated 17 Aug 2026) and the v1.5 PDF of 5 May 2025
have been read in full, and `src/lib/eu-file-rules.ts` lists every rule with an error code, the page
and section it comes from, and the fixed sentence that explains it in plain words. Every place the two
documents disagree is recorded in this task's row, with the live page's version used (risk r08). The
EU's own example files (a single point, a point and an outline, one farmer's plots, many farmers'
plots) are saved under `scripts/fixtures/` with their source address. Polygon One's rule list from
`docs/1_Idea and Research/deforest-lens-competing-tools.md` is compared, and any rule it checks that the EU pages
do not state is listed as not adopted, with why.

**Blocked by** nothing.

**Landed 2026-11-16.** Where the EU's pages disagree, and what was used:

- **Truncation or rounding.** The live page says the system truncates coordinates to six decimals under *Important notes*, and calls it rounding in error 7, whose own example truncates. The Validation Rules page says truncate. Truncation is used.
- **Six decimals as a minimum.** The FAQ says coordinates have "a minimum of 6 decimal digits"; the GeoJSON page says only that extra decimals are cut, and its own examples use fewer. Not adopted as a rule: JSON drops trailing zeros, so a file cannot show it.
- **The single-point example.** The live page's Feature example breaks its own definition of a Point (Q2). Kept as published; the file check is expected to find that one fault.
- **The v1.5 PDF** was not compared (Q1).

### 2. Firewall rules and the OpenRouter key

**This one is the user's.** It is plan 3's task 8, plus the rules this plan adds.

**Changed 2026-11-16.** Vercel's rate-limiting page (updated 28 Aug 2026) allows a Hobby project one
rate-limit rule, and plan 2's lookup rule already holds it. The owner chose one shared rule over a
paid plan: the costly routes share one count per visitor, and the map tiles (`/api/basemap/*`) stay
unlimited, since they spend no key. Pictures cannot get a tighter limit of its own.

1. In Vercel, open the project, then **Firewall** → **Configure**, and open the rule *Rate limit the
   lookup*. Rename it *Rate limit the costly routes* (*not done: on 2026-11-18 the rule was still
   named Rate limit the lookup, which works the same*). Change its **If** to *Request Path* **is any of**
   `/api/lookup`, `/api/pictures`, `/api/file-check`, `/api/spreadsheet`, `/api/ai`. Keep **Rate
   Limit**, Fixed Window, **60** seconds, key **IP**, then **Too Many Requests (429)**; set the
   request limit to **40**. Save, **Review Changes**, **Publish**. Check: the rule shows as active
   with the five paths. *Why 40:* the whole-file lookup sends up to 30 lookups a minute, so 30
   would leave no room for its file check or a picture in the same minute.
2. Create an OpenRouter account and key, set a monthly spending cap there, and paste the key into
   `.env.local` and Vercel as `OPENROUTER_API_KEY`, marked Sensitive. Check: the key's name shows in
   Vercel's environment variables for Production and Preview.
3. Tell the session the address of a preview. It runs `scripts/rate-limit-check.mjs` there. Check:
   every route answers the app first, then 429 past the limit. Plan 3's task 8 is then marked done
   in its own list.
4. **Added by PR #9's review (SEC9-1, owner 2026-11-18).** `/setup-check` asks the database on
   every visit, so anyone reloading it uses up Neon's free compute. In the same rule, *Rate limit the
   lookup*, add a sixth condition row, *Request Path* **Equals** `/setup-check`, joined to the others
   by **OR** (the dashboard shows one row per path, not one **is any of** box), then **Save Rule**,
   **Review Changes**, **Publish**. Check: the rule shows six rows, and
   `scripts/rate-limit-check.mjs`, which now includes `/setup-check`, passes on a preview. **Done by
   the owner, 2026-11-18**; the check passed on the `plan/finish` preview the same day.

**Blocked by** nothing.

### 3. Neon projects and branches

**This one is the user's.** It is plan 1's task 4, with Deforest Lens's names. The session writes nothing to Neon.

0. Ask the STL whether the graders accept Neon in place of the brief's Supabase, with sign-in,
   row-level security and "delete my data" all built (owner, 2026-11-15). It blocks nothing, but an
   early "no" changes the plan. Check: the answer is in this task's row.
1. Sign up for Neon on the free plan. Check: the console shows the Free plan.
2. Create `eudr-plot-prod` in AWS Europe Central 1 (Frankfurt), on the newest Postgres
   version offered. Check: the project's settings show region `aws-eu-central-1` and that version.
3. Create `eudr-plot-dev` in the same region, on the same version. Check: same as step 2.
4. In `eudr-plot-dev`, rename the default branch `main` (Neon names it `production`), then create
   branches `local` and `preview` from `main`, with no expiry. Check: the Branches page lists `main`,
   `local` and `preview`.
5. In both projects, set each compute's maximum size to 1 CU. Check: each shows 0.25 to 1 CU. *Not
   possible on the Free plan (2026-11-17): it stays 0.25 to 2 CU.*
6. Give the session the two project ids. They are not secrets. Check: the session can quote them back.

**Blocked by** nothing.

### 4. First migration and roles

It is plan 1's task 5. The session reads Neon's docs (index at https://neon.com/docs/llms.txt) first,
sets up Drizzle, and writes the first migration (*changed 2026-11-17, owner: plain SQL files and a
short runner instead of `drizzle-kit`, which failed the install-script check; see
[`code.md`](../../decisions/code.md#the-database-is-reached-with-pg-and-migrated-with-plain-sql)*): the `app` and `auth` schemas; the `setup_check`,
`plots`, `results` and `ai_calls` tables; row-level security switched on and forced on every table;
grants to `app_user` and `auth_service`. It writes the role SQL with no passwords in it, and a check
script that lists every table in both schemas and fails on any without forced row-level security.

**From Neon's docs, read 2026-11-17.** Both roles are made in SQL, never in the console, CLI or API:
Neon gives roles made those ways `neon_superuser` membership, which carries BYPASSRLS and would
silently switch row-level security off (https://neon.com/docs/manage/roles). SQL-made roles need a
password of at least 60 bits of entropy, which 20 random characters exceed. Migrations use the direct
string, never the `-pooler` one.

The owner's steps:

1. Generate two passwords of at least 20 random characters each, in a password manager. Check:
   neither is written in any file inside the repo.
2. Run the role SQL on `eudr-plot-dev` `main`, with the passwords filled in, in Neon's SQL
   Editor. Check: `select rolname, rolbypassrls from pg_roles where rolname in
   ('app_user','auth_service')` shows both, with `rolbypassrls` false.
3. Put the owner's direct connection string for `eudr-plot-dev` `main` in `.env.local`. The
   session applies the migration there.
4. Reset `local` and `preview` from their parent. Check: both list the migration as applied.

**Done when** the migration is applied on all three `eudr-plot-dev` branches, and the
forced-security check passes there and has been seen failing once on a table without it. Production
gets its migration in task 21.

**Blocked by** 3.

### 5. Row rules proven through the pooler

It is plan 1's task 6. Neon's pooler runs PgBouncer in transaction mode: a session-wide `SET` can leak
to another request using the same role, so the helper sets the user's id only inside the transaction,
with `SET LOCAL` or `set_config(..., true)`, as Neon's row-level security guide does
(https://neon.com/docs/connect/connection-pooling, https://neon.com/docs/guides/rls-query-execution).
**Done when** the one helper that opens a user-data transaction and sets the
user's id exists, and a check run as `app_user` over the pooled connection on `local` shows: user A
saves a plot and reads it back (the control); user B cannot read, change or delete it; a query without
the helper sees no rows; the id set in one transaction is empty in the next on the same pool. It has
been seen failing once with a policy removed, on a scratch branch deleted afterwards. If the setting
does not survive the pooler, plan 1's fallback driver is tried, and the owner hears before anything
else changes.

**Blocked by** 4.

### 6. Three environments shown apart

It is plan 1's task 7, minus the Vercel project, which exists. The session adds a `/setup-check` page
showing the `setup_check` label of the branch it reached.

1. **The user's:** put the `local` pooled strings for `app_user` and `auth_service` in `.env.local`.
   Check: `npm run dev` then `/setup-check` shows `local`.
2. **The user's:** in Vercel's Preview environment, add the pooled strings for `preview`, type
   Secret (Vercel's new name for Sensitive). Check: a preview of the plan branch shows `preview`.
3. **The session's**, carried from PR #7's review (PR7-17): with `attachDatabasePool`, give
   `src/lib/db.ts`'s pool a connection timeout, so a request waiting on a waking Neon fails rather
   than hangs.

**Done when** local and a preview each show their own label and no other, and the README's environment
table names each branch and where each value comes from. Production's label is shown in task 21.

**Blocked by** 5.

### 7. Sign-in

It is plan 1's task 8. Its migration links `user_id` in `app.plots`, `app.results` and
`app.ai_calls` to Better Auth's user table with `on delete cascade`: `app_user` holds no delete right
on `app.ai_calls` (migration 0003), so the cascade is how "delete my data" erases the counts.
**Done when** Better Auth, on a `pg` pool (no ORM, owner 2026-11-17) and its tables in the `auth`
schema reached only through `auth_service`, lets a person sign up, sign in and sign out with email and
password, with its rate limits stored in the database and its telemetry checked and switched off if on
by default. The sign-up page says there is no password reset. A check on `local` signs up, in and out;
shows `app_user` refused on the sessions table while `auth_service` reads it (the control); and shows
a signed-in person's id reaching task 5's helper. The secret checks in `scripts/` cover the new keys.
The same works by hand on a preview. Carried from PR #7's review (PR7-9): `asUser` trusts any id it is
given, so the id reaches it only from Better Auth's server-checked session, read inside the database
layer, never from a request's body or the browser.

**Blocked by** 5, 6.

### 8. Saved plots

**Done when** a signed-in person can press "Save this plot" under a result, name the plot, and see it
in "My plots" with the date of each saved result. Nothing saves without the press. Opening a saved
result shows it as saved, with its date and the commit Deforest Lens ran on. "Look up again" adds a new dated
result beside the old ones. Deleting a plot deletes its results. Values a source did not have are saved
and shown as Not available. A check on `local` saves, lists, re-runs and deletes as user A, and shows
user B seeing none of it.

**Blocked by** 7.

### 9. Delete my data, and the privacy page

**Done when** "Delete my account and data" on the account page, after the person confirms, erases the
account, its sessions, every saved plot and result, and its AI-call counts. A check on `local` creates
a throwaway account with two plots, deletes it, and shows every one of its rows gone in every table,
while a second account's rows remain (the control). A privacy page, linked from the footer and the
sign-up form, says what is stored, where, that an account not signed into for 12 months is erased
without warning (task 10), who else sees it (Neon, Vercel, and the outside services on `/method`), and
how to delete it. It also says what Neon's and Vercel's current terms offer free plans on GDPR, such as
a data processing agreement, read at the source for this task, including any gap (owner,
2026-11-15). The pages read and their dates are in this task's row.

**Blocked by** 8.

### 10. Nightly backup and a tested restore

It is plan 1's task 10.

1. **The user's:** create a private Cloudflare R2 bucket and an API token limited to it; set a rule
   deleting files older than 30 days; create a GitHub environment named `backup` whose deployment
   branches are `main` only, with no required reviewer, and add the token, the R2 endpoint and the
   production owner's direct string as that environment's secrets, not the repository's (PR #10
   review, DEP10-3). Check: the environment's secrets list shows the names, its branch rule shows
   `main`, the repository's own secrets list holds none of them, and the bucket is private.
2. **The session's:** a GitHub Actions workflow runs nightly and on demand, dumps production with a
   `pg_dump` matching its Postgres version, and uploads a dated file to R2. After the dump, it erases
   every account not signed into for 12 months, with its plots, results and AI-call counts (owner,
   2026-11-15), using one fixed SQL file kept in the repo, and logs only how many accounts it erased.
   A check on `local` shows an account last signed into 13 months ago erased beside one from 11 months
   ago kept (the control). It runs in GitHub Actions, not as a Vercel route, because scheduled calls to
   the app must never touch the database.
3. **The user's:** run it once on demand, after task 21 has migrated production. Check: the run passes
   and the file is in R2.
4. **The user's:** restore the file into a throwaway Neon project with the session's commands, and run
   its row-count comparison. Check: every table's count matches. Then delete the throwaway project.

**Done when** one scheduled run and one tested restore have succeeded, the throwaway project is
deleted, the restore never touched `eudr-plot-dev`, and the 12-month erasure check passes.

**Blocked by** 6. Steps 3 and 4 wait for task 21.

### 11. The file check

**Done when** a route takes a pasted or uploaded GeoJSON file of up to 4 MB, the lookup's own
`MAX_BODY_BYTES` rather than a second limit, checks every plot against every rule from task 1, and
returns every error by plot, never stopping at the first. A third card on the entry page shows them,
each with its fixed sentence from `src/lib/wording.ts`. A file over 4 MB, or one that is not JSON, is
refused in a plain sentence that says why; the size refusal names the EU's own 25 MB limit too. The
lookup door's limit of 20,000 corners per file is not reused here: the row records how long the check
takes on a 4 MB file, and the limit that keeps it under 10 seconds. A file with no errors is described
as having broken no rule on the named page, never as valid or accepted. `scripts/file-check.test.mjs`
runs every EU example file, which find no errors, beside a broken copy of each that finds exactly the
errors planted in it, and checks that no result holds "valid", "compliant", "accepted", "pass" or
"fail". The parsing is shared with `src/lib/geometry.ts`, not written twice.

**Blocked by** 1.

### 12. The corrected file

**Done when** the file check's card offers a corrected download for the errors code can fix without
guessing, lists each change before it is made, and makes only the changes the person ticks. Errors it
cannot fix, such as a point plot over 4 ha, are listed as needing the person. The correction runs in
the browser on the person's own file. `scripts/file-correct.test.mjs` shows each fixable error fixed
beside an unticked one left alone, and that the corrected file then passes task 11's check.

**Blocked by** 11.

### 13. The spreadsheet reader

**Done when** the file check's card also takes a CSV, the server reads it within the same 4 MB limit,
and shows each column's heading beside code's description of its values (whether they look like
latitudes, longitudes, areas in hectares or text). The person picks which column is which, and code
builds a plot file of points, with areas where given, that goes straight into task 11's check. Values
out of range, such as a latitude of 120, are listed by row, never silently dropped. It works without
the AI, so task 17 only adds a suggestion. The CSV parser is a few lines of the project's own, handling
quoted fields, commas and semicolons, with no new package. `scripts/spreadsheet.test.mjs` reads a clean
CSV and a messy one (German headings, semicolons, swapped latitude and longitude columns, a blank row)
and shows each built file beside one refused.

**Blocked by** 11.

### 14. The evidence sheet

**Done when** a "Print evidence sheet" button under a plot result, and under a saved result once task
8 has landed, opens a print layout: the outline and its area, every map line with its name, version,
year, link and label, the pictures if loaded, Not available where a source had no answer, the lookup's
date and time, and a link to `/method`. It fetches nothing new. A browser check in a sealed headless
Chrome prints one sheet to PDF on a local production build, and finds every source name and no verdict
word in it. It fits on A4 portrait and US letter.

**Blocked by** nothing.

### 15. Every plot in a file, looked up in one go

**Done when** a file with several plots, whether uploaded, pasted or built from a CSV, offers "Look up
every plot" for up to 100 plots (owner, 2026-11-15); a larger file says so and leaves its plots to be
looked up one by one. The browser sends one plot at a time to the existing `/api/lookup`, no faster
than its limit of 30 a minute allows, and a table fills in each plot's map lines as they answer, with a
count and a Stop button. On a 429 or a timeout it waits and tries that plot once more, then marks it
"Not looked up" with a button to try again. Any row opens the plot's full result. "Print all evidence
sheets" prints one page per looked-up plot. No server route is added. `scripts/plot-queue.test.mjs`
runs the queue against a stand-in lookup that answers, refuses with 429 once, and times out, and shows
the pacing never exceeds the limit. A browser check looks up the EU's many-farmers example file on a
local production build and sees every row fill.

**Blocked by** 11, 14.

### 16. The AI module, and AI explains the errors (s11)

**Done when** one server module, starting with `import 'server-only'`, is the only code that reads the
OpenRouter key, and one route, `/api/ai`, takes one of the three jobs in the plan for a signed-in
person only, within 20 calls a day per person across the three jobs (owner, 2026-11-15), counted in
the database. For each job it sends only what
the plan's table allows. It refuses any answer holding a digit, a number word or a verdict word, and
then shows nothing from the AI. Every AI text carries the label "AI-generated". The first job is s11:
"Explain in plain words" beside a file's error list. Signed out, the button says it needs an account.
When the AI fails or is slow, the rest of the card is unchanged. `scripts/ai.test.mjs` runs on recorded
answers, checks that no request body holds a coordinate, shows a refused answer beside an accepted one
for each refusal rule, a signed-out request refused beside a signed-in one, and the request past the
daily limit refused. One live request is recorded with its cost. The method page names OpenRouter, the
model and what each job sends.

**Blocked by** 2, 7, 11.

### 17. AI finds the location columns (s12)

**Done when** a "Find the location columns" button on task 13's column list sends the column headings
and code's description of each column, never a cell value, and pre-fills the person's choices with the
AI's suggestion, labelled AI-generated. Nothing is built until the person confirms. A suggestion naming
a column that does not exist, or one whose values code finds out of range for that role, is discarded
and the choice left blank. `scripts/ai.test.mjs` gains the messy CSV from task 13 with a recorded
answer, a check that the request body holds no cell value, and a refused suggestion beside an accepted
one.

**Blocked by** 13, 16.

### 18. AI sums up a plot (s13)

**Done when** a "Sum up in words" button under a plot result sends each map's name and code's category
for its answer, and whether code found the maps disagreeing, and nothing else: no coordinate, area,
percentage, year or country. The summary shows under the map lines, labelled AI-generated, and on the
evidence sheet if it was asked for. The categories and the disagreement test are code's, in
`src/lib/wording.ts`, and checked offline. `scripts/ai.test.mjs` gains a plot where the maps agree and
one where they disagree, a check that the request body holds only the allowed fields, and a recorded
summary containing a verdict word that is refused beside one that is shown.

**Blocked by** 14, 16.

### 19. Everything on a preview

**Done when** plan 3's task 11 has passed, and on a Vercel preview a sealed headless Chrome: signs up a
test account; draws and looks up a plot, saves it, looks it up again and sees two dated results; checks
a broken EU example file and sees its errors; downloads a corrected file; reads a CSV with the AI's
column suggestion; looks up every plot in the many-farmers example file; asks for the plain-words
explanation and a plot's summary, each with its label; prints an evidence sheet for a saved result;
then deletes the account and sees its plots gone. Signed out, the AI buttons say they need an account.
The safety headers and nonce still pass, every route with a limit answers 429 past it, `/api/health`
still touches no database, and no script error shows. Atlas milestone k10 is marked reached.

**Blocked by** 9, 10, 12, 15, 17, 18, 26 and plan 3's task 11.

### 20. A review of the interface

The brief grades the interface and how it works to use. **Done when** the `web-design-guidelines`
review has run over every page, and the contrast check has returned from `scripts/pending/` and passes
in light and dark mode. Every page has been used by keyboard alone and at 400, 900 and 1440 wide in a
sealed headless Chrome, with no sideways scroll. The findings fixed and the ones left by choice are in
this task's row.

**Blocked by** 19.

**Findings of the review, 2026-11-18** (W20, `web-design-guidelines`, each checked against its code line):

| Id | What's wrong | What was done |
| --- | --- | --- |
| W20-1 | A busy button turns disabled, which the review said drops keyboard focus. | Checked, wrong for "Look up": focus stays on it throughout. The other busy buttons were not tried. |
| W20-2 | A button or form that disappears once its job is done takes keyboard focus with it. | Fixed for the AI's answer and the "Saved as" line, each with a check. Left: the file fold that shuts on its own button. |
| W20-3 | No way to skip the rail's tab stops on every page. | Fixed: a skip link, first on every page, with a check. |
| W20-4 | The column dropdowns have a see-through background, which can be unreadable in Windows dark mode. | Left: not seen, and the field colours are plan 6's. |
| W20-5 | The lookup page's file picker had no name for a screen reader. | Fixed. |
| W20-6 | The corrections list lost its list meaning to a region role. | Fixed: the region is a wrapper. |
| W20-7 | The country result jumped from h1 to h3; fold titles hold headings. | The country name is an h2. The fold headings are left, as plan 6's review P6V-12 left them. |
| W20-8 | Two results announce themselves by a live region, which may read the whole report. | Left, optional: it works, and changing it waits for a screen-reader test. |
| W20-9 | In the every-plot table, each row's button says only "Open" or "Try again". | Left, optional: the row's first cell names the plot. |
| W20-10 | A long plot name with no spaces can push past a phone's edge. | Fixed: plot names wrap, as the method page's links do. |
| W20-11 | The email field is spellchecked. | Fixed. The error's tie to a field is left. |
| W20-12 | Source links open a new tab without saying so. | Left, optional: plan 6's copy. |
| W20-13 | The satellite pictures have no size, so the page shifts as they load. | Left: their sizes vary (512 and 509 px seen). |
| W20-14 | Example placeholders read like real values. | Left: words are the owner's. |
| W20-15 | Scrolling past the end of the result sheet or drawer moves the page behind. | Fixed. |
| W20-16, W20-17 | Straight quotes; no theme colour for the phone's toolbar. | Left for plan 6. |

### 21. Launch settings

**This one is the user's.** The session writes each command and its check.

1. Run the role SQL on `eudr-plot-prod` `production`, then apply every migration there with the
   command the session gives: production's owner string goes into `.env.local` for that run only and
   is deleted straight after (owner, 2026-11-17, PR7-12). Before this, the session gives
   `scripts/migrate.mjs` a lock against two runs at once and a lock timeout (PR7-10). Check: the
   forced-security check passes against production.
2. In Vercel's Production environment, add the production pooled strings and Better Auth's secret,
   type Secret, each a different value from Preview's. Check: after the merge in task 23, `/setup-check` on the live site shows
   `production`.
3. Walk through Neon's production checklist with the session, item by item, and note which items the
   free plan leaves undone. Check: the list is in this task's row.
4. In `eudr-plot-prod` `production`, create the private `uploads` bucket and a storage credential, as
   task 26 did on dev, and add the four values to Vercel's Production scope, type Secret, and as
   the `backup` environment's `UPLOADS_*` secrets for the nightly erasure. Check: saving a result on
   the live site keeps its file.
4a. The nightly erasure's own database login (PR #10 review, SA10-3, owner 2026-11-18: here, not
   before): the session writes a migration for a role that can only delete accounts, with its row
   rule on `auth."user"`, proves the cascade on a dev branch, and the owner applies it and swaps
   `BACKUP_DATABASE_URL`'s use in the erasure step for that role's string. Until then the step holds
   the owner role, with the locked runtime packages installed without their scripts. Check: the
   erasure check passes as the new role, and the role cannot read a plot.
5. In Copernicus, a second OAuth client for Preview, its secret in Vercel's Preview scope only. Check:
   a preview's pictures still load, and the live site's still do.
6. Optional: GitHub branch protection on `main`, requiring the checks to pass. Check: a pull request
   shows the checks as required.
7. Optional: the email to OpenFreeMap about relaying its map (plan 3, Q8).
8. Last: production's owner string is gone from `.env.local`, proven by plan 7's task 8, the
   launch-key check (added 2026-11-18 at that plan's request). Check: that check passes.

**Blocked by** 19.

### 22. README, method and privacy pages, and docs

**Done when** the README opens with one paragraph on the goal, the problem it solves and how Deforest Lens works,
as the brief asks, and covers every feature in this plan. A section on how it was built names the
course's techniques with this project's own examples, and names Deforest Lens as the brief's Case 2, AI
automation (owner, 2026-11-15): `CLAUDE.md`, the skills, subagents and slash
commands used and where, the MCP tools used, and the reviewed pull requests. It says Neon replaces
Supabase by the owner's choice, and how the database, sign-in, row-level security and "delete my data"
work. The method page names every outside service, OpenRouter and Neon included; the privacy page
matches what task 9 built. `docs/architecture.md` shows the database and sign-in. The
`sp-update-the-docs` sweep has run over every tracked markdown file, and `npm test` passes, the links
check included.

**Blocked by** 19.

### 23. Security scan and the reviewed pull request

**Done when** `tc-security-scan` and the diff review have run over the whole plan branch, every
Critical and High finding that code can fix is fixed, and a second scan in a fresh session finds none
left. The findings left by choice are listed in this task's row. `npm audit`'s moderate findings,
never looked into so far, are listed with a verdict each. A pull request from `plan/finish` into
`main` has been reviewed with `sp-review-and-land-a-pr` and merged by the owner. The live site passes
task 19's checks again on the merge commit, with a throwaway account deleted afterwards. Production's
compute is restarted once on purpose, and the live site answers again without a visitor-facing error
(Neon's checklist, owner 2026-11-18, task 21 step 3). Atlas
milestone k11 is marked reached.

**Blocked by** 20, 21, 22.

### 24. Known plots run on the live site

**Done when** a set of about ten made-up plots with known answers, kept in `scripts/fixtures/`, has
been looked up on the live site and the results recorded in `docs/evaluation.md` with the commit they
ran on: plots in standing forest, plots cleared in a known year since 2021, farmland that was never
forest, sea, a plot outside GFC2020's coverage, and one across a tile edge. Each plot's expected answer
comes from the providers' own viewers (the Hansen interactive map, the GFC2020 viewer), opened by hand,
and the record says where Deforest Lens and the viewer differ. The EU example files' file-check results, each AI
job's answer for the same inputs run three times, and the row-security and delete-my-data checks'
results are in the same record. This is the presentation's evaluation section. Once its scripted checks are done, the owner switches Vercel's Bot Protection from Log to Challenge (owner, 2026-11-19, task 23).

**Blocked by** 23.

### 25. Presentation outline, showcase upload and presentation

**This one is partly the user's.** Claude writes the outline and slides (owner, 2026-11-15); the owner
checks the brief, uploads and presents.

1. The owner re-reads the brief's own page on intra.turingcollege.com for changes since the handbook
   was made, and tells the session of any. Check: each change has a task, or a reason it needs none.
2. Claude writes `docs/presentation.md`: the six points the brief asks for (problem, solution, data,
   evaluation, challenges, what's next) in Situation, Complication, Resolution order, with a SMART goal
   for Deforest Lens, ten minutes long, every number taken from `docs/evaluation.md` or `docs/status.md` with its
   source named. It names Deforest Lens as Case 2 and says why Neon stands in for Supabase. Check: the owner has
   read it and approved it.
3. Claude makes slides from the approved outline, in a format the owner picks when this task starts,
   with no number on a slide that the outline does not source. Check: the owner has run through them
   once, in ten minutes.
4. The owner revokes the preview bypass secret, once no more preview checks are planned. Check: it no
   longer shows in Vercel.
5. The owner uploads Deforest Lens to showcase.turingcollege.com, with the live address and the README. Check:
   the project's page opens in a private window.
6. The owner presents: ten minutes, then five for questions. Check: done before 24 November.

**Blocked by** 24.

### 26. Each saved result keeps its original file

Added 2026-11-17 (owner). Saving a result also keeps the plot file it came from, so the evidence shows
exactly what was checked. It reverses the plan's "No file storage". The owner chose the console over
Neon's `neon.ts` and `neon deploy`, because Neon's docs do not say whether `deploy` deletes what the
file does not list, and Amazon's S3 client over the one-person `files-sdk` that Neon's guide suggests.

1. **The user's:** in `eudr-plot-dev` `main`, create a private bucket named `uploads` and a storage
   credential with read and write scopes, then reset `local` and `preview` from `main` so they inherit
   the bucket. Put the four values (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`,
   `AWS_REGION`) in `.env.local`, and the same for Preview in Vercel, type Secret. Check: the
   console lists the bucket as private, and each value's name shows in Vercel.
2. **The session's:** one server-only storage module, the only code that reads those keys, using
   `@aws-sdk/client-s3` with path-style addressing. Each file's key starts with its owner's user id
   and is recorded on its result row, so row-level security decides who may ask for it. Files are
   read back through the server or through a presigned link of a few minutes, never seven days, since
   a link cannot be withdrawn. The 4 MB cap stays.
3. **The session's:** task 9's "delete my data", task 8's plot deletion and task 10's 12-month erasure
   also delete the person's files, explicitly: Neon does not enforce lifecycle rules.

**Done when** a check on `local` saves a result with its file as user A, reads the file back
unchanged, shows user B refused it while A is served (the control), and shows A's files gone after A's
account is deleted while B's remain. The privacy page says files are kept and for how long.

**Known gaps, from Neon's docs (2026-11-17).** A storage credential opens every bucket on its branch and
the branch's children, not one bucket. A database restore does not roll back the bucket, and the
nightly `pg_dump` does not include the files. Whether a deleted file stays readable from branch history
is not documented. Production's bucket and credential are created in task 21.

**Blocked by** 8.

### 27. Next.js security upgrade

Added 2026-11-17 (owner), as a task of its own so it does not mix with the database work. Next.js
16.4.3 has a moderate advisory, GHSA-mfr8-8qww-v76h (information shown across root params when a
`use cache` function is called through `unstable_cache()`), fixed in 16.4.6; since task 4 its build
stops once with an upgrade reminder and passes on a retry.

**Done when** `next` and `eslint-config-next` are pinned to the fixed version, which must be older
than the machine's npm seven-day `min-release-age`; the upgrade guide in `node_modules/next/dist/docs/`
has been read for breaking changes; `npm audit --omit=dev` no longer lists the advisory; and tests,
lint, type check, build and the browser checks named in `docs/status.md`'s latest run pass on a
production build.

**Blocked by** nothing.

### 28. The third run's four open findings

*Added 2026-11-18 by the owner's answer to the fourth unattended run: "fix all four", as recommended
in the third run's wrap-up.*

**Done when** SEC3-3 (a cap of 300 plots per account, refused in a plain sentence), DR3-2 (a
partly covered category for each map in "Sum up in words"), DR3-3 (the result card reset on each new
lookup, not on a save) and DR3-6 (a file kept only for a pasted, uploaded or drawn plot, Not available
otherwise) are fixed, each with a check that fails without its fix.

**Blocked by** nothing. Landed before task 19, so the preview check covers it (Q21).

### 29. The file check's sentences without number words (Q22)

*Added 2026-11-18 by the owner's answer to Q22: reword the sentences, then, when the AI still wrote
"two corners" itself, the plain swaps in its instructions.*

**Done when** no fixed sentence in `src/lib/eu-file-rules.ts` holds a number word, a check refuses
one that does, and "Explain in plain words" is measured refused far less often than one press in four.

**Blocked by** nothing.

