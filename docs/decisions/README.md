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
  [`../archive/decisions.md`](../archive/decisions.md), so the live files hold live rules only.
- **Headings are load-bearing.** Code comments across the app point at them by name. Rewrite a body
  freely; rename a heading only on purpose, and `scripts/links.test.mjs` will catch a broken one.

New entries are appended. Words this project uses in a particular way are defined once in
[`../glossary.md`](../glossary.md).

> **This file is a shape.** The two files below arrive from the kit and are already true. Add one
> row per decision file as this project writes it, grouped under headings that suit this project.
> The two empty groups are a starting shape, not a requirement.

## Working and building

How the work itself is run, and how code proves what it claims.

| File | What is in it |
|---|---|
| [`process.md`](process.md) | How sessions work, what gets written down, what is never touched, and who approves a convention |
| [`code.md`](code.md) | What the code may look like, how a check proves anything, comments that say why, and where facts come from |

## The product and its data

| File | What is in it |
|---|---|
| | |

## What is on the screen

| File | What is in it |
|---|---|
| | |
