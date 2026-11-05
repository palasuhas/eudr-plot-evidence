# How the kit was installed here

**Purpose.** This project's way of working comes from `claude-context-kit-2026-11-02`, a kit built to
be adapted rather than copied blindly. This file records what was taken from it, what was changed,
what was left out, and why. A later session can then tell a deliberate difference from a mistake.

**Summary.**

- Installed on 2026-11-05, after a review that judged every rule on best practice, not on the course
  brief's minimum. Nearly every rule was kept.
- Changed: two small rule tweaks, the migration rule widened by the owner's Neon brief, and the
  skills installed in the repo as well as globally. On 2026-11-06 the subagent budget became a
  check, and the two theme checks were parked until the design.
- Left out: the Supabase set, because the database is Neon, and the old Next.js docs index. A new
  index was built from the installed version on 2026-11-06.
- Finished on 2026-11-06: `CLAUDE.md`, the filled templates, the new Next.js index and `npm test`.

The kit's own [`README.md`](README.md) says what each file is. [`TRANSFER-PROMPT.md`](TRANSFER-PROMPT.md)
is the procedure that was followed, with the changes below.

## What was installed and where

Files moved from the kit's copy inside the project on 2026-11-05. Paths are relative to the
repo root.

| From the kit | To | State |
|---|---|---|
| `.claude/skills/sp-*` (8 skills), `.claude/commands/sp-explain.md` | same paths | As shipped |
| `docs/decisions/process.md`, `docs/decisions/code.md` | same paths | As shipped, whole |
| `docs/README.md`, `status.md`, `glossary.md`, `decisions/README.md`, `plans/README.md`, `screenshots/README.md` | same paths | Filled in from the tree by 2026-11-06 |
| `docs/reference/theme-light.md`, `theme-dark.md`, `type-and-space.md` and both screenshot folders | same paths | As shipped |
| `scripts/*.mjs` (6 files) | same paths | Configured 2026-11-06 and run by `npm test`; `contrast.test.mjs` and `motion.test.mjs` wait in `scripts/pending/` |
| `README.md`, `TRANSFER-PROMPT.md` | this folder | Record |

Not installed: the kit's `docs/reference/nextjs.md` (a new one was built on 2026-11-06), the
Supabase set, and `user-level/`. The 15 files in
`user-level/` were byte-identical to `~/.claude/` on 2026-11-05, so nothing was written there.

## Decisions about the install

Each entry is the decision, the reason, and what it cost. The owner made each one on 2026-11-05,
after a recommendation.

### The kit was copied in, and its outer copy kept

**Decision.** The transfer prompt says to move the kit's files in and delete the kit folder. The
owner had dropped an identical copy into the project. Files were moved out of that copy, and the
copy was then removed. The copy beside the other projects stays untouched for the next project.

**Why.** The outer kit is reusable. Deleting the only copy would cost the next project its starting
point.

**Cost.** Two copies of the kit now exist on the machine, the outer one and this folder's record.
The in-project copy was checked byte for byte against the outer one before it was removed.

### Next.js was set up before the kit

**Decision.** The app was scaffolded with `create-next-app` 16.4.3 before any kit file arrived. It
was scaffolded in a subfolder, `footprint-hotspot-finder`, and moved up to the root.

**Why.** The kit installs into an empty repo, and its test step needs a `package.json`. The folder
name "Capstone project" is not a valid npm package name, so the scaffold could not run in place.
`footprint-hotspot-finder` is a working name until the owner names the product.

**Cost.** The scaffold's `README.md` is still boilerplate and must be replaced. Running
`create-next-app` on a folder that already holds kit files was never tried, so whether it would
have refused is not verified.

### The skills live in the repo as well as globally

**Decision.** The kit's project copies of the eight `sp-` skills and `/sp-explain` are installed in
`.claude/`, even though the same skills exist in `~/.claude/`.

**Why.** The global copies exist on this machine only. A cloud session or another machine gets the
repo's copies or nothing. The project copies also link to this repo's `docs/decisions/`.

**Cost.** An edit to a skill has to be made in two places, or the two drift.

### The project's relevant global skills, agents and commands were copied in

**Decision.** On 2026-11-05 the owner asked for every global skill relevant to this project to be
copied into the repo. The repo now also holds:

- 14 skills from `~/.claude/skills/`: `deploy-to-vercel`, `vercel-cli-with-tokens`,
  `vercel-react-best-practices`, `vercel-composition-patterns`, `vercel-react-view-transitions`,
  `vercel-optimize`, `vercel-react-native-skills`, `frontend-design`, `web-design-guidelines`,
  `writing-guidelines`, `design-doc-mermaid`, `screenshot-to-doc`, `senior-backend` and `slidev`.
- Four agents, `tc-ai-architect`, `tc-ai-researcher`, `tc-diff-reviewer` and `slop-checker`, and the
  `/tc-review-diff` command.

**Left out:** `roll-dice` and `find-skills` (not about this project), the `synced` folder (a sync
bucket, not a skill) and the `tc-security-auditor` agent, which audits Supabase only.

**Why.** It is the same reason as the skills above: a cloud session or another machine gets only
what the repo holds. The owner calls an agent a skill too, so the agents and the command came with
them. `frontend-design` was a link to `~/.agents/skills/`, so its files were copied, not the link.

**Cost.** This reverses the kit's 2026-09-30 choice to keep agents at user level with one source.
Each copied skill and agent can now drift from its global copy. The React Native skill is here for
the planned phone app, which is not built yet.

### The old Next.js docs index was dropped

**Decision.** `docs/reference/nextjs.md` was not installed. It will be rebuilt from the docs bundled
inside the installed `next` package.

**Why.** The kit's file was pinned to 16.3.4, and its markdown was escaped throughout (`\##`). This
project runs 16.4.3, which ships its own docs in `node_modules/next/dist/docs/`.

**Cost.** Until the new index was built on 2026-11-06, the rule "read the installed version's docs
first" pointed at the package folder and at `AGENTS.md`, which `create-next-app` wrote. The index
has to be rebuilt whenever `next` is upgraded.

### The Supabase set was removed

**Decision.** `tc-supabase-security`, `docs/reference/supabase-keys-and-jwts.md` and Supabase's own
two skills were installed, then removed the same day.

**Why.** The owner's project brief of 2026-11-05 made Neon the database and dropped Supabase
entirely. The kit says to keep its Supabase set only if the project uses Supabase.

**One came back.** `supabase-postgres-best-practices` covers plain Postgres anywhere, including
row-level security, migrations and pgvector, so it applies on Neon unchanged. The owner had it
restored the same day, copied from Odyss at version 1.6.0. It keeps its name and is never edited.

**Cost.** The restored copy may lag the upstream skill, and nothing here tracks its updates.

### A code file's header skips JSON and generated files

**Decision.** Every code file opens with the three-part header from
[`code.md`](../../decisions/code.md#a-comment-says-why-and-a-files-header-says-it-to-a-non-developer),
except JSON files and generated files.

**Why.** JSON cannot hold comments. A generated file loses its header the next time it is
regenerated.

**Cost.** A small class of files carries no plain explanation, so their reason lives in whatever
generates or reads them.

### A plan branch takes in `main` at the start of each task

**Decision.** The plan and task branches of
[`process.md`](../../decisions/process.md#a-plan-gets-a-branch-and-each-task-a-sub-branch) are kept,
and `main` is merged into the plan branch at the start of each task.

**Why.** A plan branch can live for weeks while docs land on `main` directly. Merging at each task
start keeps the drift to one task's worth.

**Cost.** One merge per task, sometimes with a conflict to settle before the task starts.

### A migration may be applied to a development branch

**Decision.** The kit says a session writes a migration and never applies it. The owner's Neon brief
widens that: a session may apply a migration to a development branch and show its check passing
there. Only the owner applies one to production.

**Why.** The kit's rule came from a project whose only database was the live one. Neon gives every
environment its own branch, so a development branch is safe to change.

**Cost.** A session needs a development branch's connection string, which the owner creates and
pastes. A check that passes on a development branch says nothing yet about production.

### A development database instead of only the live one

**Decision.** The owner approved a separate development database on 2026-11-05. It was first planned
as a local Supabase stack. With Neon, it becomes Neon development branches: one for local work and
one per preview, each filled from seed data.

**Why.** Every schema change on a single live database is a change to production. The Neon brief
gives each environment its own branch, which needs no Docker install.

**Cost.** More branches to create and keep apart, and seed data to maintain. Branch counts and
compute hours fall under the free plan's limits.

### A subagent's budget is checked, not enforced

**Decision.** The kit stops a subagent when its time budget runs out. Here, the owner decided on
2026-11-06 to soften that. The brief states the budget and asks the agent to return what it has,
labelled partial, when it runs out. An agent that runs well past is checked: if it is progressing,
it gets more time once; if it is stuck, it is stopped.

**Why.** A hard stop can kill work that is nearly done, and the budget is a guess made before the job
is understood. The kit's reason still holds: a stuck agent looks the same as a busy one, so the
check stays. On 2026-11-05 both subagents here returned well inside a budget stated in their briefs.

**Cost.** An agent can run past its budget before anyone looks, so a stuck one costs more time than
under the kit's rule.

### The theme checks wait in `scripts/pending/`

**Decision.** `contrast.test.mjs` and `motion.test.mjs` moved to `scripts/pending/` on 2026-11-06,
where `npm test` does not run them. They move back when the design writes its colour and motion
tokens.

**Why.** Both test the app's own stylesheet. The scaffold's stylesheet has no dark-theme attribute
block, so the contrast check stops before it runs, and it has no motion tokens, so most motion
tests fail. A suite that is red from day one teaches everyone to ignore it.

**Cost.** Until they return, nothing checks contrast or motion. Their paths were rewritten one level
deeper, and change back when they move.

### The test resolver stays `.ts` only

**Decision.** `bundler-resolve.mjs` is installed unchanged and loaded by `npm test`. The plan to
extend it to `.tsx` files, approved on 2026-11-05, was dropped on 2026-11-06.

**Why.** Node cannot load a `.tsx` file at all: a test on 2026-11-06 got `ERR_UNKNOWN_FILE_EXTENSION`.
So checks import `.ts` modules only, which the resolver already handles.

**Cost.** Logic a check needs must live in a `.ts` module, not inside a component.

### The link check skips vendored skills

**Decision.** `scripts/links.test.mjs` skips the skills copied from elsewhere, and the
`sp-write-a-plan` skill, whose only pointer is an example placeholder. It checks the kit's other
`sp-` skills, which point into `docs/decisions/`.

**Why.** Its first run on 2026-11-06 found 26 dead pointers. 25 were inside vendored skills this repo
does not own, and the last was that placeholder.

**Cost.** A dead pointer inside a vendored skill goes unnoticed. That is the vendor's to fix.

## Additions beyond the kit

The owner approved these on 2026-11-05. Each is built when the work reaches it, and its full argument
goes into the design and `docs/decisions/` then.

- **Checks on every pull request.** GitHub Actions runs the tests, the type check, the linter and the
  build. Vercel builds a preview but runs no tests.
- **An AI evaluation script.** It scores stand-in matching on a fixed set of products, recording the
  model and the date. AI output varies between runs, so a check expecting the same answer every time
  cannot judge it.
- **Playwright end-to-end tests** for the core flow: scan, confirm the stand-in, see the results,
  delete my data.
- **Accessible UI building blocks**, Radix through shadcn/ui, recorded as a decision entry, as
  [`code.md`](../../decisions/code.md#no-new-dependency-for-what-a-few-lines-do) asks.

## What the review weighed and kept

The first review judged the kit against the course brief and proposed dropping ten items. The owner
asked for best practice instead, and on that test all ten stayed.

- The browser-number rule, the sealed headless instance, `shoot.mjs` and its port test.
- The sprint and sequence filing of plans, and the screenshots folder.
- The `.claude/rules/` growth rule, the spoken-workflow entry and the ignore-file entry.
- The motion check and the theme references.

One finding of that first review was wrong. It said the subagent-timer rule asks for repeated
checking. The rule says the timer is a ceiling, not a poll
([`process.md`](../../decisions/process.md#a-subagent-gets-a-timer-not-an-open-end)).

## Not verified

- `npm install` on 2026-11-05 reported 8 moderate vulnerabilities, and npm held back the install
  script of `unrs-resolver`. Neither was looked into.
- Everything above reached `main` in four commits, `f0f437e` to `be800f9`, on 2026-11-05 and
  2026-11-06.
