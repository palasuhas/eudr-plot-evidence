<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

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
