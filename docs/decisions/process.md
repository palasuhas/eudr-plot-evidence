# Process and the record

**Purpose.** A project like this is built by working sessions, sometimes several at once in one
checkout, and each one has to leave the project safe to pick up again. This file says why sessions
work the way they do: what they write down, what they may never touch, and when work is finished.
Every entry was learned by getting it wrong once, on a previous project. Each is carried here because
the mistake was about working, not about that project's subject matter.

**Summary.**

- Some things are never touched: the user's own writing, and the user's browser windows.
- Some steps wait for the user: applying a database change, and approving a convention.
- Plans are kept forever, and each task records what it did not check before it merges.
- Docs are written to be read: why first, in plain words.

Every entry is the same three things: **the decision, the reason, and what it cost.** Its
**Decision.** paragraph is written for a non-developer. Append new ones as this project learns its
own. The rules themselves belong in [`../../AGENTS.md`](../../AGENTS.md) under *Hard constraints*,
*Working with me*, *Workflow* and *Concluding a session*.

---

## The user's own writing is off limits

**Decision.** A document that is the user's own account of their own work (a reflection, a journal,
a submission write-up) is theirs, and no session ever writes in it. Not a typo, a stale fact, a
heading or a blank line, and not a draft offered for the user to rewrite. It is read like any other
document, and when it is stale, saying so is the entire deliverable. `CLAUDE.md` names the file by
its path.

**Why.** An agent asked to "update docs and include the learnings" appended a section to such a
file in the user's first person, marked as a draft for them to rewrite. Marking it did not make it
right. The learnings already had a home: these files and the status document.

**The repair.** The first fix kept a clause, *unless the request names it*, and that clause is the
door the mistake walked through: an agent read "update docs and include the learnings" as naming the
file. A rule with a condition is a rule an agent gets to interpret, and this one must leave nothing
to interpret. So it moved into *Hard constraints*, phrased like the browser rule for the same reason:
some rules are not worth being clever about. No mode, skill, agent, sweep or instruction overrides
it, including a later instruction in the same session.

**The rule names a path, not a nickname.** Learned 2026-09-23. When a sprint ended, its reflection
was archived, and the next sprint's reflection took the old name because the submission brief looks
for it. The user's shorthand "reflection.md" moved with the name. A rule written against the name
would have refused the user's own request to add to the new file. Written against the path, it
followed the archived file and collided with nothing.

**A dictated document is a different file with a different rule.** A reflection the user dictates
is written to on request, verbatim: minor grammar fixes and nothing else. No paraphrase, no
tightening, no invented headings, and never an agent's prose in the user's voice. Confusing the two
files, in either direction, is the mistake to avoid.

**One footnote, which stands harder than the original entry.** The `git add -A` half exists because
staging a whole directory swept this file into a commit on day one. Where parallel sessions work one
tree, a directory-wide stage also picks up a peer's uncommitted work. Stage the files you changed.

## A browser window is not yours to close

**Decision.** A session never opens or closes a browser window or tab without being asked. That
includes one it did not open itself, and a tidy-up at the end of a run. Checking the app in a browser
uses a separate, invisible browser of the session's own, closed by the process id it was started
with.

**Why.** A session closed browser windows the user was working in. Nothing in the repo broke; the
tabs did, and a tab is not in version control. There is no undo and no way to know what was in it.

**The cause generalises, which is why the rule is absolute:** a cleanup that identifies its target by
what it looks like instead of by what it started. A pattern-matched kill, a "close all tabs" tidy-up,
an extension driving whatever window is in front: each reaches past what the session opened. A
lazy-mode instinct, a browser-automation skill's default cleanup and a subagent's own judgement all
lose to this rule.

**Cost.** Asking costs one sentence. Guessing wrong costs somebody's afternoon.

**Amended 2026-09-21** by the entry below. The ask stays for anything that can reach a window the
session did not start. A sealed headless instance stops needing one.

## A sealed headless instance needs no asking

**Decision.** A session may start its own invisible browser to check the app without asking each
time, as long as that browser cannot touch anything of the user's. It qualifies only if all five
of these hold:

- **Its own empty profile.** A `--user-data-dir` made for that run, under the session scratchpad or
  a fresh temporary folder, and deleted afterwards. Never the user's own profile.
- **Headless.** `--headless`, so no window appears.
- **No open door it does not need.** A one-shot print or screenshot (`--print-to-pdf`,
  `--screenshot`) opens no debugging channel at all. A browser that is driven uses
  `--remote-debugging-pipe`, or a `--remote-debugging-port` on `127.0.0.1` chosen for that run and
  refused if something already answers there. Never `--remote-allow-origins=*`, never a public
  address.
- **Never attached to a browser it did not start.**
- **Owned, timed and torn down.** The script starts it, keeps the process id the launch returned,
  and sets a time limit. If the browser is still running when the work ends, by success, error or
  timeout, it ends the browser and its child processes by that id (`taskkill /PID <pid> /T /F` on
  Windows), then deletes the profile. A one-shot print that exits by itself has ended itself.

Anything short of all five is not this exception, and the ask applies.

**Why.** The rule above is right about closing windows somebody was working in. But it said *ask, and
wait for the answer* in the same breath as *headless verification runs its own instance*, and the ask
is what got obeyed. So a measurement the rules require, against a server they require to be fresh,
stopped on a question every time. That bought no safety. It bought four tasks landing on a clean
build and a passing suite with nothing rendered, the gap
[`#a-browser-number-is-only-as-fresh-as-the-server-under-it`](#a-browser-number-is-only-as-fresh-as-the-server-under-it)
says no test can cover. A sealed instance cannot reach the user's windows, and asking about it taught
the session to skip the check instead.

**What the five conditions are for:** the difference between a browser and this browser. Its own
profile shares no sign-in, cookie or tab with the user's Chrome; since Chrome 136, Chrome itself
refuses debugging switches on the default profile, because malware was using them to take cookies.
No unneeded door, because any program on the machine can reach a debugging port, while a pipe
reaches only the process that started the browser. Never attaching means the session acts only on
what it started. The teardown by process id matters most: it names the target by what the session
started, the property whose absence caused the original incident. A pattern-matched kill stays
forbidden even for a perfect sealed instance, because the pattern is the bug and the browser never
was. The time limit means a run that hangs still ends.
[`../../scripts/shoot.mjs`](../../scripts/shoot.mjs) meets all five with a port.

**Amended 2026-11-26, at the owner's word, after a look at official guidance,** and carried here
from the context kit (the owner's private agent kit). The rule had four conditions and required a
debugging port. A one-shot PDF print needs none, so the rule could not cover it, and the tools built
for this prefer none: Playwright and ChromeDriver talk to Chrome over a pipe, and Playwright warns
that an exposed control port lets anyone who reaches it take over. So the port became one allowed
way among others, and three conditions were added: delete the profile afterwards, never attach, and
a time limit. Sources: Chrome's blog post *Changes to remote debugging switches to improve
security* (2025-03-17), Playwright's `BrowserType` documentation (a separate profile directory; the
`launchServer` host warning), and Puppeteer's launch options (a temporary profile it deletes, and
start-up timeouts). **Not confirmed:** ChromeDriver's note that pipes are recommended for security
was read only as a summary of its release notes, and whether Chrome deletes the temporary profile it
makes by itself when none is given is unknown, which is why the rule makes and deletes its own.

**The browser-driving MCP tools are outside this.** They drive the user's own Chrome, which is their
purpose, so the rule above covers them, whatever a skill's default cleanup says.

**Cost.** A launch not paired with its teardown can leave a sealed instance running, holding a port
and a few hundred megabytes until noticed. That is a housekeeping cost, and it replaces a cost in
unverified work.

## A migration is written, never pushed

**Decision.** A session may write a change to the database's structure as a file, but only the user
applies it to the database. The session hands over three things: the file, the command, and a check
that proves it worked. In the repo, that is a migration file, and never `supabase db push` or
whatever this stack calls the command that applies one.

**Why.** The project had one database and it was the real one: the hosted project was the
development database, with no local stack. So applying a migration was changing production, and a
migration is the one change a later commit cannot take back. A bad `create table` is a revert. A bad
`drop column` is a restore from a backup.

**What made it a rule rather than a habit.** A task needed one more migration. The user approved
writing it, and the session went straight from *the file exists* to `db push`. The permission layer
refused it as a production deploy, rightly. The gap was not carelessness: an approved decision reads
as an approved action, and those differ when the action is irreversible. Yes to *change the trigger*
is not yes to *change it now, on the live database, unwatched*.

**What the session still owes:** evidence. A runnable check that fails against the schema as it
stands and passes once the migration lands, so the push is verified by something other than the
pusher's optimism. → [`code.md#a-refusal-proves-nothing-without-the-same-operation-succeeding`](code.md#a-refusal-proves-nothing-without-the-same-operation-succeeding)

**Scope.** Every command that writes to the database, not only the push: a reset, an `execute`
against it, a `psql` on the connection string, an `rpc` that performs DDL. Reading is not this rule.
A query against a check that rolls back stays allowed.

**Cost.** A task that needs a migration cannot finish in one session, and its suite is red
meanwhile. That is the point: a red check naming the missing migration is a better handoff than a
green one reached by changing the database while nobody was looking.

**Amended here 2026-11-05.** A session may apply a migration to a Neon development branch; only the
owner applies one to production.
→ [`installation.md`](../archive/claude-context-kit-2026-11-02/installation.md#a-migration-may-be-applied-to-a-development-branch)

## A subagent gets a timer, not an open end

**Decision.** When a session hands work to a helper agent, it says out loud how long the helper may
take, and sets a timer at the same moment. At each interval it checks the helper is alive and what it
is on. At the ceiling it stops the helper and reports what it produced, labelled partial if it is.

**Why.** A review was handed to a background agent and left there. The harness notifies on
completion, but completion is the one outcome that needs no watching. An agent that loops, stalls on
a tool it cannot use, or waits for input nobody will see looks, from outside, exactly like one still
thinking.

**Cost.** The timer is a ceiling, not a poll; tight polling of work the harness already tracks is
waste. The interval makes a hang surface as a sentence instead of silence. A half-finished review
that arrives beats a whole one that never does.

**Amended here 2026-11-06.** The budget is stated in the brief and checked, not enforced: an agent
still making progress gets more time once.
→ [`installation.md`](../archive/claude-context-kit-2026-11-02/installation.md#a-subagents-budget-is-checked-not-enforced)

## A plan document is never deleted

**Decision.** A plan is kept forever. When its work ships, it is marked shipped and left where it
is. A rule that came out of a plan is copied into these files, never moved out of it.

**Why.** The old rule deleted each plan on shipping, for tidiness, which optimised the wrong thing. A
plan alone holds the *before*: what the work was expected to be, in the expected order. Every other
document is written afterwards, so is correct by construction. The plan is the only one that can be
wrong on the record, and the wrong parts are the valuable parts. One plan predicted a sub-line would
simply return under the name at a narrow width; the branch spent three rounds finding it truncates
earlier and wraps instead. Without the plan, that reads as a decision someone made. With it, it reads
as a failed prediction, the only form anyone can learn from.

**Cost.** The tidiness worry was mostly imagined. A shipped plan is stale but not misleading while it
is marked shipped, because nobody reads a plan for the current state.

## A plan and its task list are two documents

**Decision.** A plan is written as two documents in a folder of its own: one arguing what the work
is for, and one listing the tasks. In the repo that is `docs/plans/<name>/`, holding `<name>.md` and
`<name>-tasks.md`. The plan holds the argument: what the work is for, the order, what is deliberately out, the open
questions. The task list holds the work: numbered items, what *done* means for each, and what must
land first. Neither holds the other's half; each links to the other.

**Why.** Early plans carried both, and the halves have opposite lifetimes. A task list is noise from
the day the work ships, and the argument beside it, still read a fortnight later, is buried under it.
Their readers differ too: the task list is read while building, one item at a time; the plan before
and after, to ask what the work was supposed to be. One document served the second reader badly to
serve the first.

**It has a second job.** The branch rule below makes one sub-branch per numbered task, so the split
is no longer only about reading.

**The folder came later**, on two projects independently (2026-09-16 and 2026-09-21), for two
reasons:

- Flat, four plans are eight files in one alphabetical listing, and it stops reading as *four plans*
  and starts reading as *eight documents*.
- A body of work produces more than its two documents: a measurement, a sketch, a screenshot it
  argues from. A flat folder has nowhere to put them that says which plan they belong to.

**A third document is allowed, and only one thing goes in it.** `questions.md` holds the decisions
nobody said out loud that came up *while the plan was being built*: asked, resolved the safest way,
and written down to be reviewed rather than absorbed. Questions the plan opened with stay in the
plan, beside the road not taken.
→ [`#a-decision-nobody-said-out-loud-was-not-made`](#a-decision-nobody-said-out-loud-was-not-made)

**Sprints and sequences.** A project that works in sprints files each plan folder under its sprint,
`docs/plans/<sprint>/<name>/`, because a flat list stops saying which era a plan belongs to. Plans
that build in a sequence number the folders, never the files: `<sprint>/<n>-<name>/<name>.md`. A
listing then shows the order, and a pointer at a document still names the document. That sprint gets
a `README.md` holding the order and any cross-plan dependency.

**A move like this cost eighteen files once.** Six plans were pointed at from 18 tracked files, 11 of
them code comments, and every pointer was rewritten in the same commit. That was safe only because
[`../../scripts/links.test.mjs`](../../scripts/links.test.mjs) fails on a pointer that no longer
resolves. Without it, the plans should have stayed where they were.

**Cost.** Two files per plan, and two places describing the same work. The rule against restating
keeps it cheap: the task list says what and when done, never why. Plans written before a layout rule
are not retrofitted; reshaping them later is editing history for tidiness.
→ [`#a-plan-document-is-never-deleted`](#a-plan-document-is-never-deleted)

## A plan gets a branch, and each task a sub-branch

**Decision.** A plan's work happens on its own line of development, and each task on a smaller line
off that one, joined back as the task finishes. So each task can be reviewed, or undone, on its own.
In git: `plan/<name>` off `main`, and `task/<name>/<n>-<slug>` off the plan branch. The plan branch
ends by its size like any other branch.

**Why.** Before, every session opened one branch off `main` for everything. Right for a tweak, wrong
for a plan: seven items on one branch is one diff of seven unrelated changes, which nobody can review
or half-revert. Per-task branches make each task a small merge, and the plan branch becomes one
reviewable body of work against `main`. It also matches how work pauses: a session stops at a task,
not a plan.

**The naming is not decoration.** `plan/v2` and `plan/v2/1-some-task` cannot both exist. Git stores a
branch as a file under `refs/heads/`, so `plan/v2` being a file stops `plan/v2/` being a folder.
Tried and confirmed: *cannot lock ref … `refs/heads/plan/v2` exists*. The `task/` prefix keeps them
apart and still groups a plan's tasks under one name.

**Cost.** More branches, and a merge per task, both cheap. The cost that matters is attention: an
unmerged task branch is invisible in a way a dirty working tree is not. So the task list tracks it,
and an item is done when its branch is merged, not when its code is written.

**Added here 2026-11-05.** `main` is merged into the plan branch at the start of each task.
→ [`installation.md`](../archive/claude-context-kit-2026-11-02/installation.md#a-plan-branch-takes-in-main-at-the-start-of-each-task)

## Each task gets its own worktree

**Decision.** Every task that writes files gets its own copy of the project, a git worktree, with
its own branch and one writing session in it. The main folder stays a clean copy of `main` that
nobody edits. So no session can stage, test or overwrite another's half-finished work. The rule
lives in [`AGENTS.md`](../../AGENTS.md#one-worktree-per-task), because Codex reads only that file
and `CLAUDE.md` already pulls it in (owner, 2026-11-20).

**Why.** Sessions sharing one folder share one set of files and one staging area. On 2026-11-20 the
main folder held 65 uncommitted changes on `main` and sat 23 commits behind GitHub. Neither running
session had made them. 31 files were identical to the tip of some branch, mostly Codex's, and 34
matched none of the twelve branches compared, so nobody could say which were finished, which were stale copies and
which existed nowhere else. Checking the branch at commit time
([`#a-shared-checkout-has-one-head`](#a-shared-checkout-has-one-head)) stops a commit landing on
the wrong branch. It does not stop a test running against a mix of changes that no pull request
contains.

**What a worktree does not fix.** A file every session edits, such as `docs/status.md`, still
clashes, only later, at the merge. So asking the other sessions before editing a shared doc stays.

**The keys file.** A fresh worktree has no `.env.local`, so the app and some checks cannot run
there. A session may copy that file from the main folder into its own worktree, on the laptop,
without opening or printing it (owner, 2026-11-20). The owner still creates every key and pastes
it the first time. Waiting for a hand copy per task would have made the rule too slow to follow.

**Cost.** Each worktree needs its own `npm install` and its own port, and takes disk space. A
written rule binds only an agent that reads it. A guard that refuses a code commit from the main
folder is left to [plan 7's commit check](../plans/7-agent-fences/agent-fences-tasks.md#3-the-commit-check-on-the-laptop)
(owner, 2026-11-20). The 65 changes were saved the same day on the branch
`salvage/codex-main-folder-2026-11-20`, and the main folder was reset to `main`.

## A task's progress is written into its task list, before it merges

**Decision.** Every task list opens with a table showing where each task stands: its status and
what was not checked, with the full record under it. A task's row is filled in as part of the task itself, on
its task branch, so it joins the plan in the merge that closes the task, not afterwards. The task's
own entry further down gains the detail. Neither waits for the end of the session.

**A table, not a paragraph.** The first version, 2026-09-22, said *a done line*, and got exactly what
the rule meant to prevent: five tasks' progress spread through four hundred lines of prose. That
answers *what happened in task 4*, not *where are we*. The second is asked far more often, and a
column answers it at a glance. The rule was amended the same day.

**Why.** An item is done when its branch is merged, which left the question of where anybody reads
that. Not git history: `git log --oneline` on a plan branch says *task 4*, not *task 4 landed, the
policies are forced, and nothing has tested two users against each other yet*. The task list is what
is read while building, so it has to answer *where are we* without a second lookup.

**Writing it on the task branch keeps it honest.** After the merge it is a separate act that can be
skipped, forgotten, or done from memory a day later. On the branch it is in the same diff as the
work, and a task branch whose row is empty is visibly unfinished.

**The unverified column earns its keep.** It is the line read before the plan branch merges. One
task's SQL sat written and unexecuted for an hour, and the task list said so. Another shipped with a
privilege it could not revoke, and the task list says so. A line that only says *done* is a tick.

**A lean table, the record below it.** Added by the owner on 2026-11-19. Plan 4's table grew cells of
a thousand characters each, and a table that long answers *where are we* no better than the prose it
replaced. The table now has four columns, `# | Task | Status | Not verified`, each cell a short
phrase: the status names where the work is, and *Not verified* names the gap that matters most.
Everything else (what was done, by whom, against which build, every gap) goes word for word under the
table, in a *Progress notes* section with one `### Task <n>: <name>` heading per task. The *Landed*
column went: its contents were the record, and the date fits in the status or the notes.

**Cost.** An edit and a commit per task, in a file already open. The real cost is that the task list
becomes part record, which the two-document split was drawn to avoid. Accepted, because the record is
of the tasks, one row each, and the argument still lives next door.
→ [`#a-plan-and-its-task-list-are-two-documents`](#a-plan-and-its-task-list-are-two-documents),
[`#a-plan-gets-a-branch-and-each-task-a-sub-branch`](#a-plan-gets-a-branch-and-each-task-a-sub-branch)

## Concluding a session splits by size

**Decision.** How a session's work is finished depends on how big it is. There are three endings.

- **Minor** work (a tweak, maintenance, a diff that explains itself) is reviewed in the session that
  wrote it and squash-merged there.
- **Substantial** work (a refactor, a redesign, a page) stops at the pull request, for someone else
  to review.
- **A diff review**, a session spent reading an open request's diff and fixing what it found, merges
  that request.

**Why.** Every branch used to end pushed, with a request open, waiting. A pull request per tweak is a
review ritual with nothing to review, and three open at once hands a sibling session a conflict it
did not earn. Substantial work stops because there *what I did not verify* is worth someone else
reading, and big changes hurt most to unpick. A diff review's fixes are already on that request's
branch: ending it as substantial asks for a second review of a diff reviewed twice, and ending it as
minor squashes that branch onto the main line behind the request's back.

**Cost.** The split is a judgement, not a rule that decides itself. When it is not obvious, ask. What
did not change: code never lands on the main line without a branch of its own, and docs go straight
to it.

## A browser number is only as fresh as the server under it

**Decision.** A number measured in a browser is only trusted if the app was freshly built for it and
served by a process started just for it, and both are shut down afterwards by the process id they
were started with. Four rules, and the first is a definition rather than a restriction.

- **Looking is not measuring.** Open the development server and click around as much as the work
  needs. What is covered here is a *number*: a figure that gets written into a document, reported as
  evidence, or acted on.
- **A number is measured against a fresh production build**, on a server and a browser this run
  started, both torn down by process id. A development server is a different build: unminified CSS,
  development-only framework code, and styles injected by hot reload that production never serves.
- **A number carries the build it came from:** the commit, and the fact that the build was made after
  it. The other rules make a wrong reading rarer. This one makes a wrong reading findable afterwards
  instead of permanent.
- **A throwaway server or browser refuses a port that already answers.** Asking for an isolated port
  is not the same as having one.

**The server is the app's own production server, not necessarily a static one.** Amended 2026-09-22.
The rule first named a throwaway static server over an exported folder. When the app needed a server
of its own (a session cookie needs something serving the page), the export went, and the browser sat
on the app's own production server instead. The reason did not move. It was never the folder or the
server: it is a fresh build and a disposable process killed by its own process id.

**Why: the first incident**, 2026-09-05. A development server running for two days survived a theme
rewrite, two branch switches and a merge. When measured, it served a stylesheet with the new type
sizes and the old label widths. Partly recompiled is far worse than fully stale: plausible enough to
reason about, wrong enough to act on. It showed 170px navigation icons, no padding anywhere, and a
results table 666px down a 900px window against a true 188px. It was reported to the user as a
regression from the merge. It was not: one figure was 478px out.

**Why: the second incident**, 2026-09-16. A crashed run had left a headless Chrome holding a debugging
port. The next verification pass asked for that same port, found something already answering, and
attached to *it*, while the instance it had just spawned failed to bind and died. The pass drove a
browser on another run's profile three times and reported the results as taken on a fresh one.

**This is the part worth keeping.** The numbers were correct: the pages came from this run's own
build on its own server. Only the provenance was wrong. Re-running on a clean port returned identical
values to the last decimal, which is the whole argument for the provenance rule. A claim about *how*
a number was taken is cheap to check, and it was the only thing that turned out to be false. And the
failure was invisible by construction: a headless browser has no window, and it took a process list
to find it, two hours after the work had merged.

**Cost.** A production build per recorded number: a minute or two, and enough friction that the
temptation is to reach for the development server, which is exactly why *looking* is carved out by
name. No test covers the staleness itself. The suite, the typechecker and the linter all pass against
a tree whose served output is a day and a half old, because none of them reads compiled output. What
a check can reach is the port guard, and
[`../../scripts/throwaway-ports.test.mjs`](../../scripts/throwaway-ports.test.mjs) covers it.

### The grep that confirmed the wrong thing

**Decision.** A search that finds nothing in built output proves nothing, until the same search is
shown to find something in a build known to be good.

**Why.** The stale server was diagnosed by comparing class names in the source against the compiled
stylesheet. The first pass reported six present in one and absent from the other. Four were false:
the build escapes special characters in class names, so a plain search reports absent for present.
Two were real and the conclusion survived. That is the uncomfortable part: mostly wrong evidence with
a right answer is exactly the result nobody re-checks.

### A shared checkout has one HEAD

**Decision.** When two sessions share one copy of the project, the branch can change under either of
them. So check which branch you are on when you commit, not when you branched. Stage by hunk when the
tree holds another session's work.

**Why.** Two sessions wrote one tree at once. One committed to the branch it had created, and the
commit landed on the other session's branch, because the current branch had moved underneath it.
Nothing was lost, but in a shared tree the branch a commit lands on is not a thing to assume.

### What the pair of sessions got right

Two sessions told each other not just what they measured but how, and that is what caught both
faults above. Neither shows in a diff. Sessions exchanging only conclusions would have agreed:
neither could question the other's number without the method beside it, and both times the fault was
in the method.

## A decision nobody said out loud was not made

**Decision.** State each decision and its reason in a line or two, in language that assumes no
specialism in this stack. Ask when something is unclear rather than guessing silently. Change the
thing that was asked for, then stop: anything else that looks wrong is named, not fixed.

**Why.** A silent guess is indistinguishable from a decision until it is expensive. The wrongness ends
up buried inside working code and surfaces weeks later as a puzzling behaviour with no author.
Stating it inverts that: a decision you can see is a decision you can veto, and one you cannot see is
one you inherit.

**Plain language is a review mechanism, not a courtesy.** An explanation that only makes sense to
someone who already knows the stack cannot be checked by the person who has to live with the result.

**"Change it and stop" exists because** unasked-for fixes arrive bundled with the asked-for one, and
the bundle is reviewed as a unit. A diff that does two things gets the scrutiny of one thing.

**Cost.** Round trips, and some questions whose answers are obvious in hindsight. Adjacent bugs stay
unfixed until they are raised and approved, so a known-wrong line can survive several sessions. That
is accepted: a slow fix that was chosen beats a fast one that was smuggled in.

## `CLAUDE.md` is rules; this folder is the reasoning

**Decision.** The rules file keeps the rules, and the reasoning behind them lives here. `CLAUDE.md`
states rules with no argument attached. The reasoning (why the rule exists,
what it cost, what was tried first) lives here, one file per topic.

**Why.** A previous rules file reached 583 lines, 428 of them one section where each rule carried a
paragraph of sizes, component names and what was tried first. Its own test is not line count but
*"is this a rule or is it reasoning"*, and by that test most of those paragraphs were rules with
their working shown. The reasoning came out and the rules stayed; it ended that session at 252 lines.

**The part that was wrong.** The detail first went to a separate conventions file rather than into
the decision entries, on the argument that a decision says *why*, in the past tense, and a convention
says *what to do*, in the present. That held for ten days. Then three files stating one rule drifted,
and a review found documentation asserting things the code did not do. Detail belongs with the
decision that produced it: two files, not three.

## `CLAUDE.md`'s conventions live in `.claude/rules/`

**Decision.** Added 2026-09-23. A long rules file is cut to a readable length by moving the detailed
conventions into topic files that load with it every session, so they bind exactly as before. Once
`CLAUDE.md` outgrows one screenful of rules, it keeps the
project, *Working with me*, the hard constraints, the workflow, the endings, correctness and scope.
The conventions move into `.claude/rules/`, one file per topic, and a *Conventions* section in
`CLAUDE.md` becomes an index of them. Each rules file names the decision file that argues for it.

**Why.** The user asked for `CLAUDE.md` at around 300 lines, and it was 510. Claude Code loads every
file in `.claude/rules/` at the start of a session, as it loads `CLAUDE.md`, so a convention binds
exactly as it did. None of them carries a `paths:` scope. A scoped rule loads only when a matching
file is touched, and a convention missing from the one session that needed it is the failure these
files exist to prevent.

This is not the conventions file the entry above reversed. That one held the *reasoning* in a third
place. These hold rules only, and the reasoning stays in `docs/decisions/`: still two kinds of file.

**Cost.** Rules now live in several files instead of one, so a sweep has to read all of them, and the
`sp-update-the-docs` skill names the folder. Pointers at `CLAUDE.md`'s old section still resolve, because
that heading is the index.

## A convention is the user's to approve, and their latest change beats it

**Decision.** Added 2026-09-28. The user approves every convention, and what the user asks for wins
over any convention it collides with. A convention (a file in `.claude/rules/`, or a *Conventions* line in
`CLAUDE.md`) is written or changed only once the user has approved it. When a change the user asks
for or approves collides with a convention, the change wins: it is built, and the convention is
rewritten to match in the same commit, with one line saying so. What is merged to `main` counts as
approved, so a sweep that finds a convention disagreeing with the app corrects the convention. Hard
constraints and *Correctness* keep their own terms.

**Why.** A diff review flagged two changes the user had asked for as breaches of the conventions.
Both were already recorded in the decision files; only the rule files had not caught up. The user did
not remember writing those rules, which had come out of earlier doc sweeps, and did not want to be
asked each time whether the docs should follow an app they had already approved. A rule that
outranks the user's latest request turns every review into a question about the paperwork.

**Cost.**

- A convention binds less. A request can overturn one without anyone arguing for it, so an entry's
  reasoning can be lost with no one noticing. The stub-and-archive rule for reversals still applies,
  and that is what keeps the argument.
- "Merged counts as approved" trusts review. A change that slipped through unreviewed rewrites a rule
  just as easily as one that was argued for.
- A sweep can no longer tighten a convention on its own initiative, only propose it.

## A spoken workflow is a skill, and `CLAUDE.md` keeps its rules

**Decision.** Two things the user says out loud, *"update the docs"* and *conclude the session*, each
start a written procedure the session follows step by step. The procedures are the owner's skills
`sp-update-the-docs` and `sp-conclude-session`, kept local since 2026-11-25 (see
[*The owner's own skills stay local*](#the-owners-own-skills-stay-local)). Every rule stays in `CLAUDE.md`:
the three endings, the docs exception, *ask when it isn't obvious*.

**Why.** Neither fits the line-or-two-and-a-pointer shape a rules file wants, and both are triggered
by something said out loud. A slash command fires when it is typed; a skill is matched against what
was actually said. Skills also nest: concluding a session invokes the sweep as its own step.

**The point is when text is in context.** `CLAUDE.md` loads in every session whether it is needed or
not, and a skill body loads only when its description matches. A skill that fails to fire must not
take a rule with it, so the rule stays in the file that always loads.

**Cost.** A second place for the same words to drift. The skills used to point at anchors here; since the global copies became
the source (see *The repo's skill copies match the global ones*), they no longer link here. The one constraint they do repeat (the user's own document is read, never written)
is repeated deliberately: it is the rule most likely to be reasoned around mid-sweep and the cheapest
to over-state.

**Two things learned writing them.**

- A skill description has to be pushy and list the literal phrases, because the failure mode is a
  skill that does not fire, not one that fires wrongly.
- The commit attribution line is read from the session, never written into the skill. The first
  draft hard-coded it, which would have signed every future commit with one session's model.

**A rules file that delegates to a skill ships the skill in the same commit.** The first pass pointed
`CLAUDE.md` at both and left the skills untracked. A fresh clone would have loaded a rules file
naming two procedures whose 195 lines did not exist, with the fallback text already deleted. The
pointer and the thing it points at are one commit, never two.

## Docs are written to be read

**Decision.** Every live document is written so a person can read it quickly, and the same way.

- A rule is one short declarative sentence in the imperative or the present tense. It states the
  rule, never the reasoning: *"The window never scrolls, at any width."*
- Its argument goes in a decision entry of Decision, Why and Cost. The Why names the concrete thing
  that went wrong once, and what was tried first.
- A rule carries no conditions. When an *unless* comes off, say so.
- One word for one idea, everywhere. Names come in pairs that hold their shape: *origin* and
  *destination*, never *from* and *to*.
- Short sentences in plain words, at most one bold lead phrase per paragraph, a list for separate
  points, and em-dashes rarely.
- What was not verified is written as plainly as what was. Dates are absolute, and commits, pull
  requests and files are linked by path.
- No hedging and no marketing. Second person to the reader is fine; first person is the project
  owner's alone.

Records (shipped plans, `docs/archive/`) keep the words they were written in.

**Why: the structure**, 2026-09-15. Three failures already paid for had one cause: a sentence that
reads like a rule while it is doing something else. The 583-line rules file, the conventions file
that drifted, and the ignore file that stated an intention where a fact belonged
([`#claudemd-is-rules-this-folder-is-the-reasoning`](#claudemd-is-rules-this-folder-is-the-reasoning),
[`#an-ignore-that-lives-in-a-comment-is-not-an-ignore`](#an-ignore-that-lives-in-a-comment-is-not-an-ignore)).
A fixed voice makes the difference visible: a claim that cannot be said as one declarative sentence
is not a rule yet. It is an argument, a description or a hedge, and each has a file of its own.

The condition rule is the sharp one. An *unless* puts the rule and its exception in one sentence, to
be read at the moment the reader most needs the rule and least needs the exception. Stated as its own
rule, the exception costs one line and can be vetoed on its own.

**Why: the readability**, 2026-09-23. The first version of this voice bolded every rule and let
em-dashes carry the second half of a sentence. On the project written most densely that way, the
docs became hard to read: about one bold phrase
every 40 words, an em-dash every 75, and 30-word sentences in the status file. Emphasis on everything
is emphasis on nothing, and a rule a person cannot scan is a rule they skip. A readability pass cut
the live docs from about 108,000 words to 82,000 with no rule or fact dropped. The status file went
from 17,900 words to 1,700, its history moving to the archive as the entry below requires.

**Cost.** The voice bans the two cheapest sentences in documentation: the hedge that covers a claim
nobody checked, and the condition that softens a rule nobody wants to defend. Each becomes either a
verified claim or an admission in *not verified*, and both take longer to write. A heading still
cannot be reworded, because pointers link to it by anchor, so some headings stay long.

**Not verified.** `npm test` checks that every pointer resolves to a heading; no check reads a
sentence. This voice is held by reading it.

## A finding explains itself to the owner

**Decision.** Added 2026-11-13, at the owner's word. A finding from a review, a scan or an audit is
written for someone who does not know the stack. Each one says what the part of the app does, what
would go wrong for a person using it, what to do, and the verdict, in plain words. Its identifier
stays, so the plain version can be matched to the technical detail below it. When several reviews
report together, each review's findings get their own prefix, so no two share an identifier.

**Why.** Plan 2's unattended run ended on 2026-11-13 with three reviews reported in one go. The
report relayed their findings in the reviewers' own shorthand, such as "`server-only` on the server
code" or "a tile-size cap", with no word on what a tile is or why a cap matters. Two reviews had each
numbered their findings M1, L1 and L2, so one identifier named two different problems. The owner
could not decide on findings they could not follow, and asked for the whole table again in plain
language.

**Cost.** A findings report gets longer: each item needs a sentence of context before its fix. The
technical detail still goes under the table, so the report also grows a second layer to keep in step
with the first.

## A setup is walked through one small chunk at a time

**Decision.** Added 2026-11-17, at the owner's word. The owner is not a developer. When a session
guides the owner through a setup done by hand, such as a Neon branch, a Cloudflare bucket, a GitHub
secret or a terminal command, it gives one small chunk at a time. Each chunk opens with what it is for
in plain words, then two or three steps, then how to tell they worked. The session waits for the
owner to say the chunk is done, or stuck, before giving the next.

**Why.** On 2026-11-17 a session answered "what's my action point?" with four setups and two
decisions at once, then a fourteen-step guide to backups and a second route for migrations. The
owner had already tried one step with a placeholder left in the command, and said the amount was
confusing: when one step goes back and forth, the steps after it get lost.

**Cost.** A setup takes more turns, and the owner sees the whole list only as a short outline. A
session has to keep track of where in the list the owner is.

## A doc says why, and opens with its purpose

**Decision.** Added 2026-09-29, at the user's word. A doc explains why things are the way they are,
not what the code does, and it opens by saying what it is for. A "what" the code, the tree or git
already shows is cut. The doc opens with a **Purpose.** paragraph and a **Summary.** of a few
bullets, then the details. Each `##` section opens with one plain paragraph saying why it is there
and what it concludes, then its details.

**Why.** The docs had drifted into describing what the code does. That goes stale the day the code
changes, and it buries the part nobody can recover later: the reason. The shape is the code headers'
one (`PURPOSE`, `SUMMARY`, `THE DETAIL, FOR DEVELOPERS`), so a non-technical reader can stop after
the opening and a developer still finds the context right below.
→ [`code.md#a-comment-says-why-and-a-files-header-says-it-to-a-non-developer`](code.md#a-comment-says-why-and-a-files-header-says-it-to-a-non-developer)

**Bold labels, not headings.** *Purpose* and *Summary* are bold lead phrases, not `###` headings.
Headings are anchors that code comments point at, and a `### Purpose` in every section would make
dozens of near-identical ones. A section opens with a plain paragraph, not three labels, so a short
section doesn't grow a frame bigger than its content.

**A decisions entry keeps Decision, Why and Cost.** Its **Decision.** paragraph is the plain opening,
written for a non-developer. That changes words, not structure, so no anchor moves.

**One skill writes both shapes.** `sp-write-a-doc` covers a markdown doc and a code file's header,
because they are one idea: two skills would drift apart.

**What it does not cover.** Records keep their words (see the entry above). The user's own writing
is theirs. `CLAUDE.md` and `.claude/` are instructions, not reading.

**Cost.** On the project this came from, nearly every live doc was out of shape on the day. They
were brought over by one to-do in the status file, as a sweep of its own in five batches the user
reviewed, not piecemeal inside other work. It corrected every stale claim it found against the tree
and renamed no heading. Cutting a "what" loses the quick answer to "what does this do" from the docs.
The code answers that, and it can't go stale.

## `status.md` keeps the present and archives the record

**Decision.** The status page says only where things stand now. `docs/status.md` carries the live
commit, what is open, what is not verified, and a short table of recent work. Past sessions move to
`docs/archive/status.md`, newest first, word for word.

**Why.** It had reached 2,955 lines, and `CLAUDE.md` tells every session to read it first. It already
had the split as a heading, so the heading became the cut.

**Cost.** The one edit to the moved text was a cross-reference: an entry said "see the top of this
file" about a measurement that stayed behind. Verbatim means the words, not a pointer made to lie.

## The screenshots are filed by the work, not only by the date

**Decision.** Screenshots of the app are grouped by the piece of work that produced them, one folder
each, so you can tell which build a picture shows. Each folder is named for the plan. A shot is filed by what it shows, not only by the date in its name. Nothing is renamed: a raw capture
keeps its name and the folder places it.

**Why.** The folder was 204 flat files, 61 of them raw drops, with no way to tell which build a shot
was of. The date was not enough, because one day carried two bodies of work. So the boundary was
found by opening the screenshots, and it was visible: one release had a near-black page with the
theme switch at the foot of the sidebar, the next a navy page with a three-icon toggle in the corner.
That kind of tell goes in the folder's README.

**Cost.** Every reference had to be repointed, and one dead for a fortnight was restored from git
history rather than left broken.

## An ignore that lives in a comment is not an ignore

**Decision.** A file kept out of git is kept out by a rule naming its exact path, not by prose above a
rule that does something else.

**Why.** An ignore file said a vendored folder was "untracked on purpose" from the day it arrived,
directly above a rule that ignored the bytecode those scripts drop and not the scripts. True as
intent, false as fact: its 56 files showed as pending in every session.

**Cost of having left it.** Not the noise. 56 permanently pending files look exactly like real
uncommitted work, which is the signal a session is told to read before staging anything. A status
line that is always dirty cannot warn anyone.

## The CLI for a one-off, MCP for what reacts to the screen

**Decision.** Added by the user on 2026-10-08. A task done once goes through the command line: `gh`,
`neon`, `npm`, a script. An MCP tool is for work that repeats, or that has to look at what is on
screen and decide the next step from it, such as driving a page through a flow.

**Why.** A command is one call that leaves its exact text in the transcript, so it can be rerun and
checked. An MCP tool keeps a live connection and state between calls, which is what a
look-then-act loop needs and what a single action does not.

**What it does not change.** The MCP browser tools attach to the user's own Chrome, so
[`#a-browser-window-is-not-yours-to-close`](#a-browser-window-is-not-yours-to-close) still applies:
they need the ask. A sealed headless instance stays the way to check the app unasked.

## The repo's skill copies match the global ones

**Replaced on 2026-11-25** by [*The owner's own skills stay local*](#the-owners-own-skills-stay-local): the repo no
longer tracks the `sp-` copies. The record below is kept as it was.

**Decision.** Added by the owner on 2026-11-06. The five `sp-` skills whose project copies had been
written differently (`sp-conclude-session`, `sp-land-a-task`, `sp-update-the-docs`, `sp-write-a-doc`
and `sp-write-a-plan`) now hold the same text as the owner's global copies in `~/.claude/skills/`. The
owner chose each one separately. Five project-only details were kept by adding them to the global
copies first: switch branches only on a clean tree, a sweep's *Proposed* list and its check that
progress tables match the merged branches, and two header and link-check notes in `sp-write-a-doc`.
A reviewer subagent is checked on and never force-stopped on a timer, so its work is not lost.

**Why.** Claude Code runs a personal skill over a project skill of the same name, so on the owner's
machine the project copies never ran. They ran only in a cloud session or on another machine, where
they behaved differently from what the owner saw, and one of them still carried a rule this project
had replaced: a reviewer stopped by a timer. The global copies tell a session to read `CLAUDE.md`
first, and every rule the project copies spelled out is in `CLAUDE.md`, here, or added to the global
copies. One text everywhere means one behaviour everywhere.

**Cost.**

- The skills no longer link each step to its entry in this folder. A session finds the reason through
  `CLAUDE.md`'s arrows instead, one hop further.
- The two copies still live in two places. An edit to a global `sp-` skill has to be copied into
  `.claude/skills/` in the same session, or the cloud copy drifts again.
- With the project copies' links gone, `scripts/links.test.mjs` counts 68 pointers instead of 84,
  and its floor came down from 75 to 65.

This replaces the reasoning in the install record's
[*The skills live in the repo as well as globally*](../archive/claude-context-kit-2026-11-02/installation.md#the-skills-live-in-the-repo-as-well-as-globally),
which expected the project copies to be the ones used here.

## The owner's own skills stay local

**Decision.** Added by the owner on 2026-11-25, before the repository goes public. Only public,
open-source skills are tracked in `.claude/skills/`, each credited with its source and licence in
`.claude/README.md`. The owner's own skills, commands and agents (`sp-` ones, `screenshot-to-doc`
and `slop-checker`) and `tc-` ones are ignored by `.gitignore` and stay on the owner's laptop, where
the private kit's `sync-skills.mjs` copies them in.

**Why.** The owner's workflows are personal and `tc-` ones come from course material; neither is
for publication. Public skills cost nothing to keep and help anyone reading how the app was built,
as long as their authors are credited and any licence file their source provides travels with
the copy.

**Cost.**

- A cloud session, Codex or a fresh clone has no `sp-` skills until the kit is synced into it, so
  the rules that name them cannot be followed there. This accepts the drift the earlier copies
  existed to avoid.
- Pulling the change deletes the local copies in any other checkout; re-run the kit's sync after.
- A new private skill without an `sp-` or `tc-` prefix needs its own line in `.gitignore`.
