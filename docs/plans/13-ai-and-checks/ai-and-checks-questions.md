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
