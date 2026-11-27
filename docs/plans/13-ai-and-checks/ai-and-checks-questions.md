# Plan 13: questions answered without the owner

*Plan: [ai-and-checks.md](ai-and-checks.md). Tasks: [ai-and-checks-tasks.md](ai-and-checks-tasks.md).*

**Purpose.** From task 5 on, plan 13 ran while the owner was away (owner, 2026-11-27: "do an auto
run session and conclude when done. don't merge until I return"). Each question the run would have
asked is written here, with the option it took and why, for the owner to review and overturn.

**Summary.** Each entry names its task, the question, the options, the one taken and why. The option
taken is always the one that breaks no hard constraint or convention, can be undone by reverting its
task branch, does what the plan says and no more, and keeps every safety check at least as strict.
Where no option met all four, the task was left blocked and nothing was merged.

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
