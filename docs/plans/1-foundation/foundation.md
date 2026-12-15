# Plan 1: the foundation

*Written 2026-11-05. Tasks: [`foundation-tasks.md`](foundation-tasks.md). Nothing here is repeated there.*

*Superseded on 2026-11-15 by [plan 4](../4-finish/finish.md#the-database-from-plan-1), which builds
this design for Deforest Lens (the owner's choice). Left as written, as a record.*

*On hold since 2026-11-05. The app's design, its unique selling point and the advantage it gives its
users are brainstormed first. This plan is then approved or revised.*

**Purpose.** Before the footprint hotspot finder can show anyone a result, it needs somewhere safe to
keep their scans. Each person must see only their own data, and work in progress must never touch
real users. If the database disappears, it has to come back. This plan builds that ground: three
separate environments, a database that enforces who sees what, sign-in, file storage and nightly
backups. It also adds the checks that prove each one works.

**Summary.**

- Production lives in a Neon project of its own. Development and previews live in a second project
  that has never held a real user, so a preview cannot reach production even by mistake.
- The database itself decides who sees which row. The app connects with roles that cannot override
  that, and the signed-in user's id travels with every query.
- Sign-in is Better Auth, storing its data in the app's own database, behind a role of its own.
- Setup is done when a local run, a preview and production each show a different test row, and the
  README says where each one's settings come from.

The idea itself was in `docs/1_Idea and Research/Capstone Idea and Research.md`, moved to the owner's private notes on 2026-12-15 ([summary](../../research.md)).
This plan assumes it, with one change: the owner's brief of 2026-11-05 replaced Supabase with Neon.

## The shape

Everything in this plan exists so that later features can be built without revisiting where data
lives or who can see it. The pieces fit one rule: the database protects the data, and the app only
proves who is asking.

### Three environments, two Neon projects

The owner's brief requires that a preview can never reach production data. Neon's Vercel
integrations always create preview branches from the project's default branch, which is production.
A branch is a copy-on-write clone, so those previews would carry real users and their uploaded
files. Roles and passwords copy into child branches too. So production gets a project of its own.

| Environment | Neon project | Branch | Holds |
|---|---|---|---|
| Production | `<name>-prod` | `main` | Real users, Agribalyse reference data |
| Preview (all Vercel previews) | `<name>-dev` | `preview`, a child of `main` | Seed data only |
| Local development | `<name>-dev` | `local`, a child of `main` | Seed data only |
| Seed | `<name>-dev` | `main` | Agribalyse reference data and made-up test users |

- Both projects sit in `aws-eu-central-1` (Frankfurt), nearest the users in Germany. `vercel.json`
  sets the function region to `fra1`, the Vercel region in the same city. If one ever moves, both
  move.
- No Neon–Vercel integration. The owner pastes each environment's values into Vercel by hand: the
  Production scope gets `<name>-prod`, and the Preview scope gets the `preview` branch.
- `local` and `preview` are refreshed with Neon's "reset from parent", so they return to the seed
  state whenever needed.
- Two projects also double the free compute: 100 CU-hours a month each.

### Who can touch what in the database

Neon's default owner role bypasses row-level security. Roles created in plain SQL do not. So the app
never connects as the owner.

| Role | Used by | Can do |
|---|---|---|
| owner (`neondb_owner`) | migrations and the Agribalyse import, over the direct connection | Everything; never used by the running app |
| `app_user` | the running app, over the pooled connection | Its own rows in user tables, and read-only access to reference tables |
| `auth_service` | Better Auth only, over the pooled connection | The sign-in tables, nothing else |

- Every table has row-level security switched on and forced. User tables carry an owner id. Their
  policies compare it with a per-transaction setting, `app.user_id`.
- The app sets that value at the start of every transaction, scoped to the transaction. This is the
  only way a query reaches a user table. The pooler drops `SET` between requests; a
  transaction-scoped setting is meant to survive inside one transaction. That is the first thing
  task 6 proves.
- Better Auth reads sessions before it knows who is asking. Its tables therefore sit in their own
  schema, `auth`, reachable only by `auth_service`. A bug in app code running as `app_user` cannot
  read password hashes or sessions.
- The roles are created by the owner with SQL, never with passwords in the repo. Migrations only
  grant rights to them by name.

### Code shape

- **Drizzle** for the schema and queries. `drizzle-kit` writes each migration as a plain SQL file the
  owner can read before applying it.
- **The driver** is Neon's serverless driver over WebSockets (`drizzle-orm/neon-serverless`), because
  setting the user id needs a real transaction. If task 6 shows it doesn't hold through the pooler,
  the fallback is `node-postgres` on the same pooled string.
- **One helper** opens every user-data transaction and sets the user id first. A query that skips it
  sees no user rows at all, because the policies find no id.
- **Caching:** Next.js caches nothing unless a function is marked `use cache`. Only reference data
  is ever marked. A cached function that read user tables would serve one user's rows to the next.
- **Input checks:** every input is checked on the server before use. `zod` is proposed for this,
  argued in its own decision entry, because Next.js's own guides use it and Better Auth already
  depends on it.

### Files, backups and the compute budget

- **Files** (ingredient photos, in a later plan) go to S3-protocol storage. Neon Object Storage is
  tried first on the `local` branch: a private bucket, presigned upload and download, then delete.
  Its buckets are branch-scoped, which suits the two-project split. If it falls short, the owner
  chooses between Cloudflare R2 and Vercel Blob.
- **Backups:** a GitHub Actions job runs `pg_dump` on production nightly over the direct connection,
  and uploads the file to a Cloudflare R2 bucket the owner controls. The restore is tested once, into
  a throwaway third Neon project that is deleted afterwards. Restoring into `<name>-dev` would copy
  real users into development.
- **Compute:** a branch's compute sleeps after 5 idle minutes, and anything that connects wakes it.
  At the smallest size, 0.25 CU, 100 CU-hours keep one branch awake about 400 hours a month. The
  health route that an uptime check calls never touches the database. The nightly dump wakes
  production for a minute or two.

### How the brief's rules are met

| Rule in the brief | Where it is met |
|---|---|
| Region nearest the users, Vercel beside it | Frankfurt for both, set in `vercel.json` (task 2) |
| Pooled string for the app, direct for migrations | Separate variables, separate roles (tasks 5 and 6) |
| Previews and local on their own seeded branches | The `<name>-dev` project (tasks 4 and 7) |
| Migrations as files; only the owner applies to production | `drizzle-kit` SQL files; production steps are the owner's tasks |
| Row-level security on every table | Forced on every table, tested by two users (task 6) |
| Portable: no Neon Auth, Data API or Neon Functions | Plain Postgres, Drizzle, Better Auth in the app's own tables |
| S3-protocol files, Neon Object Storage tried first | Task 9 |
| Nightly `pg_dump` to storage the owner controls, restore tested | Task 10 |
| Uptime checks don't wake the database | Health route with no database call (task 2) |
| Secrets only in `.env.local` and Vercel | `.env*` is git-ignored; database code is server-only |
| Nothing happens on the owner's behalf | Every account, branch, role and key is an owner's task with a check |

## The order

Each task needs what the one before it made, so the order follows the dependencies. The repo and its
checks come first, because every later task ends in a check that has to run somewhere. The Neon
projects come before any schema, and the row-level-security proof comes before sign-in, so sign-in
is built on rules already shown to hold. Storage and backups come last, because they depend on
nothing that comes after them.

1. The repo, its rules and its checks, then CI.
2. The two Neon projects and their branches, created by the owner.
3. The first migration, the roles, and proof that the rules hold through the pooler.
4. The three environments wired up and shown apart by their test rows.
5. Sign-in.
6. The storage trial, then backups with a tested restore.

Version one's features follow in later plans, in the order the research doc proposes: the
Agribalyse import, the barcode flow, matching, the results and method page, the AI explanation and
photo reading, the delete-my-data route and security pass, then evaluation and the showcase.

## Deliberately not in this plan

These were left out on purpose, and each says why.

- **Agribalyse import, barcode lookup, matching, results and AI.** These are version one's features,
  each a plan of its own. The foundation has to hold first.
- **The per-user daily AI limit** (approved 2026-11-05). It belongs with the first AI call, in a
  later plan.
- **No numbers in the AI's explanation** (approved 2026-11-05). The research doc planned to reject an
  explanation that holds a number not in the results. The architecture review found that such a
  check misses numbers written as words, German decimal commas and rounded figures. So the
  explanation names ingredients and stages in words only, and any digit or number word rejects it.
  Every number stays in the results table beside it. It is built with the explanation step, in a
  later plan.
- **Per-pull-request preview branches.** One shared preview branch was chosen on 2026-11-05. It
  needs no integration and no clean-up, and keeps the project well under 10 branches.
- **Neon's production checklist.** It is walked through with the owner before launch, not at setup.
  Its first item, "use a paid plan", would end the free-plan design.
- **Playwright, the AI evaluation script and shadcn/ui.** All three were approved, and each arrives
  with the first feature that needs it.

## Open questions

These were found while writing the plan and are left unsettled on purpose.

- **Email for sign-in.** Email and password works without sending mail. Verifying an address or
  resetting a password needs an email sender, which is another account. Is that for version one?
- **GDPR paperwork.** The users are in Germany, and the app stores their email and their scans.
  Neon's plans page lists GDPR under its Scale plan. Whether Neon and Vercel sign a data processing
  agreement on free plans is not verified.
- **Vercel Hobby is for non-commercial use.** That fits a capstone. A commercial launch would need
  Vercel Pro.
- **The course repository.** Does the capstone need a repository in the course's GitHub
  organisation, as Odyss had? That is a question for the course's teaching lead (STL) or mentor.
- **Things only a test can settle:**
  - whether a transaction-scoped setting survives Neon's pooler (task 6);
  - whether Neon Object Storage covers what the photos need (task 9);
  - whether the inactivity deletion rule for free projects, which Neon states under its Azure notice,
    applies to AWS projects.
