# Decisions

**Purpose.** A rule with no reason gets worked around the first time it is inconvenient. This folder
keeps the reason for every rule in `CLAUDE.md`, so that anyone about to break one can first read
what it protects and what it cost to choose it.

**Summary.**

- Every entry says three things: **the decision, the reason, and what it cost.** Its **Decision.**
  paragraph is written for a non-developer.
- The rules themselves live in [`../../CLAUDE.md`](../../CLAUDE.md), and in `../../.claude/rules/`
  once there are enough of them, with no argument attached. This folder is the argument.
- A reversed decision leaves a short stub naming what replaced it, and its argument moves to
  `../archive/decisions.md`, created with the first reversal, so the live files hold live rules
  only.
- **Headings are load-bearing.** Code comments across the app point at them by name. Rewrite a body
  freely; rename a heading only on purpose, and `scripts/links.test.mjs` will catch a broken one.

New entries are appended. Words this project uses in a particular way are defined once in
[`../glossary.md`](../glossary.md).

Where this project changed one of the kit's rules, the reason is in the kit's install record,
[`../archive/claude-context-kit-2026-11-02/installation.md`](../archive/claude-context-kit-2026-11-02/installation.md).

## Working and building

How the work itself is run, and how code proves what it claims.

| File | What is in it |
|---|---|
| [`process.md`](process.md) | How sessions work, what gets written down, what is never touched, and who approves a convention |
| [`code.md`](code.md) | What the code may look like, how a check proves anything, comments that say why, and where facts come from |

## The product, its data and its screens

| File | What is in it |
|---|---|
| [`screens.md`](screens.md) | How layers on a screen are told apart in light and dark mode |

The product's decisions so far (Deforest Lens as the capstone, its v1 scope, the GFW API parked, a v1 that
stored nothing, reversed on 2026-11-15 for saved plots on Neon) are kept in the atlas's Deforest Lens project
section, linked from [`../status.md`](../status.md).
The reasons for the scaffold's choices sit in [`../plans/2-scaffold/scaffold.md`](../plans/2-scaffold/scaffold.md),
approved 2026-11-13; those of the foundation in [`../plans/1-foundation/foundation.md`](../plans/1-foundation/foundation.md),
superseded on 2026-11-15 by [`../plans/4-finish/finish.md`](../plans/4-finish/finish.md), which builds its design for Deforest Lens.
