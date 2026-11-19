# claude-context-kit, 2026-11-02

*Archived record: installed here 2026-11-05, see [`installation.md`](installation.md). Not instructions for this repo.*

**Purpose.** A new project should not have to relearn how to work. This kit is the transferable half
of a working setup: the **method**, with the subject matter of the projects it came from taken out.
Nothing here knows what the new project is about.

**Summary.**

- Drop the folder into the root of a new repo, paste [`TRANSFER-PROMPT.md`](TRANSFER-PROMPT.md) into
  Claude, and it does the wiring: moving files into place, writing the `CLAUDE.md` the skills and
  docs point at, and filling the empty tables from what it finds in the tree.
- This 2026-11-02 edition adds Odyss's process lessons since the 2026-10-01 cut (see *What changed
  since the 2026-10-01 kit*).
- This edition folds in Odyss's work from 2026-09-29 to 2026-09-30: docs that say why and open with
  their purpose, code files that open with a plain header, three new skills, and the `sp-` and `tc-`
  prefixes.
- The four subagents now live at user level, in `~/.claude/agents/`, not in each project. The kit
  also carries the global copies of the skills, which a project that can reach them does not need.

---

## Where it came from

Each edition was cut from the projects built on the one before, so the dates say which lessons it
holds.

- **2026-09-15, the first kit.** Extracted from Odyss's sprint 1 (2026-09-01 to 2026-09-15): the
  process decisions, the two spoken-workflow skills, the doc shapes, three test scripts and the
  theme references.
- **2026-09-15 to 2026-09-22, the notes app** (`sprint2_notesapp`) was the first project built on it.
  It added a browser harness that runs its own Chrome, a port guard, a documentation voice, and the
  plan folder with its `questions.md`.
- **2026-09-21 to 2026-09-28, Odyss's sprint 2** took the kit back in and kept going: the sealed
  headless exception, the migration rule, the task progress table, conventions in `.claude/rules/`
  and the user's authority over them, a readability pass, four subagents, and comments written for a
  non-developer. That became the 2026-09-29 edition.
- **2026-09-29 to 2026-09-30, Odyss after sprint 2** reshaped its docs and code comments and wrote
  three more skills. This edition carries that back.

## What changed since the 2026-10-01 kit

Odyss kept going after the cut, to 2026-11-02. Most of that is its own product, which stays behind.
What travels is the process.

- **Three new skills:** `sp-autorun-a-plan` (run a whole plan while the user is away),
  `sp-coordinate-conclusions` (one session sequences the others' endings and never concludes their
  work) and `sp-review-and-land-a-pr` (review an open PR with the diff and security agents, then land
  it). Copied from `~/.claude/` as they stand on 2026-11-02, into both `user-level/` and `.claude/`.
- **`/tc-review-diff` and the `slop-checker` agent** join `user-level/`: the first reviews a branch
  two ways at once, the second scans a document for filler before it is shared.
- **`sp-conclude-session` has a seventh step.** A concluded session leaves nothing untracked and the
  checkout on the default branch, filing a stray file rather than deleting it. It also says to
  coordinate only with sessions in the same project. Both are in the user-level and project copies.
- **`/sp-explain` lays a table out differently.** Cells are plain words only, one or two short
  sentences, with the technical detail in bullets under the table. The old `<br><br>` split is gone:
  the terminal printed it as text.
- **One new decision in `process.md`:** the CLI for a one-off, MCP for what reacts to the screen.
- **Not carried:** Odyss's new code decisions (rail, dialogs, waits, static export). They argue about
  its product. `scripts/` is unchanged; Odyss's copies have grown, but with project-bound checks.

## What changed since the 2026-09-29 kit

The kit's own files now follow the shape they teach, and the skills and agents follow Odyss's names.

- **A doc says why, and opens with its purpose.** A new entry in `docs/decisions/process.md`: a doc
  opens with a **Purpose.** paragraph and a **Summary.**, each `##` section with one plain paragraph,
  and a "what" the code already shows is cut. Every kit doc now opens that way, and every
  **Decision.** paragraph in `process.md` was rewritten plainly for a non-developer, from Odyss's
  why-first sweep. No heading was renamed.
- **Every code file opens with `PURPOSE`, `SUMMARY` and `THE DETAIL, FOR DEVELOPERS`.** The six
  scripts were converted, comments only: everything from the first `import` on is byte-identical to
  the 2026-09-29 edition. `docs/decisions/code.md` gains a Purpose, a Summary, and how Odyss's
  61-file sweep proved it changed no code.
- **Three new skills:** `sp-write-a-doc` (both shapes, doc and code header), `sp-write-a-plan` (the
  two documents and the progress table) and `sp-land-a-task` (a task from branch to merge). Written
  generic from Odyss's copies.
- **The two old skills took the `sp-` prefix.** `sp-update-the-docs` now reports a doc out of the
  why-first shape, and writes a decision's opening for a non-developer. `/explain` is `/sp-explain`,
and it lays its table out as the global `CLAUDE.md` asks: plain first, then the technical detail,
with no "Plain:" or "Tech:" labels.
- **The agents are `tc-` and user-level.** On 2026-09-30 Odyss renamed them from `sp-` to `tc-`,
  because they are copied from the Turing College course, not written for a project. It then
  matched its copies to the generic ones in `~/.claude/agents/` and deleted its own, so there is one
  source to drift. The kit's 2026-09-29 copies said more (read `docs/decisions/` first, know the plan
  branches). That wording was dropped in Odyss, so it is dropped here.
- **The reference files** open with a Purpose and Summary, and each section of the two theme files
  with one plain line. `nextjs.md`, `supabase-keys-and-jwts.md` and the `tc-supabase-security` skill
gained the same opening, written for any project.

## What is in it, and what state each file is in

Four states, so the transfer knows what to copy, what to fill, what to edit and what to delete.

**Ready to use as-is.** Procedures and measured source material that do not name a project.

| File | What it is |
|---|---|
| `docs/decisions/process.md` | Twenty-two entries, each learned by getting it wrong once. The file that carries the most, and the one to read first. |
| `docs/decisions/code.md` | Twelve entries on how code is shaped and how a check proves anything. Append this project's own code decisions to it. |
| `.claude/skills/sp-conclude-session/SKILL.md` | The minor / substantial / diff-review split, as a procedure that fires on "conclude", "wrap up", "finish up". |
| `.claude/skills/sp-update-the-docs/SKILL.md` | Sweep every markdown file against the tree, not only the ones this session touched. |
| `.claude/skills/sp-write-a-doc/SKILL.md` | Purpose, summary, then details, for a markdown doc and a code file's header alike. |
| `.claude/skills/sp-write-a-plan/SKILL.md` | A plan folder: the plan, the task list and its progress table. |
| `.claude/skills/sp-land-a-task/SKILL.md` | One task: its branch, its check, its progress row, its merge into the plan branch. |
| `.claude/commands/sp-explain.md` | `/sp-explain <thing>`: plain English, every identifier kept, doubt kept. |
| `docs/reference/theme-light.md`, `theme-dark.md` | Light and dark palettes measured out of the pixels of two shipped apps, every contrast ratio computed. The source screenshots are in `docs/reference/Light mode references/` and `Dark mode references/`. |
| `docs/reference/type-and-space.md` | The same method on type scale, leading, tracking, control size and spacing, read out of the live DOM of four design systems. |

**User level, once per machine.** These go in `~/.claude/`, and every project on the machine reads
them from there.

**If a project can reach the global skills, do not install the skills in the project.** The eight
`sp-` skills and `/sp-explain` are in two places in this kit: `user-level/.claude/` holds the global
copies, identical to `~/.claude/` on 2026-11-02, and `.claude/` holds project copies. Install the
project copies only when the project cannot reach `~/.claude/`: a teammate's clone, a cloud session,
another machine. A project copy travels with the repo; a global one does not. The two versions are
written differently: the project copies link each step to its entry in `docs/decisions/`, and only
the project `sp-update-the-docs` flags a doc that lacks the Purpose and Summary opening. The three newest skills (autorun, coordinate, review-and-land) have
no project-linked version: both folders hold the same text.

| File | What it is |
|---|---|
| `user-level/.claude/skills/sp-*/SKILL.md` | The eight skills, as installed globally: conclude a session, sweep the docs, write a doc, write a plan, land a task, autorun a plan, coordinate conclusions, review and land a PR. |
| `user-level/.claude/commands/sp-explain.md` | `/sp-explain`, as installed globally. |
| `user-level/.claude/commands/tc-review-diff.md` | `/tc-review-diff`: reviews the current branch with the diff-hygiene agent and `/code-review` at once, and merges the findings into one report. |
| `user-level/.claude/agents/slop-checker.md` | Scans a document for filler phrases and overused words, fixes them in place and lists every change. |
| `user-level/.claude/agents/tc-ai-architect.md` | Proposes an approach and names where it breaks first. Read-only. |
| `user-level/.claude/agents/tc-ai-researcher.md` | Maps the repo, then the web, and returns a briefing. Read-only. |
| `user-level/.claude/agents/tc-diff-reviewer.md` | Reviews a pasted diff for dead code, duplication, over-engineering and silent behaviour changes. Read-only. |
| `user-level/.claude/agents/tc-security-auditor.md` | A Supabase audit: RLS gaps, exposed keys, risky configuration. Read-only. Needs Supabase's own two skills. |

On the machine this was cut on, all of these are already in `~/.claude/`, identical. There the
folder is a copy for another machine, and nothing needs installing.

**Every custom skill and agent carries a prefix.** `sp-` is written for these projects; `tc-` is
copied from the Turing College course. Supabase's own skills (`supabase`,
`supabase-postgres-best-practices`) keep their names and are never edited.

**A shape to fill in.** The structure travels; the content is the new project's.

| File | What to do with it |
|---|---|
| `docs/README.md` | Keep the Purpose, the Summary and the question headings. Rewrite the rows. |
| `docs/status.md` | Keep the parts: Purpose, Summary, *Where things stand*, *Open*, *Not verified*, *Recent work*. The present only. |
| `docs/decisions/README.md` | Keep the opening. `process.md` and `code.md` are listed; the rest is empty. |
| `docs/plans/README.md` | Keep the plan-folder layout and the never-deleted rule. The table is empty. |
| `docs/screenshots/README.md` | Keep the naming rule and the *tell* rule. The table is empty. |
| `docs/glossary.md` | Arrives nearly empty. *The record* is filled in; the rest waits for words explained twice. |

**Code to adapt.** The method is the point; the names and paths are not. Each opens with the
three-part header, so its `CONFIGURE` values are named at the top.

| File | What to do with it |
|---|---|
| `scripts/links.test.mjs` | Asserts every `file.md#anchor` pointer resolves to a real heading. Set the skip list and the pointer floor. |
| `scripts/contrast.test.mjs` | Reads colour tokens out of the stylesheet and asserts WCAG AA. The `CONFIGURE` block and the `PAIRS` / `FILLS` / `EXEMPT` lists are this project's to write. |
| `scripts/motion.test.mjs` | Keep only if this project settles on a small fixed set of durations and one curve. The last two tests are worth keeping in any app with a dialog. |
| `scripts/shoot.mjs` | The browser pass as a tool: a production server and a sealed headless Chrome, each on a checked port, each killed by its own process id. Set the Chrome path and the serve command. |
| `scripts/throwaway-ports.test.mjs` | Proves `shoot.mjs` refuses a port somebody else is answering on. Runs as-is; opens no browser. Passed on 2026-10-01. |

**Conditional.** Keep only if the new project matches; otherwise delete.

| File | When to keep it |
|---|---|
| `docs/reference/nextjs.md` | The project is on Next.js 16. It is a pinned index naming the official page per topic. On another stack, build the equivalent: the transferable idea is the pinned index. |
| `scripts/bundler-resolve.mjs` | The project is TypeScript with a path alias or extensionless imports, and its checks import app modules. |
| `.claude/skills/tc-supabase-security/SKILL.md`, `docs/reference/supabase-keys-and-jwts.md` | The project uses Supabase. The `tc-security-auditor` agent also needs Supabase's own two skills, which the kit does not carry. |

---

## What was deliberately left behind

Anything that argues about a product rather than about working stays with that product.

- Both projects' brand files, screenshots, plans, and the decision files that argue about their
  subject matter.
- Odyss's `.claude/rules/` files. They are that product's conventions. The kit carries the idea (see
  `process.md`), not the rules.
- The vendored Supabase skills and the deck-building skill. They are installed per project, not
  copied.
- Project-bound scripts: database checks, screenshot drivers, measurement scripts. `shoot.mjs` is the
  reusable half of all of them. The checker that proved Odyss's comment sweep changed no code was
  never committed, so it is described in `code.md`, not shipped.

## The one thing the kit does not carry

**`CLAUDE.md` itself.** The skills and the READMEs point at it, so the new project has to have one.
But its contents are the new project's rules, and copying another project's rules in is how a rules
file ends up asserting things the code does not do. The transfer prompt lists the sections it must
contain, and which entries in `process.md` and `code.md` argue for each.
