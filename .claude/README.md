# Agent skills in this repository

**Purpose.** This repository includes a few public, open-source skills that coding agents use while
working on Deforest Lens. This page credits each one to its authors and links to its source and
licence, so anyone reading or reusing the repository knows where they come from and on what terms.

**Summary.**

- The skills listed below are copied from public sources, each under its authors' licence. A copy
  may be an older version than its source has today. They are not covered by any licence this
  project gives its own code.
- The owner's own skills, commands and agents, and course-derived `tc-` ones, are not published.
  The owner's private kit copies them in for local sessions, and `.gitignore` keeps them out of git.
- To update a public skill, take the newer version from its source, not by editing the copy here.

## Public skills and their sources

Each row names the folder here, where it comes from and its licence. The licence is the one its
source states; where a folder holds its own licence file, that file governs.

| Folder in `.claude/skills/` | Source | Licence |
|---|---|---|
| `deploy-to-vercel` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), `skills/deploy-to-vercel` | MIT |
| `vercel-cli-with-tokens` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), `skills/vercel-cli-with-tokens` | MIT |
| `vercel-composition-patterns` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), `skills/composition-patterns` | MIT |
| `vercel-optimize` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), `skills/vercel-optimize` | MIT |
| `vercel-react-best-practices` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), `skills/react-best-practices` | MIT |
| `vercel-react-view-transitions` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), `skills/react-view-transitions` | MIT |
| `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), `skills/web-design-guidelines` | MIT |
| `writing-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), `skills/writing-guidelines` | MIT |
| `design-doc-mermaid` | [SpillwaveSolutions/design-doc-mermaid](https://github.com/SpillwaveSolutions/design-doc-mermaid) | MIT |
| `senior-backend` | [alirezarezvani/claude-skills](https://github.com/alirezarezvani/claude-skills), copied from `engineering-team/senior-backend`, now `engineering-team/skills/senior-backend` | MIT, in its `LICENSE` |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills), `skills/frontend-design` | Apache-2.0, in its `LICENSE.txt` |

The Vercel skills' licence is stated in that repository's README. The `design-doc-mermaid` licence is
stated in its own README. `senior-backend`'s licence file, with its copyright line, is copied from
its repository.

## What stays local

These paths are ignored by rules in `.gitignore`, so a session can use them without them reaching
GitHub. A fresh clone does not have them until the owner's kit is synced into it.

- `.claude/skills/sp-*/`, `.claude/commands/sp-*.md` and `.claude/agents/sp-*.md`: the owner's own.
- `.claude/skills/screenshot-to-doc/` and `.claude/agents/slop-checker.md`: the owner's own, without
  the `sp-` prefix.
- `.claude/skills/tc-*/`, `.claude/commands/tc-*.md` and `.claude/agents/tc-*.md`: derived from
  course material, not ours to publish.

`settings.json` only switches on plugins by name; it holds none of their code.
