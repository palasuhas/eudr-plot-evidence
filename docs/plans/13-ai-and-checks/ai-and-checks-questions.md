# Plan 13: questions answered without the owner

*Plan: [ai-and-checks.md](ai-and-checks.md). Tasks: [ai-and-checks-tasks.md](ai-and-checks-tasks.md).*

**Purpose.** From task 5 on, plan 13 ran while the owner was away (owner, 2026-11-27: "do an auto
run session and conclude when done. don't merge until I return"). Each question the run would have
asked is written here, with the option it took and why, for the owner to review and overturn.

**Summary.** Each entry names its task, the question, the options, the one taken and why. The option
taken is always the one that breaks no hard constraint or convention, can be undone by reverting its
task branch, does what the plan says and no more, and keeps every safety check at least as strict.
Where no option met all four, the task was left blocked and nothing was merged. The owner went
through all seven in the question panel on 2026-12-13: five stand, and two (Q3, Q6) were reversed.

## Q1. How large are the radius plus and minus buttons under a finger? (task 5)

**The question.** The owner chose, in task 4, that the app should meet the touch convention rather
than loosen the check. The radius box's plus and minus buttons sit inside the 36-pixel box. Making
them 36 tall would cover the box's own edge. The convention, as `touch-size-browser.mjs` holds it,
lets a button that shows only a symbol be a square of 32 to 36 pixels.

**Options.**

1. **A 32-pixel square under a finger (Recommended).** Meets the convention's rule for symbol-only
   buttons, fits inside the box, and changes nothing with a mouse.
2. **36 tall.** The letter of "every control 36 tall", but the buttons would cover the box's edge and
   leave less room for the number typed.

**Taken:** 1. It meets the convention the check already holds, changes only the touch size, and is
undone by reverting the task 5 branch.

**Owner, 2026-12-13:** kept, option 1.

## Q2. What happens to the signed-out line `lookup-views` read? (task 5)

**The question.** The owner chose to update `lookup-views`. Besides the drawing tools and the chat,
it read a line under a guest's result asking them to sign in "for saving and for the summary". The
app no longer has that line: since plan 11 Save and Summarise ask a guest to sign in when pressed.
Nothing in `src/` says "summed up in words" any more.

**Options.**

1. **Drop that assertion, and say why in the check's header (Recommended).** It checks words the
   app deliberately removed; the sign-in a guest is asked for is the app's shared sign-in step.
2. **Rewrite it to press Save as a guest and expect the sign-in window.** More coverage, but a new
   check the plan did not ask for.

**Taken:** 1. It updates the check to the app as it is, adds nothing past the plan, and is undone
by reverting the task 5 branch. Option 2 is a possible later check.

**Owner, 2026-12-13:** kept, option 1.

## Q3. Fix the five components the compiler leaves out, or leave them? (task 6)

**The question.** The React Compiler compiles every component and hook in `src/` but five, each for
a code shape it cannot handle yet: `AccountForm` (sign-in and sign-up; optional chaining inside a
`try`), `ChangePassword` (a `try` with a `finally`), `PlotLookup` (an `import()` inside the
component), `useLookupIntake` (the lookup's text reading; a `try` with no `catch`) and `useWaiting` in
`Waiting.tsx` (a `try` with no `catch`). Each fix moves an event handler's body out of the component.
The plan says to fix a skip when the fix is small.

**Options.**

1. **Leave all five, each named with its reason (Recommended).** They run exactly as they do today,
   keep their hand-written memos, and `react-compiler.test.mjs` names them, so a sixth skip fails.
2. **Fix all five now.** Small edits each, but in sign-in, the password change, the lookup's reading
   and the waiting timer, with nobody to check them by hand.

**Taken:** 1. With the owner away, changing how sign-in and the password change run is not a choice
that can be safely made without them; leaving them changes nothing for a person, and each fix is a
small follow-up.

**Owner, 2026-12-13: reversed, option 2, fix all five now.** Each request or wait moved out of its
component, and `PlotLookup`'s lookup function moved above the hook it is handed, a sixth shape the
compiler refused once the first was fixed. Every component and hook now compiles; the task list's
task 6 notes say how each was checked.

## Q4. Merge task 6 into the plan branch? (task 6)

**The question.** Task 6 adds a dependency, `babel-plugin-react-compiler`, and a decision entry for
it in `code.md`. The project's rules say a new dependency needs a decision entry, and an unattended
run does not add a dependency or write a decision for the owner.

**Options.**

1. **Build it on its own branch, push it, and leave it unmerged (Recommended).** Every check runs on
   it, so it is ready to merge once the owner approves the dependency and the entry's words.
2. **Merge it.** The plan branch and its pull request would carry a dependency nobody approved.
3. **Skip it.** Nothing to review on the owner's return.

**Taken:** 1, so task 6 is *blocked: waiting for the owner*, its branch
`task/ai-and-checks/6-react-compiler` pushed and unmerged, and task 7's pull request covers tasks 1 to
5. Merging the branch into `plan/ai-and-checks` adds it to that pull request.

**Owner, 2026-12-13: approved.** The dependency and its decision entry, so task 6 merges into
`plan/ai-and-checks` and ships with PR #68.

## Q5. Should the page check the lines before offering the AI? (task 7, P13-D6)

**The question.** For a paste with no number, direction or coordinate word, the server now sends
nothing and answers "no coordinates found". The page does not know that in advance: it still shows
the line saying Look up will send the text, and asks a signed-out person to sign in first.

**Options.**

1. **Leave the page as it is (Recommended).** The plan put the filter on the server; nothing is sent
   either way. The person is told plainly once the answer comes back.
2. **Run the same line test in the page.** It would skip the notice and the sign-in for such a paste,
   but moves code the server relies on into a shared file the browser loads, past what the plan asked.

**Taken:** 1. It does what the plan says and no more; option 2 is a small follow-up if wanted.

**Owner, 2026-12-13:** kept, option 1.

## Q6. Keep three hand-written memos the compiler now holds? (task 7, P13-D3, P13-D5)

**The question.** The diff review warned that three of the memos task 6 removed did more than save
time: `PlotMap`'s file preview feeds an effect that fits the map to the file, `Workspace`'s pane ref
is a ref callback, and `PlotQueue`'s `Full` kept the hidden print copies from redrawing (review
CR4-9). The compiler compiles all three components and keeps the values steady, and every browser
check passes, but no check watches the map's camera or the print copies' redraws. The plan says each
memo in a compiled component goes.

**Options.**

1. **As the plan says: removed (Recommended for this run).** Task 6 stays on its branch, unmerged,
   so the owner decides before anything ships.
2. **Keep the three, and let the compiler check name them as kept on purpose.** Safer if the compiler
   ever changes how it keeps them, at the cost of two ways of doing one job.

**Taken:** 1, because it is what the plan's text asks and task 6 waits for the owner anyway. The
reviewer recommends 2; it is the owner's call before merging task 6.

**Owner, 2026-12-13: reversed, option 2, keep the three,** on the session's recommendation: React's
own guidance keeps a hand-written memo where a value decides when an effect runs. The same reason
keeps a fourth, `PlotLookup`'s `looked`, which the map zooms to; it came into reach when Q3's fix
let the compiler compile `PlotLookup`. `react-compiler.test.mjs` names all four as kept on purpose.

## Q7. What is left open after the reviews? (task 7)

**The question.** The reviews raised points that are real but past this plan, or the owner's.

**Taken, each left as it is and listed here:** the notice under the lookup box does not say that a
line with a single capital letter or the words "long", "east" or "west" is sent too (P13-S2; the
plan names these words, and the notice's wording is the owner's); the live site's safety headers
need one look in a browser after the merge (P13-V1); the preview bypass secret is not in the leak
check, which predates this plan (P13-V2); and three tidy-ups, an unread `checked` date on each model,
a one-job `nothingToSend` hook and two browser checks that copy a sign-in helper (P13-D10 to D12).

**Owner, 2026-12-13:** the notice stays as it is, and the rest stay listed as later follow-ups. The
session that lands PR #68 looks at the live site's headers after the merge (P13-V1). One correction
to the question as asked: a lone initial keeps a line only when it is N, S, E or W, the compass
letters the Sources and method page already lists.
