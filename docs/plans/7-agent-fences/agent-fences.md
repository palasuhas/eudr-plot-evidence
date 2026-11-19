# Plan 7: stronger fences for the coding agent

*Written 2026-11-18 and revised the same day with the owner's answers. Approved by the owner on 2026-11-18. Task 11 was added on 2026-11-19 (P7D-11).
Tasks: [`agent-fences-tasks.md`](agent-fences-tasks.md). Nothing here is repeated there.*

**Purpose.** A coding agent works on this project from the owner's laptop, signed in as the owner.
[`agent-access.md`](../../agent-access.md) found that most things the project's rules forbid, such
as putting code straight on `main` or deploying to the live site, are held back only by a rule the
agent reads and a prompt the owner answers. This plan builds the five recommendations of that page,
A1 to A5, so that a misread rule or a careless yes can no longer reach the live site, the history of
`main` or the real database.

**Summary.**

- **Measure before building.** What a deny rule and a hook really stop on this laptop has only been
  read in the documentation, never tried. The first task tries each one in a harmless form.
- **`main` keeps its habits and loses its dangers** (owner, P7D-1). GitHub refuses a force-push to
  `main` and deleting it. Docs and small merges go on as today. A check on the laptop refuses a code
  commit made directly on `main`, and a check on GitHub fails and emails the owner if code still
  arrives without a pull request.
- **The agent loses the owner's two big logins.** It gets one smaller GitHub key for every project
  on the laptop, renewed every 90 days (P7D-2, P7D-6, P7D-7), and the `vercel` tool is signed out
  once plan 4's runs are over (P7D-8).
- **The key box is measured first** (owner, P7D-3). Whether the agent may read `.env.local` is the
  one question still open.
- **A4 needs nothing, and A5 is plan 4's.** This plan adds only a check that the launch key is gone.
- **The Neon tool must stop reaching the live database** (owner, P7D-11, 2026-11-19). It was signed
  in for launch, after this plan was approved, and it opened the one lock the project had.

## What the owner decided

This section records the ten choices the owner made in the question panel on 2026-11-18: three
before the plan was written and seven straight after. An eleventh followed on 2026-11-19, after a
new finding. Everything else in the plan is a proposal.

| Id | Question | The owner's choice |
| --- | --- | --- |
| P7D-1 | A1 asks that `main` change only through pull requests. That would stop docs going straight to `main` and the small-session ending. What should GitHub's rule do? | Block only the damage: no force-push, no deletion. Docs and small merges stay. A laptop check refuses a code commit on `main`; a GitHub check raises an alarm. |
| P7D-2 | The agent's GitHub login is the owner's, with admin rights. Should it get a smaller key? | Yes: a key that can push branches and open or merge pull requests, and cannot change settings. The owner creates it. |
| P7D-3 | A3 would stop the agent reading the key box. What should the plan do with it? | Measure first, decide later, once plan 4's runs are finished. |
| P7D-4 | Which files may still go straight to `main`? | Everything under `docs/`, every `.md` file, and `samples/`. `CLAUDE.md` and the skills count, being `.md` files. The fence file does not. |
| P7D-5 | What should the alarm do when code reaches `main` without a pull request, a small session's squash-merge included? | Fail and email the owner, every time, with the list of files. |
| P7D-6 | The smaller key only locks if the owner's full login leaves the command line, and the owner's other projects share that login. What happens to it? | One small key for all the projects worked on from this laptop. The full login is removed from `gh` and from Git's saved logins. Admin work moves to the browser. |
| P7D-7 | How long does the small key live? | 90 days, renewed by the owner. The expiry date goes in `status.md`. |
| P7D-8 | Should the `vercel` tool stay signed in on the laptop? | No. It is signed out after plan 4's unattended runs. For a security scan the owner signs in for that run, or reads the dashboard. |
| P7D-9 | Should the agent be forbidden to edit the fence file at all? | No. A change goes through a branch, the owner reads it, a test fails if a rule is removed, and the alarm reports one that arrives without a pull request. |
| P7D-10 | What if GitHub asks for a paid plan before it allows a rule on a private repository? | The session stops at that step and shows the owner what GitHub asks for. |
| P7D-11 | Found on 2026-11-19: the Neon tool on the laptop is signed in as the owner and can see the live database. Add it to the plan? | Yes (2026-11-19). The tool must stop reaching the live database when it is not needed. How: signed out, and signed in by the owner for a run that needs it (owner, 2026-11-19, open question 9). Done right after the course submission. |

- Not taken in P7D-1: pull requests for everything, docs included.
- Not taken in P7D-3: block the key box after plan 4, or leave it out.
- Not taken in P7D-4: keeping `CLAUDE.md` and `.claude/` off the list, or allowing `docs/` only.
- Not taken in P7D-5: a quiet notice with no email, or a marker that lets small merges pass
  silently. The marker would be written by the agent, so the alarm could be silenced by what it
  watches.
- Not taken in P7D-6: a small key for Deforest Lens only, with the full login left for the other projects.
- Not taken in P7D-8: staying signed in behind deny rules.
- Not taken in P7D-9: a rule that only the owner edits the file, by hand.

## What was found while planning

This section is here because four facts found on 2026-11-18 change what A1 to A5 can achieve, and
none of them is in `agent-access.md` yet. They are why the plan has more tasks than five.

- **The agent holds the owner's GitHub login.** `gh api user` answers `palasuhas`, and
  `gh repo view` reports the permission `ADMIN` on `palasuhas/eudr-plot-evidence`.
  `agent-access.md` says "a collaborator", which is wrong. An admin can delete a rule, so a GitHub
  rule alone is a gate, not a lock. Task 9 corrects the page.
- **A deny rule on a command is not a wall.** Claude Code's documentation says such a rule
  "isn't a security boundary around the program": it stops the form the agent usually types and
  misses others, such as the same program started through `npx` or `sh -c`. The Bash tool and the
  PowerShell tool need a rule each.
- **A rule against reading a file does not stop a script.** The same documentation says a `Read`
  rule does not apply to "a Python or Node script that opens files itself", and points to the
  sandbox for that. A subagent read that the sandbox does not exist on Windows outside WSL2. So
  A3's claim that the rule would stop `scripts/migrate.mjs` is probably wrong, and the keys would
  stay reachable through any script.
- **A merge into `main` is what puts the app live.** `status.md` records Vercel deploying a merge
  commit to production by itself. So keeping code off `main` also guards the live site, and the
  `vercel` tool is not needed to deploy. Sessions use it only to read, in the Vercel security scan.

Two more facts shape the order. In auto mode, Claude Code's own checker allows a push to any
branch, the default one included, and blocks production deploys and force-pushes by default. And a
deny rule in the project's settings file beats an allow rule anywhere else.

## Found after approval, 2026-11-19

This section is here because one fact changed after the owner approved the plan, and the plan as
approved did not cover it. It concludes that the real database is no longer behind a lock, and
that task 11 puts the lock back.

- **The Neon tool is signed in as the owner.** `neon me` answers with the owner's account, and
  `neon projects list` shows `eudr-plot-prod` beside `eudr-plot-dev`. The tool has a command that
  prints a connection string. It was not run against production.
- **The launch key itself is gone.** `.env.local` holds no `OWNER_DATABASE_URL` (key names read on
  2026-11-19, values not), as [plan 4](../4-finish/finish-tasks.md) records.
- **So "Write to the real database: Lock" in the table below was true when written and is not
  true today.** Today a promise and a gate hold it back, like most other things.

## The shape

This section says what gets built and why the pieces fit. It concludes that each forbidden action
gets the strongest fence that does not break today's way of working, and that three of them become
real locks.

The three kinds of fence are `agent-access.md`'s: a **promise** is a rule the agent reads, a
**gate** is a check before the action, and a **lock** is a missing key.

| Action | Today | After this plan |
| --- | --- | --- |
| Force-push to `main`, or delete it | Promise and gate | Lock: GitHub refuses, and the agent's key cannot remove the rule |
| Change the repository's settings or CI files | Nothing | Lock: the agent's key lacks the right |
| Deploy with the `vercel` tool, change Vercel's keys | Promise and gate | Lock: the tool is signed out. Deny rules cover the time before, and any run the owner signs in for |
| Commit code directly on `main`, which also puts it live | Promise and gate | Gate: a commit check on the laptop. Alarm: GitHub fails and emails the owner |
| Read the key box | Promise | Measured, then the owner's decision (P7D-3) |
| Write to the real database | Lock when this was written; a promise and a gate since 2026-11-19 | Lock again: the Neon tool no longer reaches it (task 11), with a check that the launch key is gone |

- **The laptop's fences live in one checked-in file,** `.claude/settings.json`. Every session and
  every worktree of the repo reads it, and a change to it shows in a diff. The owner's own settings
  file is not touched.
- **The commit check is git's own hook,** not a Claude Code rule. A hook runs however the commit is
  made, by any tool or script. It lets a squash-merge through, since that is how a small session
  ends, and it refuses a plain code commit on `main`.
- **The alarm exists because a laptop check can be skipped.** GitHub cannot tell a squash-merge from
  a direct commit, so the alarm cannot refuse. It fails and emails instead, small merges included
  (P7D-5).
- **One list says what a doc is** (P7D-4). The commit check and the alarm read the same file, so
  they cannot disagree.
- **The smaller key is what turns GitHub's rule into a lock.** It is a token with the rights to
  push and to work with pull requests, and without the rights to change settings or CI files. It
  covers every project on the laptop, because the full login has to leave the command line for the
  lock to be real (P7D-6).
- **The fence file is guarded by the fences themselves** (P7D-9). It is not a doc, so it reaches
  `main` only through a branch, and the alarm reports it otherwise.

## The order

This section says why the tasks run in the order they do. It concludes: measure, then the laptop,
then GitHub, then what waits for plan 4.

1. **The trial comes first,** because every later task leans on what a rule really stops. It
   changes a settings file that every worktree shares, so it waits until no unattended run is
   active.
2. **The laptop's fences come next.** They need no account work and can be undone by reverting a
   commit.
3. **The alarm lands before the smaller key.** The key cannot push a CI file, so after the swap
   only the owner could add the alarm.
4. **GitHub's rule and the key are the owner's,** each walked through in small chunks.
5. **The key box, the `vercel` sign-out and the Neon tool wait** for plan 4's work, which may need
   all three.
6. **The pages are corrected last,** once the fences are real.

## Deliberately not in this plan

This section lists what was left out, so nobody assumes it is coming.

- **A4, the practice database's owner key.** Checked, no action. It opens only the practice
  database, and plan 4's migrations need it.
- **Pull requests for every change.** The owner chose against it (P7D-1).
- **Deleting the launch key.** That is [plan 4](../4-finish/finish.md)'s task 21. This plan only
  checks that it happened.
- **The sandbox.** It would stop a script reading the key box, but it needs WSL2 on Windows, which
  is a change to how the owner works.
- **Machine-wide managed settings.** They cannot be overridden by a session, but each change would
  need the owner to edit a system file. Worth a look if the checked-in file proves too easy to
  change.
- **Fences inside the owner's other projects.** They get the smaller GitHub key (P7D-6) and nothing
  else from this plan.
- **The app's own AI feature.** It is a different thing from a coding agent.

## Open questions

This section holds what is unsettled. Two questions are left; seven were answered by the
owner on 2026-11-18 and are kept here so the numbering in older notes still means something.

1. Does GitHub offer the rule on this private repository without a paid plan? **Still not checked;
   what to do if it does not is settled: P7D-10.**
2. What counts as a doc? **Answered: P7D-4.**
3. Should the alarm fire on a small session's squash-merge? **Answered: P7D-5.**
4. Does the owner's full GitHub login leave the laptop's command line? **Answered: P7D-6.**
5. Should the `vercel` tool stay signed in on the laptop? **Answered: P7D-8.**
6. Who may change the fence file? **Answered: P7D-9.**
7. **May the agent read the key box?** Open. P7D-3 says to decide after the trial and after plan
   4's runs. (Task 7.)
8. How long does the smaller key live? **Answered: P7D-7.**
9. How does the Neon tool stop reaching the live database? **Answered: signed out (P7D-11,
   2026-11-19).** Not taken: a key limited to the practice project, which the tool offers
   (`neon api-keys create --project-id`) but nobody tried.

## Not read, not verified

- **Nothing was tried in a live session.** The rule forms in the task list come from the
  documentation and are untested. Task 1 exists for this.
- **Read by a subagent only:** that the sandbox is missing on Windows outside WSL2, what auto
  mode's checker blocks by default, and how settings reach worktrees and subagents. The claims
  about deny rules, scripts and hooks were found on the permissions page itself.
- **Not confirmed in the documentation:** whether a deny rule or a hook holds in the mode that
  skips all prompts, and whether a Bash rule also covers the PowerShell tool.
- **Whether the Neon tool would hand out a working connection string to the live database.** It
  was not tried.
- **Which login `git push` uses.** The credential helper is Git Credential Manager; the account it
  stores was not read.
- **That a merge into `main` goes live** rests on one line of `status.md`. It was not checked in
  Vercel, and GitHub's list of deployments came back empty.
- **Whether GitHub emails the owner about a failed check.** That depends on the owner's notice
  settings, which were not read.
- **What plan 4's runs use the `vercel` tool for,** if anything. Only the security scan's use was
  found.
