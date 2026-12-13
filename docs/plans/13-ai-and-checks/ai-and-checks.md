# Plan 13: safer AI answers and checks that stay green

*Written 2026-11-27. Tasks: [ai-and-checks-tasks.md](ai-and-checks-tasks.md). Nothing here is repeated there. Built 2026-11-27; on 2026-12-13 the owner answered the questions and approved task 6's dependency. **Shipped** 2026-12-13: all seven tasks squash-merged into `main` through PR #68 as `533eafc`, after a final review (ids `PR68-`, `PR68F-`, `PR68G-`). Questions answered while the owner was away: [ai-and-checks-questions.md](ai-and-checks-questions.md).*

**Purpose.** Three things reach a person using Deforest Lens today. An AI explanation that ran out
of room partway through is shown as if it were finished. "Look up" sends the whole pasted text to
the AI provider, including any name or phone number beside the coordinates. And browser checks that
fail day after day teach everyone to ignore a failing check, so a real fault can slip through. This
plan fixes those three, and switches on the React Compiler, which the owner asked for.

**Summary.**

- An AI answer cut short is refused, never shown, and each AI model is sent only the settings it
  actually uses.
- "Look up" sends the AI only the lines of the pasted text that can hold a coordinate.
- Every browser check is run once on a fresh build; each failing one is fixed or retired, and the
  owner chooses which.
- The React Compiler is switched on, every component is run through it, and the hand-written speed-ups
  go only where the compiler confirms it has taken over.

## What the owner decided

| ID | Decision |
| --- | --- |
| P13D-1 | Cut-off AI answers, the paste sent to the AI and the failing browser checks go into one plan (owner, 2026-11-27). |
| P13D-2 | "Turn on the react compiler … and the task should involve running it through the compiler" (owner, 2026-11-27). |
| P13D-3 | The paid live run is a new script, `ai-cut-live.mjs`, that runs this branch's AI route against OpenRouter with no site, account or database, in place of `ai-repeat-live.mjs`, which signs up on the live site (owner, 2026-11-27, task 2). |
| P13D-4 | GPT-6 Luna is sent the "low" reasoning effort, not the lowest it lists: with "none" it broke the rules in a comparison (owner, 2026-11-27, task 2). |
| P13D-5 | The exception in `AGENTS.md` reads "may send the lines with numbers or directions from the text a person pasted, and the AI may point at the coordinates in them" (owner, 2026-11-27, task 3). |
| P13D-6 | Of task 4's failing checks: the map fault is fixed in this plan, all nine stale checks are updated, and the app meets the touch-size convention (owner, 2026-11-27). |
| P13D-7 | `babel-plugin-react-compiler` is approved as a new dependency, with its decision entry (owner, 2026-12-13, Q4). |
| P13D-8 | The five components the compiler first left out are fixed so it compiles them, not left (owner, 2026-12-13, Q3, reversing the run's choice). |
| P13D-9 | Hand-written memos that guard behaviour, not only speed, stay beside the compiler, named in its check (owner, 2026-12-13, Q6, reversing the run's choice). |

## The shape

Three small changes to how the server talks to the AI, a sweep of the browser checks, and one build
setting. Little of it is visible on screen; what a person sees is a clear "try again" where a half
answer used to be, and a shorter notice under the lookup box.

### Cut-off answers

Every AI job goes through one function, `ask()` in `src/lib/ai.ts`, which already knows when the
model stopped for length (`finish_reason === 'length'`, returned as `cut`). Only the coordinate
reader (`locate`) acts on it, and only when its answer is also malformed (`ai.ts`, near the end of
`aiRoute`). The plot chat's sentence, Explain and Summarise show whatever text came back, so a
sentence that stops mid-word reaches the person as a finished answer.

The fix is one check in `aiRoute`, after the answer arrives: a cut answer is refused for every job,
with one plain sentence saying the AI ran out of room and offering to try again or pick another
model. The coordinate reader keeps its own sentence (`AI_TOO_MANY_COORDINATES`). The shipment chat
(`intake-chat.ts`) calls `ask()` too, and gets the same check; it is switched off in production, so
nobody sees it there yet.

The second half is the reason answers get cut. Plan 8's trial found four models that returned no
text at all: they spent the 400-token room on thinking before they answered. Both models on today's
menu, Gemma 4 and GPT-6 Luna, passed that trial, but Luna may ignore the temperature Deforest Lens
sends. OpenRouter lists, for each model, which settings it supports. Each menu entry in
`ai-models.ts` records what it supports, read from OpenRouter on the day; `ask()` sends temperature
only where it is supported and sets OpenRouter's reasoning effort to its lowest where the model
reasons. The settings are read once, by hand, and pinned, like the model ids: a setting that changes
upstream changes here only after a new trial.

### Read with AI sends only what it needs

The lookup's text box reads coordinates with code first. Only when code cannot read the text, and
after the page has said so under the box, does "Look up" send it to the AI (owner, 2026-11-21; plan
11). Today that is the whole text. The AI only needs the lines that can hold a coordinate.

On the server, before the text goes to the provider, code keeps a line only if it holds a digit, a
compass word (N, S, E, W, north, south, east, west) or a coordinate word (lat, lon, long, latitude,
longitude), and drops the rest. The check that keeps an AI-found number only if it is written in the
text (`readLocated`) then runs against the lines actually sent, which is stricter than today. The
notice under the box, the Privacy page and Sources and method change to say "the lines with numbers
or directions", and so do the exception in `AGENTS.md` and its decision in `code.md`.

This cuts most names and addresses, but not everything: a phone number or an ID number has digits,
so its line is still sent. Masking those is a later step, out of this plan.

### The failing browser checks

The status page has named failing browser checks for days without anyone fixing them. Some may have
since been fixed and some may never have been rerun, so the list starts from a fresh run, not from
the status page.

Task 4 runs every browser check that needs no database, account or paid AI on one fresh production
build of `main`, in a sealed headless browser, and records each failure with its cause. Named so far,
not rechecked: `palettes`, `lookup-head`, `credit` (its first step), `lookup-views`, `panes-motion`,
the drawing-tools step in `expand` and `plot-pane`, `lookup-box` (the card shadow in light mode) and
`pane-shots` (an empty heading box). For each failure the owner chooses: fix the check, retire it
(delete it, with the reason in this plan's task list), or, where the check caught a real fault in
the app, name the fault for a task of its own. Task 5 does what the owner chose.

### The React Compiler

The React Compiler rewrites components at build time so they skip work that has not changed. It
does by itself what the hand-written `useMemo`, `useCallback` and `memo` calls do now (in
`PlotLookup`, `PlotMap`, `PlotQueue`, `FileCheck`, `Waiting` and `Workspace`). Next.js 16.4 supports
it with `reactCompiler: true` in `next.config.ts` and a build-time helper,
`babel-plugin-react-compiler`, which is a new dependency and so needs a decision entry in `code.md`.

The compiler skips any component that breaks React's rules, silently. So switching it on is not the
whole task. Every component is run through the compiler, and each one it skips is listed with the
reason: fixed if the fix is small, otherwise left with the reason recorded. The installed
`eslint-plugin-react-hooks` (7.1.1) carries the compiler's own rules, which can report the same
skips in `npm run lint`. A hand-written `useMemo` or `memo` goes only from a component the compiler
compiled. The map component is the riskiest: it holds a MapLibre map that must not be rebuilt on
every render, so its browser checks run before and after.

## The order

Tasks 1, 2 and 3 all edit `src/lib/ai.ts`, so they run one after another. Task 4 touches nothing in
the app and can run beside them. Task 5 waits for the owner's choices on task 4's list. Task 6 comes
after task 5. The compiler changes how every component renders, and the browser checks are how
anyone sees that nothing broke, so they must be green before the compiler goes on. Task 7 reviews
the whole plan.

## Deliberately not in this plan

- **Agent rules every coding tool can read.** Already done on `main`: `AGENTS.md` holds the hard
  rules and `CLAUDE.md` imports it.
- **Structured AI answers** through OpenRouter's JSON schema mode. Worth doing, but it needs a check
  that Gemma 4 supports it, and Zod would be a new dependency.
- **The shipment chat's tool choice.** The shipment chat is switched off; this belongs to the plan
  that switches it on.
- **Typed database rows and full-text search.** Kysely would reverse the owner's 2026-11-17 choice of
  plain `pg`.
- **Masking names and phone numbers** with Presidio or a local model. The line filter comes first;
  masking is a dependency and a decision of its own.
- **Raising the 400-token room for answers.** Task 2's live run shows whether cut answers are common
  once reasoning is turned down; raising the room is decided from that, not before.
- **The experimental Rust version of the compiler** (`turbopackRustReactCompiler`). The stable
  version first.

## Open questions

1. **A refused cut-off answer still costs a credit.** The daily count is taken before the model
   answers, so a cut answer the person never sees still counts. Unsettled.
2. **Labels on their own line.** A paste with "Latitude" on one line and the number on the next
   keeps both, because coordinate words are kept. A label in another language, such as "Breite", is
   dropped, and the AI may then read the pair in the wrong order. The person confirms the
   coordinates and can Swap, so nothing is looked up wrongly unseen. Whether that is enough is
   unsettled.
3. **Which failing checks are retired.** The owner's choice, per check, from task 4's list.
4. **The new wording of the AI exception in `AGENTS.md`.** An instruction file; the owner approves the
   words.
5. **Whether the compiler's lint rules stay on** after task 6, so a later change that would make
   the compiler skip a component fails lint. Unsettled until task 6 shows how noisy they are.
