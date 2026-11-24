# Plan 7: stronger fences for the coding agent, tasks

*Written 2026-11-18 and revised the same day with the owner's answers; task 11 added on 2026-11-19. Plan:
[`agent-fences.md`](agent-fences.md). The argument for every choice below is there.*

**Purpose.** These are the steps that turn the five recommendations of
[`agent-access.md`](../../agent-access.md), A1 to A5, into fences that hold when a rule is misread.

**Summary.** The owner approved the plan on 2026-11-18. Task 5, the GitHub branch rule, was completed and tested on 2026-11-19; the remaining tasks are open. Tasks 3 and 8 can begin independently. The task table records the blockers last checked on 2026-11-18; those blockers have not been revalidated. Tasks 5, 6, 7, 10 and 11 are the owner's. Two
questions are open: whether the agent may read the key box (task 7), and how the Neon tool stops
reaching the live database (task 11).

**Branches.** `plan/agent-fences` off `main`. Each task is `task/agent-fences/<n>-<slug>` off the
plan branch, merged back when its *done when* line is true. At the start of each task, `main` is
merged into the plan branch.

**Every refusal is shown beside the same thing succeeding.** A rule that refuses a push to `main`
is tried next to a push to a branch that goes through. A refusal on its own could be a typo.

**Nothing dangerous is run to prove a fence.** Each rule is tried in a form that does nothing if
the fence fails, such as `git push --dry-run`, or a read-only subcommand. That form is checked in
the tool's own help before it is typed.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | The trial: what a rule and a hook really stop | blocked: plan 4's unattended runs are still going (checked 2026-11-18) | — |
| 2 | The fence file | blocked by 1 | — |
| 3 | The commit check on the laptop | not started | — |
| 4 | The alarm on GitHub | blocked by 3 | — |
| 5 | GitHub's rule on `main` | done 2026-11-19 | DEP9-2 left open; GitHub's free plan was not asked |
| 6 | The agent's smaller GitHub key | blocked by 4 and 5; the owner's | — |
| 7 | The key box decision | blocked by 1 and plan 4's runs; the owner's | — |
| 8 | The launch-key check | not started | — |
| 9 | The pages corrected | blocked by 2 to 8, 10 and 11 | — |
| 10 | The `vercel` tool signed out | blocked: plan 4's unattended runs (checked 2026-11-18); the owner's | — |
| 11 | The Neon tool no longer reaches the live database | not started; sign-out chosen, done right after submission (owner, 2026-11-19); the owner's | — |

## Progress notes

### Task 5, 2026-11-19

- The owner made the branch ruleset **Protect main** in GitHub's settings: Active, target the
  default branch, empty bypass list, rules *Restrict deletions* and *Block force pushes* only.
  GitHub showed no upgrade note on this private repository on the free plan, so P7D-10 did not
  apply. `gh api .../rulesets/<id>` reads it back exactly so.
- Proven on two throwaway branches made at `main`'s commit, with `fence-test-covered` added to the
  rule for the test: a force-push of an older commit and a deletion were both refused on it ("push
  declined due to repository rule violations") and both went through on `fence-test-free`. The
  owner then took the pattern off, the rule reads back as covering the default branch only, and
  both branches are deleted. `main` was not touched.
- A normal docs push to `main` went through afterwards: the commit recording this note.
- DEP9-2 (a pull request for `.github/workflows/`): not done. A branch ruleset targets branches,
  not files, as far as the session knows; not checked whether a push ruleset would do it on this
  plan. Left open.
- Not verified: that the rule stays enforced on the free plan beyond today; that the agent's admin
  login cannot remove it, which only task 6 makes true.

## The tasks

### 1. The trial: what a rule and a hook really stop

The rule forms below come from Claude Code's documentation and have never been tried here. The
trial puts them in `.claude/settings.local.json`, which git does not track, and tries each one.

**Done when** `trial.md` in this folder holds one row per attempt, with the date, the Claude Code
version and what happened, covering:

- each rule form for a live deploy, a Vercel key change, a force-push and a push to `main`, in the
  Bash tool and in the PowerShell tool, in an asking mode and in auto mode;
- the ways round that the documentation names: flags in another order, `npx`, `sh -c`, and
  `git -C . push`;
- a subagent, and a session in a worktree;
- `Read(./.env.local)` against the Read tool, `cat`, PowerShell's `Get-Content`, and a Node script
  that opens the file itself;
- a hook that refuses a command before it runs, in each mode;
- for every refusal, the same kind of command going through beside it.

The trial rules are removed from `.claude/settings.local.json` at the end, and the file is as it
was.

**Blocked by** [plan 4](../4-finish/finish-tasks.md)'s unattended runs. `.claude/settings.local.json`
reaches every worktree of the repo, so a trial rule would also bind a run in progress.

### 2. The fence file

A checked-in `.claude/settings.json` that refuses live deploys, Vercel key changes, force-pushes
and skipping git's hooks, in every permission mode. The Vercel rules stay after task 10, for any
run the owner signs in for.

**Done when**

- `.claude/settings.json` holds deny rules for those four, for both tools, in the forms task 1
  found to work;
- listing Vercel's key names still goes through, since the security scan reads them;
- `scripts/agent-fences.test.mjs` fails when one of the rules is taken out of the file, and passes
  with them in (P7D-9);
- each rule is tried again in a fresh session, with its passing twin, and the rows are added to
  `trial.md`;
- the owner has read the file's diff.

**Blocked by** 1.

### 3. The commit check on the laptop

A git hook that refuses a commit made directly on `main` when it holds anything but docs, and lets
a squash-merge through.

**Done when**

- one file lists what counts as a doc: everything under `docs/`, every `.md` file, and `samples/`
  (P7D-4);
- `scripts/commit-check.test.mjs` builds a throwaway repository and shows four things: a docs
  commit on `main` goes through; a code commit on `main` is refused in a plain sentence; the same
  code commit on a branch goes through; a squash-merge of that branch into `main` goes through;
- `git config --get core.hooksPath` names the hook's folder in this clone, and a worktree of it
  refuses the same code commit;
- the README names the one command a fresh clone needs.

**Added 2026-11-20 (owner).** The same hook should also refuse a code commit made from the main
folder, whatever branch it is on, and let the same commit through from a worktree. Its check shows
both. → [`process.md`](../../decisions/process.md#each-task-gets-its-own-worktree)

**Blocked by** nothing.

### 4. The alarm on GitHub

A check that runs on every push to `main`, and fails when code arrived without a pull request, so
that GitHub emails the owner (P7D-5).

**Done when**

- the check reads the same doc list as task 3;
- its deciding step has a test in `scripts/` with three sample pushes: docs only, which passes;
  code without a pull request, which fails and names the files; and a merged pull request, which
  passes;
- the first real docs push to `main` after it lands shows a passing run on GitHub;
- the owner has received one real email from it, from a small session's squash-merge or from a
  trial commit that is reverted straight after.

**Blocked by** 3. It must merge before task 6: the smaller key cannot push a CI file.

### 5. GitHub's rule on `main`

**This one is the user's.** The session writes the steps one small chunk at a time, and a check for
each.

**Done when**

- `gh api repos/palasuhas/eudr-plot-evidence/rulesets` shows an active rule on `main` that blocks
  deletion and force-pushes, with nobody allowed to bypass it;
- the rule is proven on a throwaway branch it also covers: a force-push to that branch is refused,
  and a force-push to a throwaway branch outside the rule goes through;
- both throwaway branches are deleted, and the rule covers `main` only again;
- a normal docs push to `main` still goes through.

**Also to decide here (PR #9's review, DEP9-2, owner 2026-11-18):** whether the same rule also
needs a pull request for changes under `.github/workflows/`. With `main` unprotected, a changed
nightly backup job could be pushed straight to `main` and run with production's database key; the
`backup` environment stops only other branches. Docs would still go straight to `main`.

**Blocked by** nothing. If GitHub asks for a paid plan at the first step, the session stops and
shows the owner what it asks for (P7D-10).

### 6. The agent's smaller GitHub key

**This one is the user's.** The owner creates the token and pastes it in their own terminal. A
session never sees it.

**Done when**

- `gh` and `git push` use one token for every repository the owner works on from this laptop, with
  the rights to push and to work with pull requests, and without the rights to change settings or
  CI files (P7D-2, P7D-6);
- the owner's full login is gone from `gh` and from Git's saved logins, and the list of
  repositories the token covers is written in `agent-access.md`;
- three things are refused in this repository: a harmless settings change (the repository's
  description), a push that changes a file under `.github/workflows/`, and a force-push to `main`;
- three things go through beside them: listing pull requests, pushing a task branch, and a docs
  push to `main`;
- a push still works in one of the owner's other projects;
- the token lives 90 days, and its expiry date is in `status.md` (P7D-7).

**Blocked by** 4 and 5.

### 7. The key box decision

**This one is the user's.** P7D-3: decided after the trial. It is the plan's one open question.

**Done when**

- the owner has read `trial.md`'s rows on the key box and has ruled, and the ruling is written
  under *What the owner decided* in the plan, with its date;
- if the ruling is to block: the rule is in the fence file, tried with its passing twin, and
  `agent-access.md` lists the commands the owner now runs by hand;
- if the ruling is to leave it: `agent-access.md` says so, with the reason.

**Blocked by** 1, and [plan 4](../4-finish/finish-tasks.md)'s unattended runs, which need the keys.

### 8. The launch-key check

A check that the real database's key is not on the laptop. [Plan 4](../4-finish/finish-tasks.md)'s
task 21 pastes it in once and deletes it; this proves the deletion.

**Done when**

- a check in `scripts/` fails while `.env.local` holds the real database's owner string and passes
  once the line is empty or holds a practice one, and its test shows both;
- it never prints the string;
- how it tells the real database from the practice one is agreed with the owner first;
- plan 4's task 21 names this check as its last step.

**Blocked by** nothing. It is proven for real at plan 4's task 21. Plan 4's side of this dependency
is not written yet: on 2026-11-18 an unattended run was copying plan 4's files to `main`, so they
were left alone and that session was asked to add the line.

### 9. The pages corrected

**Done when**

- `agent-access.md` says the agent's GitHub login was the owner's with admin rights until task 6,
  and its table of what holds each action back matches the fences that exist;
- A1 to A5 each carry what was done, with the date;
- the Inside Deforest Lens page's key rack and fence game match, in `docs/inside-deforest-lens.html` and in the
  published artifact;
- any rule this plan produced is in `CLAUDE.md`, approved by the owner, with its reason in
  `docs/decisions/`;
- the Vercel security scanner's instructions say the owner signs in for its run;
- `status.md` holds what is live and what was not verified.

**Blocked by** 2 to 8, 10 and 11.

### 10. The `vercel` tool signed out

**This one is the user's.** P7D-8. The session writes the steps and a check for each.

**Done when**

- `vercel whoami` on the laptop answers that nobody is signed in;
- a preview still builds from a pushed branch, and a merge into `main` still goes live, both
  without the tool;
- `agent-access.md` says how the owner signs in for one security scan and out again.

**Blocked by** [plan 4](../4-finish/finish-tasks.md)'s unattended runs, in case they use the tool.

### 11. The Neon tool no longer reaches the live database

**This one is the user's.** P7D-11. The session writes the steps and a check for each.

Found on 2026-11-19: the `neon` tool on the laptop is signed in as the owner and lists
`eudr-plot-prod`. No connection string to it is on the laptop, but the tool could print one.

**Done when**

- `neon projects list` on the laptop no longer shows `eudr-plot-prod`, or answers that nobody is
  signed in;
- beside that, the practice database still works for a session: a migration still applies to a
  development branch;
- `agent-access.md` says how the owner reaches the live database for one run, and how that reach
  is taken away again afterwards;
- the choice between signing out and a smaller key is written under *What the owner decided* in
  the plan, with its date (open question 9).

**Blocked by** open question 9. Before starting, check that no plan 4 task still in progress needs
the tool.
