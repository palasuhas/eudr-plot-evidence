# Plan 10: questions answered during the unattended run

**Purpose.** These questions came up while plan 10 was built in an unattended run on 2026-11-22 and
23, with the owner away. Each would have been put to the owner. Instead the run wrote it down, took
the recommended option and carried on, so the owner can review each choice and undo any by
reverting its task. Plan: [`lookup-layout.md`](lookup-layout.md). Tasks:
[`lookup-layout-tasks.md`](lookup-layout-tasks.md).

**Summary.** One entry per question, numbered in the order asked. Each says which task asked it,
the options and what each means, the one taken, and why. A question no option could safely answer
is marked *None selected: blocked*.

## Q1. Task 1: is the list of the result pane's faults right?

**The question.** Task 1 found five faults in the result pane (LP-1 to LP-5, listed with pictures
under task 1 in the task list). The task asks the owner to confirm the list before anything is
fixed. Is it the right list?

**The options.**

1. **Take the list as found, and fix all five in task 11** *(Recommended)*. The owner can strike
   any of them when reviewing, and its fix comes out with that task.
2. **Fix only the three the owner named** (the close button, the scroll bar, the squeezed
   pictures: LP-1 to LP-3), and leave LP-4 and LP-5 as findings.
3. **Wait for the owner** before task 11 starts.

**Taken:** 1.

**Why.** Every fault on the list is one a person would meet, the owner asked for the rest ("etc"),
and each fix is small and undone by reverting task 11. Waiting would hold task 11 past the
presentation.

## Q2. Task 3: may the map's credit fold after 3 seconds?

**The question.** The owner chose to fold the map's credit 3 seconds after the map loads (P10D-11).
The OpenStreetMap Foundation's attribution guidelines, read on 2026-11-22, say a credit may fold
"automatically after five seconds" or on the first pan, click or zoom, and that a folded credit
must still be findable, for example behind an "(i)" button. They name no shorter time, and say the
text must be readable for the time it is shown. They do not forbid 3 seconds. Which time?

**The options.**

1. **3 seconds, as the owner chose** *(Recommended)*. The guidelines do not forbid it; the time is
   one number in `PlotMap.tsx`, so the owner can raise it to 5 in a line.
2. **5 seconds**, the one time the guidelines name. Safer against their wording, but not what the
   owner chose.
3. **Leave the credit open**, as today, until the owner decides.

**Taken:** 1.

**Why.** It does what the owner chose and the guidelines' text allows it. The doubt is recorded in
task 3's note so the owner can decide on 5 seconds with the facts in hand.

## Q3. Task 13: how tall should the lookup's controls be under a finger?

**The question.** The owner asked in chat for shorter controls and Look up on a phone, with the
drawing toggles square. They were 44 pixels, Apple's guidance for a touch target; WCAG 2.5.8 asks
for at least 24. How tall, and on which pages?

**The options.**

1. **36 pixels, square toggles, on the lookup only** *(Recommended)*. 36 is the primary button's
   own height with a mouse, so the lookup's controls are one height under a finger and a mouse.
   The result sheet's buttons, which a phone steps up to 40 everywhere, come down to 36 on the
   lookup too. Other pages keep their phone sizes.
2. **36 pixels on every page**, the 40-pixel phone step removed app-wide. Wider than the owner
   asked, and it changes the sign-in, Settings and file check too.
3. **40 pixels**, the app's phone step: shorter than 44, but the knobs would still read as tall.

**Taken:** 1.

**Why.** It does what the owner asked on the page the owner showed, stays above WCAG's minimum
with room to spare, and is two lines of style to undo. Whether the other pages should follow is the
owner's to decide.

