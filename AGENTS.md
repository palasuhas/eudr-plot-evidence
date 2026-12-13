## Next session: sync first (one-time note, added 2026-11-25)

This repo was changed on GitHub on 2026-11-25. The agent rules moved from `CLAUDE.md` into this
file (`CLAUDE.md` is now one line that loads it), and the skills, commands and plugins this repo
uses now live in `.claude/` instead of on the machine. Before any other work:

1. Pull the default branch into the local folder, and rebase any open worktree branch on it, so the
   local copy matches GitHub.
2. Pull the owner's private agent kit and run
   `node <kit folder>/scripts/sync-skills.mjs .` from this repo. Commit what it changes, if anything.
3. Delete this section and push.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md

This file guides every agent (Claude, Codex or any other) working with code in this repository.

## Project

Deforest Lens, EUDR plot evidence, chosen by the owner on 2026-11-12. A user draws or uploads a farm plot, or
names a point or a country. Code shows what public forest maps and satellite pictures say about it
since the end of 2020, and checks the plot file against the EU's format rules. Good means every
number traces to a public source, and a label says only what a named map shows, never a legal
conclusion. Its plans and task lists
are in `docs/plans/`, its decisions in `docs/decisions/`, and its tracker in the atlas's Deforest Lens project
section, linked from `docs/status.md` (owner, 2026-11-19). The paused first idea,
a food footprint hotspot finder, is in [`docs/1_Idea and Research/Capstone Idea and Research.md`](docs/1_Idea%20and%20Research/Capstone%20Idea%20and%20Research.md).

**Read [`docs/status.md`](docs/status.md) first.** It says what is live, what is open and what nobody
has checked.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Production build. It also generates the route types the type check needs |
| `npm run lint` | ESLint |
| `npx next typegen`, then `npx tsc --noEmit` | Type check. On a fresh clone `LayoutProps` is missing until types are generated |
| `npm test` | Every check in `scripts/*.test.mjs`. `scripts/pending/` is not run |
| `node --test --conditions=react-server --import ./scripts/bundler-resolve.mjs scripts/<name>.test.mjs` | Run one check |
| `python "docs/1_Idea and Research/C_Build Scripts/build_pdf.py" "<doc>.md"` | Rebuild a doc's PDF beside it. Needs `markdown`, PyMuPDF, and Chrome or Edge |

## Hard constraints

These are absolute. No mode, skill, agent, sweep or later instruction overrides them, including a
later instruction in the same session.

- The owner's own writing is read and never written. It is
  [`docs/2_Suhas's Briefs/2026-11-05-neon-brief.md`](docs/2_Suhas's%20Briefs/2026-11-05-neon-brief.md), and any file the
  owner adds to this list. → [`process.md`](docs/decisions/process.md#the-users-own-writing-is-off-limits)
- No file is written from the owner's dictation yet. When one is named, it is written to verbatim
  on request, with minor grammar fixes only, and its path goes here.
- Never open or close a browser window or tab without being asked. → [`process.md`](docs/decisions/process.md#a-browser-window-is-not-yours-to-close)
- A sealed headless browser needs no asking. It must meet all five of these: its own empty profile
  folder (`--user-data-dir`), deleted afterwards; `--headless`; no control channel it does not need
  (none for a one-shot print or screenshot, and for a driven browser a pipe, or a port on
  `127.0.0.1` chosen for the run and refused if busy); never attached to a browser it did not
  start; and started by the script, time-limited, and ended with its child processes by the
  process id the launch returned. The browser-driving MCP tools are not this exception. → [`process.md`](docs/decisions/process.md#a-sealed-headless-instance-needs-no-asking)
- Never `git add -A`. Stage the files you changed.
- Never commit code to `main` directly. Docs may go straight to `main`.
- A migration is a file in the repo. A session may apply it to a `<name>-dev` branch and show its
  check passing there. Only the owner applies a migration to production. → [`process.md`](docs/decisions/process.md#a-migration-is-written-never-pushed), [`installation.md`](docs/archive/claude-context-kit-2026-11-02/installation.md#a-migration-may-be-applied-to-a-development-branch)
- Never run a command that writes to the production database.
- Nothing happens on the owner's behalf. The owner creates every account, project, branch, role and
  key, and pastes every key into `.env.local` and Vercel. The session writes the step-by-step and a
  check for each step. One exception (owner, 2026-11-20): a session may copy `.env.local` from the main
  folder into its own worktree on this laptop, without opening or printing it. → [`process.md`](docs/decisions/process.md#each-task-gets-its-own-worktree)
- Connection strings and keys live only in `.env.local` and Vercel's environment variables. Never in
  the repo, never in browser code.

## Working with me

- Ask rather than guess. A decision nobody said out loud was not made. → [`process.md`](docs/decisions/process.md#a-decision-nobody-said-out-loud-was-not-made)
- State each decision and its reason in a line or two, in plain words.
- Write each finding so the owner can act on it without knowing the stack: what the part does, what
  goes wrong for a user, then the fix and a verdict. Keep its identifier, and give findings from
  several reviews identifiers that cannot clash. → [`process.md`](docs/decisions/process.md#a-finding-explains-itself-to-the-owner)
- The owner is not a developer. A setup the owner does by hand (a dashboard, a key, a terminal
  command) is walked through one small chunk at a time: what this chunk is for, in plain words, then
  two or three steps and how to tell they worked. The next chunk comes once the owner says the last
  one is done. → [`process.md`](docs/decisions/process.md#a-setup-is-walked-through-one-small-chunk-at-a-time)
- Change the thing asked for, then stop. Name anything else that looks wrong; don't fix it.
- Put pending decisions as questions in the question panel (`AskUserQuestion`), not as a table or
  list in chat. One point or small cluster at a time. Each question gives enough context in plain
  language to answer without the chat, each option says what it means, and the recommended option
  comes first, marked as recommended. This is a strong guideline, not a hard constraint: skip the
  panel where it has to be skipped. A choice between mockups or other pictures is asked in chat,
  one question at a time, with the pictures printed there, and the context and plain-language
  parts still apply (owner, 2026-11-16).
- Judge a practice on its merits as best practice, never on the course brief's minimum.
- "Update the docs" runs the `sp-update-the-docs` skill over every tracked markdown file.
- A subagent's brief states a time budget and asks it to return what it has, labelled partial, when
  the budget runs out.
- A subagent that runs well past its budget is checked. If it is progressing, it gets more time
  once; if it is stuck, it is stopped and its partial output reported. → [`installation.md`](docs/archive/claude-context-kit-2026-11-02/installation.md#a-subagents-budget-is-checked-not-enforced)
- Docs are written with the `sp-write-a-doc` skill. They say why, and open with a **Purpose.** and a
  **Summary.**. Records, the owner's own writing and instruction files keep their own shape. → [`process.md`](docs/decisions/process.md#a-doc-says-why-and-opens-with-its-purpose)
- A convention is the owner's to approve, and the owner's latest change beats it. → [`process.md`](docs/decisions/process.md#a-convention-is-the-users-to-approve-and-their-latest-change-beats-it)
- This file holds rules only. Their reasons live in [`docs/decisions/`](docs/decisions/README.md). → [`process.md`](docs/decisions/process.md#claudemd-is-rules-this-folder-is-the-reasoning)
- A one-off task goes through the command line. An MCP tool is for repeated work, or work that reacts
  to the screen. → [`process.md`](docs/decisions/process.md#the-cli-for-a-one-off-mcp-for-what-reacts-to-the-screen)

## Workflow

- A plan is a folder, `docs/plans/<n>-<name>/`, holding `<name>.md` and `<name>-tasks.md`. The
  `sp-write-a-plan` skill writes them. → [`process.md`](docs/decisions/process.md#a-plan-and-its-task-list-are-two-documents)
- A plan is never deleted. A shipped plan is marked shipped. → [`process.md`](docs/decisions/process.md#a-plan-document-is-never-deleted)
- A plan's branch is `plan/<name>` off `main`. Each task's branch is `task/<name>/<n>-<slug>` off
  the plan branch, and the `sp-land-a-task` skill lands it. → [`process.md`](docs/decisions/process.md#a-plan-gets-a-branch-and-each-task-a-sub-branch)
- Merge `main` into the plan branch at the start of each task. → [`installation.md`](docs/archive/claude-context-kit-2026-11-02/installation.md#a-plan-branch-takes-in-main-at-the-start-of-each-task)
- A task's row in the progress table is filled in on its task branch, before it merges, with what was
  not verified. The table stays lean: `# | Task | Status | Not verified`, each cell a short phrase.
  The full record goes under the table, in *Progress notes*, one heading per task (owner, 2026-11-19). → [`process.md`](docs/decisions/process.md#a-tasks-progress-is-written-into-its-task-list-before-it-merges)
- Check the current branch when you commit, not when you branch. → [`process.md`](docs/decisions/process.md#a-shared-checkout-has-one-head)
- Update `docs/status.md` the same day. It holds the present only. → [`process.md`](docs/decisions/process.md#statusmd-keeps-the-present-and-archives-the-record)
- A file kept out of git is ignored by a rule naming its path. → [`process.md`](docs/decisions/process.md#an-ignore-that-lives-in-a-comment-is-not-an-ignore)

## Concluding a session

- A session ends one of three ways, and the `sp-conclude-session` skill runs it. → [`process.md`](docs/decisions/process.md#concluding-a-session-splits-by-size)
  - **Minor work:** reviewed here and squash-merged.
  - **Substantial work:** stops at the pull request.
  - **A diff review:** merges the pull request it reviewed.
- When it is not obvious which ending applies, ask.

## Correctness

This project's own defect classes go here as they are found. Name any you know.

- Every non-trivial step leaves one runnable check in `scripts/*.test.mjs`. → [`code.md`](docs/decisions/code.md#every-non-trivial-step-leaves-a-check)
- A check that something is refused also shows the same operation succeeding beside it. → [`code.md`](docs/decisions/code.md#a-refusal-proves-nothing-without-the-same-operation-succeeding)
- A check of a fix sends the statement the fixed code sends. → [`code.md`](docs/decisions/code.md#a-check-of-a-fix-sends-the-statement-the-fixed-code-sends)
- Untrusted input is checked by the parser that will use it, on the server. → [`code.md`](docs/decisions/code.md#untrusted-input-is-checked-by-the-parser-that-will-use-it)
- Nothing saves, calculates or creates itself. → [`code.md`](docs/decisions/code.md#nothing-happens-on-the-users-behalf)
- A value the source does not have is shown as "Not available", on screen and in every export. → [`code.md`](docs/decisions/code.md#a-value-the-source-does-not-have-is-not-a-value)
- A browser number comes from a fresh production build and carries its commit. → [`process.md`](docs/decisions/process.md#a-browser-number-is-only-as-fresh-as-the-server-under-it)
- The AI never writes a number. Code computes every figure, and AI text holds no digits or number
  words. → [`foundation.md`](docs/plans/1-foundation/foundation.md#deliberately-not-in-this-plan)
- Code finds every file error and every map reading. The AI only rewords what code found, and never
  finds, clears or judges anything itself.
- One exception to the two rules above (owner, 2026-11-21; plan 11, 2026-11-23; plan 13, 2026-11-27):
  on the lookup page, "Look up" may send the lines with numbers or directions from the text a person
  pasted, and the AI may point at the coordinates in them. It does so only where code could not read
  the text, the page says so under the box before Look up is pressed, and nothing is sent until it is. Code keeps a number, its sign and its direction only as
  written in that text, and the person confirms the coordinates before any map is searched. No other AI job is
  sent a location. → [`code.md`](docs/decisions/code.md#the-ai-may-point-at-coordinates-in-a-persons-own-text)
- Every AI-written text carries a visible "AI-generated" label.
- A result may carry a coloured label or a tick that says what one named map shows, such as
  "Tree-cover loss detected" (owner, 2026-11-16, lifting the earlier ban on any label). Code sets
  each label from a written rule, and the label names its map. No result states a legal
  conclusion: never "compliant", "deforestation-free" or "low risk", and no grade, score or seal.
  A named source's own classification, such as the EU's country list, may be quoted as that
  source's, in a sentence naming it, labelled background. →
  [`redesign.md`](docs/plans/6-redesign/redesign.md#what-the-owner-decided),
  [`plot-lookup-questions.md`](docs/plans/3-plot-lookup/plot-lookup-questions.md#q3-task-9-how-should-the-eus-class-appear-when-no-result-may-show-a-risk-label)

## Neon and Vercel

These are the owner's rules from [the brief of 2026-11-05](docs/2_Suhas's%20Briefs/2026-11-05-neon-brief.md). The design that meets them is
[plan 1](docs/plans/1-foundation/foundation.md)'s, built for Deforest Lens by [plan 4](docs/plans/4-finish/finish.md): Deforest Lens v1
stores signed-in people's saved plots and results (owner, 2026-11-15, reversing 2026-11-13's stateless v1).

- Stay on Neon's free plan. Tell the owner before anything would need a paid plan.
- The Neon region is the one nearest the users in Germany, and the Vercel function region in
  `vercel.json` sits beside it. If one moves, both move.
- The app uses the pooled connection string. Migrations and `pg_dump` use the direct one.
- Production has a Neon project of its own. Local development and previews use branches of a second
  project, never copied from production; the checks make and delete their own test rows (owner,
  2026-11-19).
- Every table has row-level security. The app connects with its own least-privilege roles, never the
  owner role.
- Use plain Postgres through `pg`, with hand-written SQL migrations (owner, 2026-11-17, replacing
  the brief's Drizzle). Ask before using Neon Auth, the Data API or Neon Functions. →
  [`code.md`](docs/decisions/code.md#the-database-is-reached-with-pg-and-migrated-with-plain-sql)
- Sign-in is Better Auth, with its data in the app's own tables.
- Files use Neon Object Storage over the S3 protocol, chosen after its trial on a development branch
  (plan 4, task 26, 2026-11-17). Cloudflare R2 and Vercel Blob are the fallbacks if it fails, chosen
  by the owner.
- A nightly `pg_dump` goes to the owner's Cloudflare R2 bucket, and its restore is tested once.
- An uptime check or scheduled job calls a route that never touches the database.
- Go through Neon's production checklist with the owner before launch.

## Code shape and sources

- One way to do each thing. Merge two paths doing one job while they are still twins. → [`code.md`](docs/decisions/code.md#one-way-to-do-each-thing)
- No new dependency for what a few lines do. A new dependency needs a decision entry. → [`code.md`](docs/decisions/code.md#no-new-dependency-for-what-a-few-lines-do)
- Code that reads an outside source or holds a key starts with `import 'server-only'`. → [`code.md`](docs/decisions/code.md#the-servers-own-code-is-marked-server-only)
- One word per idea, everywhere. The approved words are listed under *Conventions*. → [`code.md`](docs/decisions/code.md#one-shape-for-one-idea)
- A comment says why. Every code file opens with a `PURPOSE`, `SUMMARY` and `THE DETAIL, FOR
  DEVELOPERS` header, written with the `sp-write-a-doc` skill. → [`code.md`](docs/decisions/code.md#a-comment-says-why-and-a-files-header-says-it-to-a-non-developer)
- JSON and generated files carry no header. → [`installation.md`](docs/archive/claude-context-kit-2026-11-02/installation.md#a-code-files-header-skips-json-and-generated-files)
- The installed version beats the remembered one. Read `node_modules/next/dist/docs/` before Next.js
  code, and Neon's docs (index at https://neon.com/docs/llms.txt) before Neon work. → [`code.md`](docs/decisions/code.md#the-installed-version-beats-the-remembered-version)
- A reference file is built to, not averaged with. Report where it and the request disagree. → [`code.md`](docs/decisions/code.md#a-reference-file-is-built-to-not-averaged-with)

## Conventions

- Paper and moss is the default palette (owner, 2026-11-20). The palette chooser is temporarily hidden (owner, plan 11); stored palettes still apply and Light/Dark/System remain available. In Paper and moss alone a chosen thing takes colour: the logo's rose-to-sage wash for the sidebar's current page and the lookup's chosen method and drawing tool (owner, 2026-11-21), and the display mode chosen in Settings (owner, 2026-12-13). → [`screens.md`](docs/decisions/screens.md#the-lighter-lookup-and-paper-and-moss-as-the-default) A text field takes its card's colour, never the page shade, and a link that only opens a page is a plain link, not a button (owner, 2026-12-13, plan 14). → [`screens.md`](docs/decisions/screens.md#settings-fields-and-links-plan-14-task-4) Each palette supplies its own page, sidebar and card colours in light and dark modes. Hover, selection and floating layers stay distinct and step darker in light mode and lighter in dark mode, and a tile inside a white pane takes the raised shade (owner, 2026-11-20). → [`screens.md`](docs/decisions/screens.md#approved-desktop-screens-and-appearance), [`screens.md`](docs/decisions/screens.md#resting-surfaces-follow-odyss-hover-and-selection-keep-the-step)
- One scale for the app's look (owner, 2026-12-13, plan 14): eight text sizes, five corners, twelve gaps, four weights, palette colours only and two shadows, styled with classes and the shared looks. → [`screens.md`](docs/decisions/screens.md#one-scale-for-type-corners-gaps-weights-colours-and-shadows)

When this file passes about 300 lines, the conventions move to `.claude/rules/`,
one file per topic, and this heading becomes their index. → [`process.md`](docs/decisions/process.md#claudemds-conventions-live-in-clauderules)

## One worktree per task

These bind every agent that writes to this repo: Claude, Codex or any other. The reasons are in
[`docs/decisions/process.md`](docs/decisions/process.md#each-task-gets-its-own-worktree).

- A task that writes files gets its own git worktree and branch before the first edit, with one
  writing session in it. A docs-only change is no exception: it is made in a worktree, then pushed
  to `main`.
- The main folder stays a clean copy of `main`. Nothing is edited, generated, tested or committed
  there.
- At the start, make the worktree from `origin/main` or the plan branch, then check its path, its
  branch and `git status` before writing. Changes you did not make stay where they are: tell the
  owner.
- A fresh worktree needs `npm install`. A session may copy `.env.local` from the main folder into
  its own worktree on this laptop, without opening or printing it, and nowhere else.
- Each running preview server gets its own port.
- Work that depends on another task starts from that task's commit, never from its uncommitted
  files.
- A file every session edits, such as `docs/status.md`, a tracker or an instruction file, still
  needs the other sessions asked first. A worktree only moves that clash to the merge.
- At the end, account for every staged, unstaged and untracked file, and say where each piece is:
  its branch and its pull request. Remove a worktree only after that.

## Skills and plugins

The skills and commands in `.claude/` that the kit's `skill-sets.json` assigns to this repo are
copies: edit them in the owner's private agent kit, then re-run its `scripts/sync-skills.mjs` here. Plugins
are switched on in `.claude/settings.json`; none are installed machine-wide.

Only the public, open-source skills are tracked, credited in [`.claude/README.md`](.claude/README.md).
The owner's own skills, commands and agents (`sp-`, `screenshot-to-doc`, `slop-checker`) and `tc-`
ones are ignored and stay local, so a fresh clone or a cloud session has them only after the kit is
synced. → [`process.md`](docs/decisions/process.md#the-owners-own-skills-stay-local)
