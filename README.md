# Deforest Lens

**Purpose.** The EU's deforestation regulation (EUDR) asks anyone selling cocoa, coffee, soy, palm
oil, cattle, rubber or wood in the EU to show where it was grown, and that the land was not forest
cleared after 2020. Small exporters and farmer groups rarely have a mapping specialist to check that.
This app shows what public forest maps and satellite pictures say about a farm plot since the end of
2020, and checks the plot file against the EU's format rules. Every number traces to a public source,
and nothing on screen reads as a verdict.

**Live at https://deforestlens.eu.** The implementation overview is under [*How it meets the course brief*](#how-it-meets-the-course-brief).

**Publication status (2026-11-24).** This repository is private during security and third-party
content cleanup. It is not cleared for republication. See the
[readiness audit](docs/public-release-readiness.md) and [security-reporting policy](SECURITY.md).
There is no repository-level open-source licence for the project's original code; third-party
code and data retain their own terms. The original code is shared as a portfolio to read: all
rights reserved, and reusing it needs the author's permission.

**Repository maintenance.** Scheduled cleanup and backup workflows are enabled in
`palasuhas/eudr-plot-evidence` and disabled in `TuringCollegeSubmissions/supala-AFA.BAI.CAP.1.1`.
Code checks remain enabled in both repositories. The capstone review is complete, so updates to
the original repository no longer need to be copied to the submission repository.
See the [submission maintenance record](docs/submission-maintenance.md) (2026-11-24).

![The Look up a plot page under Draw on map: the three ways in on the left, the drawing tools at the right as two switches, the corner count and hint above a world map, Finish boundary centred below it, with the sidebar on the left](docs/images/lookup-page.png)

*The Look up a plot page (`/lookup`) under Draw on map, in light mode, 2026-11-23, at 1440 × 900, from a production build of `plan/lookup-layout` at `fb723c9` (plan 10, PR #42), in the default Paper and moss palette.*

Map imagery: [OpenFreeMap](https://openfreemap.org/), [OpenMapTiles](https://openmaptiles.org/), © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL).

**Summary.**

- A plot typed or pasted as coordinates (its corners, or a circle around a point), dropped in as a
  file, or drawn on the map is looked up in two maps: JRC's 2020 forest map (the share labelled forest) and the Hansen tree
  cover loss map (hectares lost each year since 2021). Each line names its map.
- Satellite pictures from late 2020 and the last 90 days load only when asked for.
- The searchable Country overview shows, for each country, the EU's own country list and two datasets' yearly loss, as background, with their sources.
- A single coordinate can still be looked up on its own.
- A plot file, or a spreadsheet saved as CSV, is checked against every rule on the EU's own GeoJSON
  page. Each fault is listed by plot with the EU page that states it; faults with one right fix can
  be corrected in a downloaded copy, and every plot in a file can be looked up in one go.
- A plot's result prints as a one-page evidence sheet, with every source and the lookup's date.
- Nothing about a plot is stored unless a signed-in person saves it. Every map read happens on the
  server. With an account (Better Auth, on Neon), a person can save a plot with each dated result and
  the file it came from, look it up again, delete it or the whole account, and ask an AI, through
  OpenRouter, to explain a file's errors, find a spreadsheet's location columns, sum up a plot,
  explain a reply in the plot chat, or point at the coordinates in pasted text the app's own reader
  could not read; every AI text is labelled AI-generated. The privacy page says what is kept.
- How far the results can be trusted, ten known plots against the map makers' own layers, is in
  [`docs/evaluation.md`](docs/evaluation.md).
- Where things stand is in [`docs/status.md`](docs/status.md); the current plan is in
  [`docs/plans/4-finish/`](docs/plans/4-finish/finish.md). Every source is listed
  on the app's own sources page, `/method`.
- Sample plot files and a spreadsheet to try the app by hand are in [`samples/`](samples/README.md),
  each with what it should show.

## How it meets the course brief

The course rubric is omitted from the publication copy. The project capabilities and their implementation references follow.

| What Deforest Lens does | Where to see it |
|---|---|
| Gather the public map evidence an EUDR plot file needs, and check the file against the EU's format rules | The Purpose above; [`docs/presentation.md`](docs/presentation.md) |
| Reads three outside sources on the server: JRC's 2020 forest map, Hansen's tree cover loss map and Copernicus Sentinel-2 pictures. The Copernicus key never reaches the browser | `src/lib/sources/`, each file marked `server-only` |
| Five helpers through OpenRouter: explain a file's errors, find a spreadsheet's location columns, sum up a plot, explain a plot chat reply (only when Explain is pressed), and read the coordinates in pasted text the app's own reader could not read (through Look up after code cannot read the input, sending only the lines with numbers or directions, with confirmation before querying maps). The person picks the model (Gemma 4 or GPT-6 Luna) | `src/lib/ai.ts`, `src/lib/ai-models.ts`, `src/app/api/ai/` |
| A map workspace with a result pane and a printable evidence sheet. A signed-in person saves a plot, and every lookup of it is kept as a dated result | `/`, `/check`, `/plots`; `db/migrations/` |
| A nightly job backs the database up to Cloudflare R2 and then erases accounts unused for 12 months. It runs on GitHub Actions, not the `schedule` skill, because a scheduled call must never go through the app to the database | [`.github/workflows/backup.yml`](.github/workflows/backup.yml) |
| Deployed on Vercel in Frankfurt; security scans before every merge to `main`, keys only in Vercel and `.env.local` | The live address above; [plan 4's task 23](docs/plans/4-finish/finish-tasks.md#task-23-security-scan-and-the-reviewed-pull-request) |

| Project practice | Where to see it |
|---|---|
| On Vercel from `main`; no account needed to look up | https://deforestlens.eu |
| One map workspace, two planned design rounds, reviewed page by page | [plan 5](docs/plans/5-interface/interface.md), [plan 6](docs/plans/6-redesign/redesign.md) |
| README explaining the product and its setup | This file |
| Every change came from a written plan, run by directed Claude Code sessions | [`docs/plans/`](docs/plans/README.md) |
| Next.js 16, Neon Postgres and Better Auth | [*Accounts*](#accounts-the-database-and-deleting-your-data) |
| Vercel; separate production, preview and local databases | [*Three environments*](#three-environments-three-databases) |
| Project instructions, skills, commands and reviewers used during development | [*How it was built*](#how-it-was-built) |
| Every plan merged through a subagent-reviewed PR, findings recorded | [*How it was built*](#how-it-was-built) |
| Keys only in `.env.local` and Vercel; their code is `server-only` | [`.env.example`](.env.example) |
| Row-level security forced on every table; a check proves people can't touch each other's plots | `scripts/row-rules-check.mjs`, [evaluation](docs/evaluation.md#row-security-and-delete-my-data) |
| Next.js, Vercel, database and diff scans; no Critical or High left | [plan 4, task 23](docs/plans/4-finish/finish-tasks.md#task-23-security-scan-and-the-reviewed-pull-request) |
| "AI-generated" and the model's name on every AI text | `src/components/AiText.tsx` |
| One button deletes files, account, plots and results | `/account`, [`/privacy`](src/app/privacy/page.tsx) |
| SCR order and a SMART goal | [`docs/presentation.md`](docs/presentation.md) |
| Ten known plots agree with the map makers' own viewers | [`docs/evaluation.md`](docs/evaluation.md) |

One limit is deliberate: **the AI never finds, counts or judges anything.** Code makes every map
reading and finds every file error; the AI only rewords what code found, holds no digits, and is
labelled "AI-generated" with its model's name. A tool that people may show to an EU authority cannot
let a language model invent a hectare figure. The one helper that handles numbers, coordinate extraction,
only points at coordinates already in the person's text: the app keeps a number only if it finds it
written there, and the person sees what was read before looking it up
([the decision](docs/decisions/code.md#the-ai-may-point-at-coordinates-in-a-persons-own-text)).

### Project choices

- **Neon for storage.** The owner chose Neon in the protected brief of 2026-11-05. Sign-in,
  row-level security and file storage use Neon, Better Auth and Neon's storage.
- **MCP is used sparingly.** One-off work uses the command line; MCP tools are for repeated work
  or work reacting to the screen. The app reads external sources through its own server code.
- **Development reviews stay with the project.** Pull requests live in
  `palasuhas/eudr-plot-evidence`, with review records in the plan task lists.

## What's in the repository

The app's code is in `src/`, the database's in `db/`, and every check in `scripts/`. `docs/` holds
the record of how it was planned, decided and built.

```text
.
├── src/
│   ├── app/              Pages and server routes (Next.js App Router)
│   │   ├── lookup/       Look up a plot: coordinates, a file or a drawing, on the map
│   │   ├── check/        Check a plot file against the EU's rules
│   │   ├── countries/    Country overview
│   │   ├── plots/        A signed-in person's saved plots and results
│   │   ├── account/, sign-in/, sign-up/, settings/, privacy/, method/, about/ …
│   │   ├── design/       The design reference: every value and shared look; not on the public site
│   │   ├── api/          Server routes: lookup, file check, pictures, AI, plots, sign-in, health
│   │   ├── globals.css   The app's design tokens: type, space, motion, light and dark
│   │   └── palettes.css  The four colour palettes
│   ├── components/       The screens' parts: the lookup workspace, map, result, file check, evidence sheet
│   ├── lib/              Code with no screen: reading coordinates and files, the EU file rules, map
│   │   │                 labels, the AI helpers, the database, storage and sign-in
│   │   └── sources/      The three outside sources (JRC forest map, Hansen loss, Sentinel-2), server only
│   └── proxy.ts          The script policy every page is sent with, and which pages answer 404
├── db/
│   ├── migrations/       Hand-written SQL migrations, applied in number order
│   ├── jobs/             The scheduled jobs: erasing unused accounts and expired evidence uploads
│   └── roles.sql         The app's least-privilege database roles
├── scripts/              Checks. `*.test.mjs` run offline with `npm test`; `*-browser.mjs` drive a
│                         sealed headless Chrome over a local build; `*-check.mjs` and `*-live.mjs`
│                         reach a database branch or a live source
├── samples/              Plot files and a spreadsheet to try by hand, each with what it should show
├── public/               The logo and the source pictures
├── docs/
│   ├── status.md         Read first: what is live, what is open, what is not verified
│   ├── plans/            One folder per body of work: the plan, its task list and its reviews
│   ├── decisions/        Why each rule in CLAUDE.md exists
│   ├── evaluation.md     How far the results can be trusted
│   ├── architecture.md   How the pieces connect
│   ├── presentation.md   The capstone presentation
│   ├── reference/        Pinned docs, design references and approved mock-ups
│   ├── images/           The picture at the top of this file
│   ├── 1_Idea and Research/ … 4_Tool Guides/   The idea, the owner's briefs, the course brief
│   └── archive/          Superseded records
├── .github/workflows/    CI checks on every pull request, the nightly backup, upload expiry
├── .claude/              The public Claude Code skills used to build it, credited in .claude/README.md
├── CLAUDE.md, AGENTS.md  The rules every Claude Code (or other agent) session follows
└── .env.example          The names of the keys `.env.local` needs, without values
```

## Running it

You need Node.js 24 or later. Copy `.env.example` to `.env.local` and fill in the values.

| Command | What it does |
|---|---|
| `npm ci` | Installs exactly the versions in the lockfile |
| `npm run dev` | Development server on port 3000 |
| `npm test` | Every check in `scripts/*.test.mjs`, offline |
| `npm run lint` | ESLint |
| `npx next typegen`, then `npx tsc --noEmit` | Type check |
| `npm run build` | Production build |
| `node --conditions=react-server --import ./scripts/bundler-resolve.mjs scripts/gfc2020-live.mjs` | Asks JRC's live server about three known spots; needs the internet |
| `node scripts/build-countries.mjs` | Rebuilds the country data from the EU list, JRC TMF and Hansen; run when a source publishes a new edition |
| `npm run build`, then `node scripts/plot-browser.mjs` | Looks up two plots in a sealed headless Chrome against a local build; needs the internet and spends about 4 Copernicus units |
| `npm run build`, then `node --env-file=.env.local scripts/setup-check.mjs local` | Checks that a local build reaches the `local` database branch and no other |
| `npm run build`, then `node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local scripts/sign-in-check.mjs` | Signs a throwaway account up, out and in on `local`, and checks the sign-in tables are closed to the app's own role; `scripts/sign-in-browser.mjs` does the same through the pages in a sealed headless Chrome |

### Three environments, three databases

Each copy of the app reaches its own Neon branch, so nothing done on a laptop or a preview can touch
real people's data. The page `/setup-check` shows the label stored in the branch it reached.

| Where the app runs | Neon project and branch | Where its database strings come from | `/setup-check` shows |
|---|---|---|---|
| Your machine (`npm run dev` or a local build) | `eudr-plot-dev`, branch `local` | `.env.local`: `APP_DATABASE_URL` (`app_user`, pooled), `AUTH_DATABASE_URL` (`auth_service`, pooled), and, for migrations only, the owner role's direct strings as `DEV_LOCAL_OWNER_URL` (with `DEV_MAIN_` and `DEV_PREVIEW_`), passed to a script as `OWNER_DATABASE_URL` for that one run | `local` |
| A Vercel preview | `eudr-plot-dev`, branch `preview` | Vercel's Preview environment: `APP_DATABASE_URL` (`app_user`, pooled) and `AUTH_DATABASE_URL` (`auth_service`, pooled), type Secret | `preview` |
| The live site | `eudr-plot-prod`, branch `production` | Vercel's Production environment: `APP_DATABASE_URL` and `AUTH_DATABASE_URL`, pooled, type Secret, set at launch | `production` |

Each environment also has its own `BETTER_AUTH_SECRET`, which signs sign-in cookies. The owner
role's string is never in Vercel. Each branch's label is one row in `app.setup_check`,
written once with the owner role, for example `insert into app.setup_check (label) values ('preview');`
on the `preview` branch.

## Looking up and keeping a plot

**Look up** reads coordinates or a plot file with code first. When code finds no coordinates in what was pasted, a line under the box says Look up will send the text to the AI; sign in if asked, and the text stays in place. Confirm the coordinates the AI found before the maps are queried. Choose file offers an upload or a demonstration sample.

**Satellite pictures**, **Summarise**, a print icon and a save icon sit in one row below the results, and the pictures and the summary scroll into view as they arrive. The chat waits for a summary: once one is in, **Chat more** opens it, and when a summary fails, the chat icon beside **Retry summary** opens it too. Signed in, the AI model menu sits in the chat beside the ring of today's AI use; the first summary uses the default model and the menu sets it after that. **Swap** trades each pair's numbers in the coordinates box. The save icon opens a naming dialog and keeps the plot under My plots. Drawing tools float inside the map; the layer icon controls JRC forest cover and the target icon returns to the plot. Drag the sidebar, map/results or results/chat dividers to adjust the workspace; arrow keys also resize, and Enter resets.

## Accounts, the database and deleting your data

An account is optional for code-readable lookups. AI extraction, summaries and saving require sign-in. It exists so a person
can keep a plot's dated results as evidence and come back to them. This section says where that is
kept and how one person is kept out of another's.

Open **Settings** from the sidebar or phone menu. Light, Dark and System remain available. The colour-palette chooser is temporarily hidden; existing palette preferences still apply. When signed in, you can also open **My plots**, change your password, sign out or review account deletion. Changing a password requires the current password.

- **Neon, not Supabase.** The course stack names Supabase; the owner chose Neon in a brief of
  2026-11-05, kept in [`docs/2_Suhas's Briefs/`](docs/2_Suhas's%20Briefs/2026-11-05-neon-brief.md).
  The app talks plain Postgres through `pg`, with hand-written SQL migrations in `db/migrations/`
  (owner, 2026-11-17, in place of Drizzle). Production and development are separate Neon projects
  in Frankfurt, beside the Vercel functions.
- **Sign-in** is Better Auth, with email and password, its tables in the database's own `auth`
  schema. It reaches the database as its own role, `auth_service`, which can touch only those
  tables.
- **Row-level security** is forced on every table. The app's role, `app_user`, has no right to
  bypass it: each request opens a transaction, sets the signed-in person's id from the session the
  server checked, and every row rule compares against it. `scripts/row-rules-check.mjs` proves two
  people cannot read, change or delete each other's plots.
- **Saved plots** keep each dated result, the commit Deforest Lens ran on, and, for a drawn, pasted or
  uploaded plot, the file it came from, in a private Neon storage bucket only its owner can download.
- **Delete my data** is a button on the account page. It asks for the password, deletes the person's
  files, then the account, and the database removes every plot, result and AI count with it. A
  nightly job erases accounts unused for 12 months the same way, after a backup to the owner's
  Cloudflare R2 bucket. [`/privacy`](src/app/privacy/page.tsx) says what is kept and for how long.
- [`docs/architecture.md`](docs/architecture.md) draws all of this.

## How it was built

Deforest Lens combines public map data with optional AI explanations, with one limit set by its
`CLAUDE.md`: code finds every file error and every map reading, and the AI only rewords what code
found, never a number. It was built by Claude Code sessions directed by the owner, who is not a
developer. This section names the techniques the course asks for, each with where it was used here.

- **`CLAUDE.md`** holds the rules every session follows; their reasons are in
  [`docs/decisions/`](docs/decisions/README.md). [`docs/status.md`](docs/status.md) is read first
  by every session.
- **Plans and tasks.** Each body of work is a plan in [`docs/plans/`](docs/plans/README.md), written
  with the `sp-write-a-plan` skill, with a task list. Each task gets its own branch, landed with
  `sp-land-a-task`. Several plans were run unattended with `sp-autorun-a-plan` (2026-11-13, -16,
  -17 and -18), each answering its own questions in a questions file for the owner to review, such
  as [plan 4's](docs/plans/4-finish/finish-questions.md).
- **Skills.** `sp-write-a-doc` shapes every doc and every code file's header;
  `sp-update-the-docs` sweeps the docs; `sp-conclude-session` ends a session; `web-design-guidelines`
  reviewed every page (plan 4, task 20). The `sp-` skills and `tc-` commands are the owner's own and
  stay local; the public skills in the repo are credited in [`.claude/README.md`](.claude/README.md).
- **Subagents and slash commands.** Every plan ends with a diff review and security scans, run as
  subagents in a fresh context: `/tc-security-scan` runs `tc-nextjs-security-scanner` and
  `tc-vercel-security-scanner` side by side. Their findings, and each fix, are recorded with ids in
  the plan's task list, for example plan 4's *The review of pull request 10*.
- **Reviewed pull requests.** Each plan reaches `main` through a pull request reviewed before the
  owner merges it, the later ones with `sp-review-and-land-a-pr` (diff, security and database
  reviews in parallel): [#2](https://github.com/palasuhas/eudr-plot-evidence/pull/2),
  [#3](https://github.com/palasuhas/eudr-plot-evidence/pull/3),
  [#4](https://github.com/palasuhas/eudr-plot-evidence/pull/4),
  [#5](https://github.com/palasuhas/eudr-plot-evidence/pull/5),
  [#6](https://github.com/palasuhas/eudr-plot-evidence/pull/6),
  [#7](https://github.com/palasuhas/eudr-plot-evidence/pull/7),
  [#9](https://github.com/palasuhas/eudr-plot-evidence/pull/9) and
  [#11](https://github.com/palasuhas/eudr-plot-evidence/pull/11), and, into the plan branch,
  [#10](https://github.com/palasuhas/eudr-plot-evidence/pull/10).
- **MCP and the command line.** By the project's rule, a one-off step goes through a command line
  (`gh`, `npx`, `node`), and an MCP tool is for repeated work or work that reacts to the screen.
  Browser checks never use a browser-driving MCP tool: each script starts its own sealed headless
  Chrome and tears it down ([`scripts/shoot.mjs`](scripts/shoot.mjs)).
- **Every non-trivial step leaves a check** in `scripts/`: `npm test` runs the offline ones on every
  pull request, and the `*-check.mjs` and `*-browser.mjs` scripts prove the database, sign-in and
  pages on a real branch and build.

## Sources

The forest map is JRC's Global Forest Cover 2020, version 4, © European Union, reused under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0). See
[forobs.jrc.ec.europa.eu/GFC](https://forobs.jrc.ec.europa.eu/GFC). Tree cover loss is Hansen
GFC-2025-v1.13, CC BY 4.0, credit Hansen/UMD/Google/USGS/NASA. Pictures contain modified
Copernicus Sentinel data. The background map is OpenFreeMap, © OpenMapTiles, data from
OpenStreetMap. Every source, the country data's included, is on the app's `/method` page.

Third-party credits and reuse terms: [notices](THIRD_PARTY_NOTICES.md).
