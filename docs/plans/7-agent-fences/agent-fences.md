# Plan 7: stronger fences for the coding agent

*Written 2026-11-18. Not approved as a whole. Tasks: [`agent-fences-tasks.md`](agent-fences-tasks.md).
Nothing here is repeated there.*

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
  commit made directly on `main`, and a check on GitHub raises an alarm if one still arrives.
- **The agent gets a smaller GitHub key** (owner, P7D-2). Today it holds the owner's own login,
  with the right to change the repository's settings, so it could remove any GitHub rule itself.
- **The key box is measured first** (owner, P7D-3). Whether the agent may read `.env.local` is
  decided after the trial, and after plan 4's unattended runs are over.
- **A4 needs nothing, and A5 is plan 4's.** This plan adds only a check that the launch key is gone.

## What the owner decided

This section records the three choices the owner made in the question panel on 2026-11-18, before
the plan was written. Everything else in the plan is a proposal.

| Id | Question | The owner's choice |
| --- | --- | --- |
| P7D-1 | A1 asks that `main` change only through pull requests. That would stop docs going straight to `main` and the small-session ending. What should GitHub's rule do? | Block only the damage: no force-push, no deletion. Docs and small merges stay. A laptop check refuses a code commit on `main`; a GitHub check raises an alarm. |
| P7D-2 | The agent's GitHub login is the owner's, with admin rights. Should it get a smaller key? | Yes: a key limited to this repository that can push branches and open or merge pull requests, and cannot change settings. The owner creates it. |
| P7D-3 | A3 would stop the agent reading the key box. What should the plan do with it? | Measure first, decide later, once plan 4's runs are finished. |

- The option not taken in P7D-1 was pull requests for everything, docs included.
- The option not taken in P7D-2 was to leave the login as it is.
- The options not taken in P7D-3 were to block it after plan 4, and to leave it out.

## What was found while planning

This section is here because three facts found on 2026-11-18 change what A1 to A5 can achieve, and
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

Two more facts shape the order. In auto mode, Claude Code's own checker allows a push to any
branch, the default one included, and blocks production deploys and force-pushes by default. And a
deny rule in the project's settings file beats an allow rule anywhere else.

## The shape

This section says what gets built and why the pieces fit. It concludes that each forbidden action
gets the strongest fence that does not break today's way of working, and that two of them become
real locks.

The three kinds of fence are `agent-access.md`'s: a **promise** is a rule the agent reads, a
**gate** is a check before the action, and a **lock** is a missing key.

| Action | Today | After this plan |
| --- | --- | --- |
| Force-push to `main`, or delete it | Promise and gate | Lock: GitHub refuses, and the agent's key cannot remove the rule |
| Change the repository's settings or CI files | Nothing | Lock: the agent's key lacks the right |
| Commit code directly on `main` | Promise and gate | Gate: a commit check on the laptop. Alarm: a check on GitHub |
| Deploy to the live site, change Vercel's keys | Promise and gate | Gate that holds in every mode: deny rules. A lock is open question 5 |
| Read the key box | Promise | Measured, then the owner's decision (P7D-3) |
| Write to the real database | Lock | Lock, with a check that the launch key is gone |

- **The laptop's fences live in one checked-in file,** `.claude/settings.json`. Every session and
  every worktree of the repo reads it, and a change to it shows in a diff. The owner's own settings
  file is not touched.
- **The commit check is git's own hook,** not a Claude Code rule. A hook runs however the commit is
  made, by any tool or script. It lets a squash-merge through, since that is how a small session
  ends, and it refuses a plain code commit on `main`.
- **The alarm exists because a laptop check can be skipped.** GitHub cannot tell a squash-merge from
  a direct commit, so the alarm reports; it does not refuse.
- **One list says what a doc is.** The commit check and the alarm read the same file, so they
  cannot disagree.
- **The smaller key is what turns GitHub's rule into a lock.** It is a token for this repository
  with the rights to push and to work with pull requests, and without the rights to change
  settings or CI files. It only locks if the owner's full login also leaves the command line, which
  is open question 4.

## The order

This section says why the tasks run in the order they do. It concludes: measure, then the laptop,
then GitHub, then the owner's decisions that wait for plan 4.

1. **The trial comes first,** because every later task leans on what a rule really stops. It
   changes a settings file that every worktree shares, so it waits until no unattended run is
   active.
2. **The laptop's fences come next.** They need no account work and can be undone by reverting a
   commit.
3. **The alarm lands before the smaller key.** The key cannot push a CI file, so after the swap
   only the owner could add the alarm.
4. **GitHub's rule and the key are the owner's,** each walked through in small chunks.
5. **The key box waits** for the trial and for plan 4.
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
- **The owner's other projects,** except where open question 4 touches them.
- **The app's own AI feature.** It is a different thing from a coding agent.

## Open questions

This section holds what is unsettled. Each is the owner's to answer, and each names the task that
waits for it.

1. **Does GitHub offer the rule on this private repository without a paid plan?** Not checked. If
   GitHub asks for an upgrade, the choices are to pay, to make the repository public, or to drop
   task 5. (Task 5.)
2. **What counts as a doc?** Proposed: everything under `docs/`, every `.md` file, and `samples/`.
   `CLAUDE.md` and the skills under `.claude/` are `.md` files and so would count. (Tasks 3 and 4.)
3. **Should the alarm fire on a small session's squash-merge?** That merge puts code on `main`
   without a pull request, by design. Proposed: yes, as a notice that lists the files, so every
   such arrival is in one place. (Task 4.)
4. **Does the owner's full GitHub login leave the laptop's command line?** The smaller key only
   locks if it does: otherwise the agent can use the full login that `gh` and Git's credential
   store still hold. Those are shared with the owner's other projects, so either the token covers
   those repositories too, or they change as well. (Task 6.)
5. **Should the `vercel` tool stay signed in on the laptop?** Deny rules make a gate. Signing out
   would make a lock. What sessions use the tool for was not surveyed. (Task 2.)
6. **Who may change the fence file?** Claude Code treats `.claude/` as protected: a write asks
   first in an asking mode and goes to the checker in auto mode. A deny rule on editing the file
   would stop the edit tools, not a script. Is the prompt enough? (Task 2.)
7. **May the agent read the key box?** P7D-3: after the trial. (Task 7.)
8. **How long does the smaller key live?** A token expires. Proposed: 90 days, renewed by the
   owner. (Task 6.)

## Not read, not verified

- **Nothing was tried in a live session.** The rule forms in the task list come from the
  documentation and are untested. Task 1 exists for this.
- **Read by a subagent only:** that the sandbox is missing on Windows outside WSL2, what auto
  mode's checker blocks by default, and how settings reach worktrees and subagents. The claims
  about deny rules, scripts and hooks were found on the permissions page itself.
- **Not confirmed in the documentation:** whether a deny rule or a hook holds in the mode that
  skips all prompts, and whether a Bash rule also covers the PowerShell tool.
- **Which login `git push` uses.** The credential helper is Git Credential Manager; the account it
  stores was not read.
- **How production deploys start.** `vercel.json` turns Git deploys on. Whether a push to `main`
  deploys the live site was not checked.
