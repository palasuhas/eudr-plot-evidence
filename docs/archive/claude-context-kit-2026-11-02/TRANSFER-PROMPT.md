I have dropped a folder called `claude-context-kit-2026-11-02/` into the root of this repo. It is the
transferable half of a previous working setup: the method, with the subject matter of the projects
it came from removed. Read `claude-context-kit-2026-11-02/README.md` first. It says what every file
is and which of four states it is in: ready as-is, a shape to fill in, code to adapt, or conditional.

Your job is to install it into this project. Work through the steps in order and do not skip ahead.

**Step 1: read before you move anything.** Read every file in the kit, then read this repo: the
source tree, `package.json` or its equivalent, any existing `CLAUDE.md`, `AGENTS.md`, `README.md` or
docs folder, and `git log --oneline -20`. You cannot fill in the empty tables from the kit; you can
only fill them in from this repo.

**Step 2: move the files into place**, keeping paths relative to the repo root:
`claude-context-kit-2026-11-02/.claude/**` → `.claude/`, `…/docs/**` → `docs/`, `…/scripts/**` →
`scripts/`. The two reference-image folders go with `docs/reference/`. If a target file already
exists, **stop and ask** rather than overwriting.

**The skills and `/sp-explain` are not installed in this repo if it can reach the global ones.**
Check `~/.claude/skills/` for the eight `sp-` skills and `~/.claude/commands/` for `sp-explain.md`.
If they are there, skip the kit's `.claude/skills/sp-*` and `.claude/commands/sp-explain.md`, and
tell me you did. Install the project copies only if I say this repo will be used where `~/.claude/`
is not available, such as a teammate's clone or a cloud session. `tc-supabase-security` is not global;
it follows step 3.

Nothing in `…/user-level/` goes into this repo. It is the global copy of the agents, skills and
command, kept for a machine that does not have them, and it belongs in `~/.claude/`. Compare each
file with the one already there. If all are present and identical, delete the kit's `user-level/`
folder and say so. If any is missing or differs, **ask before writing to `~/.claude/`**: it is
outside this repo and every project on the machine reads it.

When the move is done, move the kit's `README.md` and this file to
`docs/archive/claude-context-kit-2026-11-02/`, so the record of where all this came from survives and
the README's link to this file still works. Then delete the empty kit folder.

**Step 3: decide the conditionals.** For each, keep it or delete it, and tell me which and why.

- `docs/reference/nextjs.md`: keep only if this project is on Next.js 16. If the stack is different,
  delete it and tell me what the equivalent would be (a pinned index naming the official page per
  topic). Do not build it yet; that is my decision.
- `scripts/bundler-resolve.mjs`: keep only if this project is TypeScript with a path alias or
  extensionless imports, and its checks will import app modules.
- The Supabase set (`.claude/skills/tc-supabase-security/`, `docs/reference/supabase-keys-and-jwts.md`,
  and the `tc-security-auditor` agent at user level): keep only if this project uses Supabase. If it does,
  tell me that Supabase's own two skills are not installed yet, and ask before installing them.
- `scripts/motion.test.mjs`: see step 6.

**Step 4: write `CLAUDE.md`.** The kit deliberately does not carry one. Write a short one for *this*
project: rules only, no reasoning. The reasoning is already in `docs/decisions/process.md` and
`docs/decisions/code.md`; each rule links to its entry's anchor. It must contain at minimum:

- **Project**: what it is and what good means, in two or three sentences, and *read
  `docs/status.md` first*.
- **Hard constraints.** Tell me the constraints are absolute: no mode, skill, agent, sweep or later
  instruction overrides them.
  - The user's own writing is read, never written. You have to **ask me which file that is**, by
    path: a reflection, a journal, a submission write-up, or nothing yet. Name it explicitly. Ask
    too whether a second file is written from my dictation, verbatim; if so, name it and its rule.
  - A browser window is not yours to open or close. A sealed headless instance is the one exception,
    with all four of its conditions, and the browser-driving MCP tools are not that exception.
  - Never `git add -A`. Never commit code to `main` directly; docs may go straight to it.
  - If this project has a hosted database: a migration is written, never pushed.
- **Working with me**: ask rather than guess; state decisions in a line or two; explain simply;
  change the thing asked for and stop. The docs sweep and its skill, `sp-update-the-docs`. A
  subagent gets a timer. Docs are written to be read, and a doc says why and opens with a
  **Purpose.** and a **Summary.**, through the `sp-write-a-doc` skill; records, my own writing and
  instruction files keep their own shape. A convention is mine to approve, and my latest change
  beats it. Keep this file rules-only.
- **Workflow**: the plan folder and its documents, written by `sp-write-a-plan`; `plan/<name>` and
  `task/<name>/<n>-<slug>`, landed by `sp-land-a-task`; the task list's progress table, filled in on
  the task branch; what was not verified is written down; `docs/status.md` the same day.
- **Concluding a session**: the three endings, and when it is not obvious which applies, you ask.
  The procedure is the `sp-conclude-session` skill.
- **Correctness**: this project's own defect classes, which you cannot know yet. Leave the heading
  with one line asking me, plus the rules from `code.md` that already hold: every non-trivial step
  leaves a check; a refusal needs the same operation succeeding beside it; untrusted input is checked
  by the parser that uses it; nothing happens on my behalf; a missing value is shown as missing; a
  browser number comes from a fresh production build and carries its commit.
- **Code shape** and **Framework and sources**: one way per job, no new dependency for a few lines,
  one word per idea, comments say why and every file opens with its plain header, the installed
  version beats the remembered one, and a reference file is built to.
- **Conventions**: an empty heading for now. When this file passes about 300 lines, the conventions
  move to `.claude/rules/`, one file per topic, and this heading becomes their index.

Write every document in the voice `docs/decisions/process.md#docs-are-written-to-be-read` sets out:

- A rule is one short declarative sentence, imperative or present tense, stating the rule and never
  the reasoning. Its argument is a decision entry of Decision, Why and Cost, whose Why names the
  concrete thing that went wrong once.
- A rule carries no conditions. When you remove an *unless*, say so.
- Short sentences in plain words, at most one bold lead phrase per paragraph, a list for separate
  points, and em-dashes rarely.
- One word for one idea. Names in pairs that hold their shape: "origin" and "destination", never
  "from" and "to".
- What was not verified is written as plainly as what was. Dates absolute. Files linked by path.
- No hedging, no marketing. Second person to the reader is fine; first person is mine alone.

**Step 5: fill in the shapes.** `docs/README.md`, `docs/status.md`, `docs/decisions/README.md`,
`docs/plans/README.md`, `docs/screenshots/README.md` and `docs/glossary.md` arrive with their
structure intact and their tables empty. Fill them from what is actually in this repo today. An
empty row is better than an invented one: delete a row rather than have it point at a file that does
not exist. The glossary should stay nearly empty; a word earns an entry the first time a document has
to explain it twice.

**Step 6: wire up the tests.** Add a `test` script that runs `scripts/*.test.mjs` under
`node --test`, with `--import ./scripts/bundler-resolve.mjs` if step 3 kept it. Then:

- `scripts/links.test.mjs`: set the skip list (it arrives skipping `docs/archive/`) and the pointer
  floor. Run it, see the count it reports, and set `MIN_POINTERS` just under that.
- `scripts/contrast.test.mjs`: point its `CONFIGURE` block at this project's stylesheet and write
  `PAIRS` and `FILLS` from the tokens that actually exist. If there are no colour tokens yet, **leave
  the file with its lists empty and say so.** Do not invent pairs.
- `scripts/motion.test.mjs`: applies only if this project settles on a small fixed set of durations
  and one curve. If it does not, keep only its last two tests (the overlay-animation traps and the
  reduced-motion floor), or delete the file and tell me you did.
- `scripts/shoot.mjs`: set the Chrome path and the command that serves a production build. Do not
  run a browser pass as part of installing. `scripts/throwaway-ports.test.mjs` runs as-is and opens
  no browser.

Make the suite pass, or tell me exactly which test does not apply yet and why.

**Step 7: report.** Four short lists:

1. **Installed**: what moved where, verbatim.
2. **Adapted**: what you changed, and to what.
3. **Left empty**: every table, list or constant still waiting on this project, and what it is
   waiting for.
4. **Questions for me**: anything you could not decide without asking, each with your
   recommendation.

Do not commit anything until I have read that report.
