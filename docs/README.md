# docs

**Purpose.** A question about this project should take one hop to answer: what the rules are, why a
thing is built the way it is, what a body of work was meant to be, or where a number comes from.
This page is that hop, grouped by the question you are asking.

**Summary.**

- **Start with [`status.md`](status.md)**: the live commit, what is open, and what is not verified.
- The rules are in [`../CLAUDE.md`](../CLAUDE.md). The reason for each is in [`decisions/`](decisions/README.md).
- Anything under `archive/` is the record, not the current rule.
- Headings in `decisions/` are link targets for code comments, so rename one only on purpose.

> **This file is a shape, not content.** The questions and their tables are the part that travels
> between projects; every row is this project's to fill in. Delete a row rather than leave it
> pointing at a file that does not exist. A README that lies is worse than a short one.

## "What am I allowed to do?"

The rules and their reasons are kept apart, so the rules stay short enough to read every session.

| | |
|---|---|
| [`../CLAUDE.md`](../CLAUDE.md) | The rules, stated as rules. No reasoning, no exceptions buried in prose. |
| `../.claude/rules/` | The conventions, one file per topic, once `CLAUDE.md` has outgrown them. Loaded with it in every session. *(Delete this row until the folder exists.)* |
| [`decisions/`](decisions/) | Why each rule exists: the decision, the reason, and what it cost. One file per topic, [indexed here](decisions/README.md). |
| [`glossary.md`](glossary.md) | The words this project uses in a particular way. |

## "Why is this built this way?"

Every choice with a cost has a decisions entry. The files in [`decisions/`](decisions/), one row per file, described in this project's own words.

| Looking for | File |
|---|---|
| How sessions work, what gets written down, what is never touched | [`decisions/process.md`](decisions/process.md) |
| What the code may look like, and how a check proves anything | [`decisions/code.md`](decisions/code.md) |
| *(add a row per decision file as it is written)* | |

## "What was this work supposed to be?"

| | |
|---|---|
| [`plans/`](plans/) | One body of work per plan, written before it was built, each in a folder of its own: the plan, its `-tasks.md` task list, and a `questions.md` if building it raised any. Indexed in [`plans/README.md`](plans/README.md). **A plan is never deleted.** |

## "What happened before?"

| | |
|---|---|
| `archive/status.md` | Past sessions, newest first: what each shipped and what it left unmeasured. |
| `archive/decisions.md` | Decisions a later one reversed, kept for the argument. |
| `archive/claude-context-kit-2026-11-02/` | Where this setup came from: the kit's README and transfer prompt. |

*(Link each row once its file exists.)* **Nothing in `archive/` is current.** Read it for the
argument, not for the rule.

## "What does it actually look like?"

| | |
|---|---|
| [`screenshots/`](screenshots/) | The app as built, one folder per body of work. The design is judged against these, not against the mockups. |

## "Where does this number come from?"

| | |
|---|---|
| [`reference/theme-light.md`](reference/theme-light.md), [`reference/theme-dark.md`](reference/theme-dark.md) | Two real applications sampled pixel by pixel, and the rules that fall out. Source material about other apps; it makes no claim about this one. |
| [`reference/type-and-space.md`](reference/type-and-space.md) | Four shipped design systems read out of the live DOM: type scale, leading, tracking, control height, spacing. Same disclaimer. |
| `reference/nextjs.md` | The pinned index of the Next.js docs, naming the page for each topic. Not here yet: it is rebuilt from the docs bundled with the installed version in plan 1, task 2. Until then, read `node_modules/next/dist/docs/`. |
| `reference/` (the rest) | Received material: mockups, specs, example data. The code never touches it. |

---

## Two rules about this folder

The user's own writing and the headings here are both easy to damage and hard to put back.

**A document that is the user's own writing is read in a sweep like any other, and written to in
none.** `CLAUDE.md` names it by its path, so there is no guessing which file that is.
→ [`decisions/process.md#the-users-own-writing-is-off-limits`](decisions/process.md#the-users-own-writing-is-off-limits)

**Headings are load-bearing.** Code comments point into `decisions/` by heading name. Rewrite a body
freely; rename a heading only on purpose. `npm test` runs `scripts/links.test.mjs`, which fails on any
pointer that resolves to no heading.
