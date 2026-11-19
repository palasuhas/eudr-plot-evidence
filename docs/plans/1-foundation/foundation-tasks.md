# Plan 1: the foundation, tasks

*Written 2026-11-05. Plan: [`foundation.md`](foundation.md). The argument for every choice below is there.*

**Purpose.** These are the steps that turn the foundation plan into a working base, each with a
check that proves it.

**Summary.** Task 1, the rest of task 2 and task 3 are done, through plan 2's tasks 1, 3 and 6 on 2026-11-13. The brainstorm chose Deforest Lens, EUDR plot evidence, on 2026-11-12; the
plan was put on hold on 2026-11-13, and on 2026-11-15 it was superseded by plan 4, whose tasks 3 to 7
and 10 did this plan's tasks 4 to 8 and 10; task 9, the storage trial, was not needed. Tasks 1 and 4 are the
owner's alone, and tasks 5, 7, 9 and 10 have owner steps: accounts, keys and every production change.
The session writes those steps and a check for each.

**Branches.** `plan/foundation` off `main`. Each task is `task/foundation/<n>-<slug>` off the plan
branch, and is merged back when its *done when* line is true. At the start of each task, `main` is
merged into the plan branch. The repo's first commit on `main` holds the Next.js scaffold, the kit
and this plan, as the starting point. Everything after it goes through these branches.

*Added 2026-11-13: [plan 2](../2-scaffold/scaffold-tasks.md)'s tasks 1, 3 and 6 cover this plan's task
1, the unstarted parts of task 2, task 3, and the Vercel project in task 7. Whichever plan runs first
does the work once.*

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | GitHub repository | done, by the owner, as plan 2's task 1 | the move to the course organisation |
| 2 | Repo rules and checks | done: kit parts early, the rest as plan 2's task 3 | contrast and motion checks parked |
| 3 | Checks on every pull request | done, as plan 2's task 6 | the check is not required before a merge |
| 4 | Neon projects and branches | not started | — |
| 5 | First migration and roles | blocked by 2, 4 | — |
| 6 | Row rules proven through the pooler | blocked by 5 | — |
| 7 | Three environments, three test rows | blocked by 1, 6 | — |
| 8 | Sign-in | blocked by 6, 7 | — |
| 9 | Object Storage trial | blocked by 4 | — |
| 10 | Nightly backup and a tested restore | blocked by 1, 7 | — |

## Progress notes

*Each task's full record, moved here from the table on 2026-11-19 word for word, so the table stays a glance (owner, 2026-11-19).*

### Task 1: GitHub repository

- **Status:** done, by the owner, as plan 2's task 1
- **Landed:** 2026-11-13: [`palasuhas/eudr-plot-evidence`](https://github.com/palasuhas/eudr-plot-evidence), private, on the owner's personal account
- **Not verified:** It moves to the course's GitHub organisation later; that move is not done.

### Task 2: Repo rules and checks

- **Status:** done: kit parts early (2026-11-06), the rest as plan 2's task 3
- **Landed:** 2026-11-13: settings, `vercel.json` in `fra1`, `.env.example`, safety headers, health route and the project's README, on `plan/scaffold`
- **Not verified:** The contrast check left `scripts/pending/` with plan 2's colour tokens; the motion check waits there for the design's motion tokens.

### Task 3: Checks on every pull request

- **Status:** done, as plan 2's task 6
- **Landed:** 2026-11-13: `.github/workflows/checks.yml`, seen passing and failing on a pull request
- **Not verified:** Nothing yet makes the check required before a merge.

### 1. GitHub repository

**This one is the user's.**

1. Create a private repository on GitHub, empty, with no README or licence. Check: its page says
   "Private" and shows the empty-repository quick setup.
2. Give the session its URL. The session adds it as `origin` and shows `git remote -v`. Check: the
   URL printed is the one you created.
3. Approve the first push of `main`. Check: `gh repo view` lists the first commit.

**Done when** the private repository holds the first commit, and `origin` points at it.

**Blocked by** nothing. Ask the course's teaching lead (STL) first whether it belongs in the
course's GitHub organisation.

### 2. Repo rules and checks

- **Rules and docs:** `CLAUDE.md` is written, and the kit's doc templates are filled from the tree.
- **Next.js index:** `docs/reference/nextjs.md` is rebuilt as an index of the docs bundled with
  Next.js 16.4.3.
- **Checks wired:** `npm test` runs every `scripts/*.test.mjs`. `bundler-resolve.mjs` handles `.tsx`
  files. The link check's pointer floor is set. *Corrected 2026-11-06: Node cannot load a `.tsx`
  file at all, so the resolver stays `.ts` only.*
- **Settings:** `vercel.json` sets `"regions": ["fra1"]`, and `.env.example` lists every variable,
  with no values.
- **Health route:** `/api/health` answers without importing any database code. A check fails if it
  ever does.
- **README:** the scaffold's README is replaced by the project's own: the goal, the problem, how it
  works, and the environment table, still empty.

**Done when** `npm test`, the type check, `npm run lint` and `npm run build` all pass on the task
branch, and the health-route check has been seen failing once against a deliberately bad import.

**Blocked by** nothing.

### 3. Checks on every pull request

A GitHub Actions workflow runs `npm ci`, `npm test`, the type check, the linter and the build on
every pull request.

**Done when** the pull request for this task shows the workflow passing. A commit with a
deliberately failing test, pushed and then reverted, showed it failing once.

**Blocked by** 1, 2.

### 4. Neon projects and branches

**This one is the user's.** The session writes nothing to Neon.

1. Sign up for Neon on the free plan. Check: the console shows the Free plan.
2. Create `<name>-prod` in AWS Europe Central 1 (Frankfurt), on the newest Postgres version offered.
   Check: the project's settings show region `aws-eu-central-1` and that version.
3. Create `<name>-dev` in the same region, on the same Postgres version. Check: same as step 2.
4. In `<name>-dev`, create branches `local` and `preview` from `main`, with no expiry. Check: the
   Branches page lists `main`, `local` and `preview`.
5. In both projects, set each compute's maximum size to 1 CU. Check: each compute's settings show
   0.25 to 1 CU.
6. Give the session the two project ids. They are not secrets. Check: the session can quote them
   back.

**Done when** both projects exist in Frankfurt on the same Postgres version, and `<name>-dev` has
its three branches.

**Blocked by** nothing.

### 5. First migration and roles

The session sets up Drizzle and writes the first migration:

- the `app` and `auth` schemas;
- a `setup_check` table holding one label per environment;
- row-level security switched on and forced on every table;
- grants to `app_user` and `auth_service`.

It also writes the role SQL, with no passwords in it. A check script lists every table in both
schemas, and fails on any without forced row-level security.

The owner's steps:

1. Generate two passwords of at least 60 bits each, for example 20 random characters from a password
   manager. Check: neither is written in any file inside the repo.
2. Run the role SQL on `<name>-dev` `main`, with the passwords filled in, in Neon's SQL Editor.
   Check: `select rolname, rolbypassrls from pg_roles where rolname in ('app_user','auth_service')`
   shows both, with `rolbypassrls` false.
3. Put the owner's direct connection string for `<name>-dev` `main` in `.env.local`. The session
   then applies the migration there.
4. Reset `local` and `preview` from their parent. Check: both list the migration as applied.
5. Repeat steps 2 to 4 on `<name>-prod` `main` once task 6 passes. Apply the migration there
   yourself, with the command the session gives you. Check: the session's check script passes
   against production.

**Done when** the migration is applied on all three `<name>-dev` branches. The forced-security check
passes there and has been seen failing once on a table without it.

**Blocked by** 2, 4.

### 6. Row rules proven through the pooler

The session writes the one helper that opens a user-data transaction and sets `app.user_id`. A check
runs as `app_user` over the pooled connection on `local`:

- **User A's own row:** A inserts a row and reads it back (the control).
- **User B:** B cannot read, change or delete A's row.
- **Without the helper:** a query run without it sees no rows.
- **No leak:** the user id set in one transaction is empty in the next one on the same pool.
- **Reference tables:** `app_user` cannot write to a reference table, and the owner can (the
  control).

**Done when** the check passes over the pooled string on `local`. It has been seen failing once with
a policy removed on a scratch branch, which is deleted afterwards. If the setting does not survive
the pooler, the fallback driver in the plan is tried, and the owner hears before anything else
changes.

**Blocked by** 5.

### 7. Three environments, three test rows

**Mostly the user's.** The session adds a `/setup-check` page that shows the `setup_check` label of
the branch it reached. It also fills in the README's environment table.

1. Create the Vercel project from the GitHub repository. Check: its first deployment from `main`
   succeeds.
2. Put the `local` values in `.env.local`: the pooled strings for `app_user` and `auth_service`, and
   the owner's direct string for migrations. Check: `npm run dev` then `/setup-check` shows `local`.
3. In Vercel, Preview environment: add the pooled strings for `preview`. Check: a preview deployment
   of the plan branch shows `preview`.
4. In Vercel, Production environment: add the pooled strings for `<name>-prod` `main`. Check: after
   task 5's production steps, the production URL shows `production`.
5. Insert the production row with the SQL the session gives you. The session inserts the `local` and
   `preview` rows itself. Check: each URL shows its own label and no other.

**Done when** the three URLs show `local`, `preview` and `production` respectively. The README names
each environment's project, branch and the place each value comes from.

**Blocked by** 1, 6. Production gets its migration only after task 6 passes.

### 8. Sign-in

- **Setup:** Better Auth with the Drizzle adapter, its tables in the `auth` schema, reached only
  through `auth_service`. Email and password first.
- **Rate limits:** stored in the database, because a serverless function forgets its memory between
  calls.
- **Telemetry:** it is checked against Better Auth's docs, and switched off if it is on by default.
- **Migration:** generated, then applied to the three `<name>-dev` branches. The owner applies it to
  production.

**Done when** a check signs up, signs in and signs out on `local`, and the same works by hand on the
preview. The check shows `app_user` refused on `auth.session` while `auth_service` reads it (the
control). A signed-in user's id reaches the task 6 helper: that user writes and reads back their own
row.

**Blocked by** 6, 7.

### 9. Object Storage trial

1. **The user's:** create a private bucket on `<name>-dev` `local`, and a read-and-write storage
   credential bound to `local`. Put its four `AWS_*` values in `.env.local`. Check: the bucket shows
   as private in the console.
2. **The session's** check script:
   - uploads a test image through a presigned URL;
   - downloads it through a presigned URL and compares the bytes;
   - shows an unsigned download refused while the signed one works (the control);
   - deletes the image and shows it gone.

**Done when** the check passes and its result is written down. If any step fails, the finding is
written down instead, and the owner chooses between Cloudflare R2 and Vercel Blob.

**Blocked by** 4.

### 10. Nightly backup and a tested restore

1. **The user's:**
   - create a private Cloudflare R2 bucket, and an API token limited to it;
   - set a rule deleting files older than 30 days;
   - add the token, the R2 endpoint and the production owner's direct string as GitHub secrets.

   Check: the secrets list shows the names, and the R2 bucket is private.
2. **The session's:** a GitHub Actions workflow runs nightly and on demand. It installs a `pg_dump`
   matching the production Postgres version, dumps production over the direct connection, and
   uploads a dated file to R2.
3. **The user's:** run it once on demand. Check: the run passes and the file is in R2.
4. **The user's:** create a throwaway Neon project, restore the file into it with the session's
   commands, and run the session's row-count comparison against production. Check: every table's
   count matches. Then delete the throwaway project, and check that the console no longer lists it.

**Done when** one scheduled run and one tested restore have both succeeded, and the throwaway project
is deleted. The restore never touches `<name>-dev`.

**Blocked by** 1, 7.
