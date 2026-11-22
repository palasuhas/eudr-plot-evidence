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

## Q4. Task 4: should Clear also take the forest layer off the map?

**The question.** Since task 4, Clear takes the looked-up outline and its area tag off the map,
while the result stays in the pane. The JRC forest-cover layer, its little legend and its credit are
drawn with that outline, so they go too. The diff review (LL-R1) asked whether they should.

**The options.**

1. **Yes, they go with the outline** *(Recommended)*. The layer is drawn for the plot looked up; with
   that plot's outline cleared, the map shows only what is drawn now. The next lookup brings it back.
2. **No, keep the forest layer after Clear**, though its outline is gone.

**Taken:** 1.

**Why.** The layer belongs to the outline, and option 1 is what task 4 built, so nothing changes.

## Q5. Task 14: does Look up move below the map with Finish boundary?

**The question.** The owner asked in chat for Finish boundary to move below the map, centred. Under
Draw on map, Finish boundary and Look up share one place: once an outline or circle is finished,
Look up takes Finish boundary's place. Does Look up move with it?

**The options.**

1. **Yes, the one place moves** *(Recommended)*. Finish boundary and the Look up that follows it sit
   below the map, centred, so the next step is always in the same spot.
2. **Only Finish boundary moves**, and Look up stays above the map, at the right.

**Taken:** 1.

**Why.** The two are one step after the other in one place; splitting them would make the button
jump from below the map to above it the moment the shape is finished.

## Q6. Task 7: when is the guide said to a screen reader?

**The question.** The plan says the guide's words go once to the page's hidden status line, which a
screen reader reads. The review (DR-8) found they were said after a few seconds idle wherever the
focus was, though the guide is about clicking the map. When should they be said?

**The options.**

1. **Only while the map has the focus** *(Recommended)*. A screen-reader user who has moved into the
   map hears the step; one reading the rest of the page is not interrupted.
2. **Always**, as the plan's line reads, wherever the focus is.

**Taken:** 1.

**Why.** The words describe a click on the map; said elsewhere they interrupt someone doing
something else. It is one condition to remove if the owner wants option 2.

## Q7. Task 5: should Undo hide the finished outline while it is reopened?

**The question.** Undo on a finished outline opens a copy without its last corner, and the finished
outline stays under it until the copy is finished, so Escape can give it back. The review (DR-3,
DR-4) noted that the corner just taken back still looks drawn underneath, and that Undo with
nothing left reopens the same outline again. Both were so before Terra Draw. Change it?

**The options.**

1. **Leave it as it was** *(Recommended)*. Undo and Escape behave as before, and `map-browser.mjs`
   checks that Escape gives the finished outline back.
2. **Hide the finished outline while its copy is open**, and stop Undo at an empty map. Clearer to
   look at, but a new behaviour nobody asked for, two days before the presentation.

**Taken:** 1.

**Why.** It is the behaviour the owner already had, and changing it is new work past the plan.

## Q8. Task 5: should a new corner snap to the outline's own corners?

**The question.** The task asks that a new corner snaps to the shape's own corners; the plan noted
the target was assumed, not asked. The review (DR-10) pointed out that a corner snapped onto an
earlier one pinches the outline. Keep it?

**The options.**

1. **Keep it, within 8 pixels of the open outline's own corners only** *(Recommended)*. It is what
   the task asks; an outline that crosses itself is still refused when finished.
2. **Remove snapping.**

**Taken:** 1.

**Why.** The task's own line asks for it, and the finish still refuses a crossing outline.

## Q20. Task 9: what colours should the chat's button take?

**The question.** The chat now waits behind an "Ask about this plot" button at the foot of the
result (P10D-2). Odyss's button is a blue-to-orange gradient. The task asks the owner to choose
Deforest Lens's colours from pictures. Each picture shows the foot of the result in light mode on the
left and dark mode on the right, in Paper and moss. Which colours?

**The options.**

1. **The app's second-choice button: a thin edge in the logo's rose-to-pine run, the words in ink**
   *(Recommended)*. [Picture](pictures/q20-chat-button-outline.webp). It is the app's usual
   second-choice button, the one "Look up another" uses on a phone, so the main button's aubergine
   stays the one strong fill on the page, as the palette's own note asks. Every palette follows by itself.
2. **The main button's fill: aubergine and berry, white words.**
   [Picture](pictures/q20-chat-button-filled.webp). Closest to Odyss's loud button, but a second
   strong fill beside "Print evidence sheet" and "Look up".
3. **The logo's rose-to-sage wash.** [Picture](pictures/q20-chat-button-wash.webp). Soft and
   eye-catching, but in Paper and moss that wash means "this is the one chosen" (the sidebar's
   current page, the chosen method and tool), so a button wearing it would read as already pressed.

**Taken:** 1.

**Why.** It breaks no convention and needs no new colour, and it still carries the logo's gradient
as Odyss's button carries its own. Changing it is one class in `PlotChat.tsx`.

## Q21. Task 10: what does the open chat do when the result is expanded?

**The question.** Expand widens the result to half the page (P10D-5, P10D-13). The chat, once
opened, sits under the result in the same pane (task 9). The plan left open whether the open chat
widens with the result or closes while it is expanded. Which?

**The options.**

1. **It stays open and widens with the result, still under it** *(Recommended)*. Nothing the person
   opened is taken away, and the conversation keeps about 40 per cent of the pane at the wider width.
2. **It closes while the result is expanded**, and opens again on Shrink. More room for the result,
   but a press on Satellite pictures, which expands too, would hide a conversation in progress.
3. **It moves beside the result**, in a column of its own. Uses the width, but the result's half
   of the page would then be split again, and it is a second layout to build and check.

**Taken:** 1.

**Why.** It is what the pane already does, so it adds no code and no second layout, and it never
hides something the person opened. Option 2 is a few lines if the owner prefers it.

## Q22. Task 10: where do the drawing tools go beside an expanded result?

**The question.** Under Draw on map, the drawing tools sit in a strip that stops at the map's edge.
With the result expanded to half the page, at 1024 pixels wide that strip shrinks to 172 pixels and
the tools wrap onto a second row, pushing the map down (found by the diff review, T10R-3, and
measured). What should happen?

**The options.**

1. **While expanded, the strip runs on over the result's column**, so the tools keep one row at the
   window's right end *(Recommended)*. Layout only; it changes nothing else, and shrinking puts the
   strip back at the map's edge.
2. **Choosing Draw on map shrinks the result**, giving the map its room back for drawing. Also
   sensible, but a second rule about when the result shrinks, and pressing Expand while drawing
   would still wrap the tools.
3. **Leave the tools wrapping.** No change, but the map moves down when the result expands.

**Taken:** 1.

**Why.** It fixes the wrap wherever it happens with two lines of style and no new behaviour to
learn; option 2 can be added later if drawing beside a wide result feels cramped.

## Q23. Task 10: should the Expand glyph change its name as well as its pressed state?

**The question.** The task asks for the glyph to say "Expand" or "Shrink" to a screen reader and to
be a pressed button. Built as written, a screen reader reads "Shrink the result, pressed" once it is
expanded. The accessibility guidance for toggle buttons (WAI-ARIA's practices) advises keeping one
name and letting the pressed state say which way it is, since a changing name and a pressed state
together can read as a contradiction (diff review, T10R-4). Which?

**The options.**

1. **Both, as the task says** *(Recommended)*: "Expand the result" when not pressed, "Shrink the
   result, pressed" when expanded. The tooltip says the same.
2. **One name, "Expand the result", and the pressed state**, as the guidance prefers. The tooltip
   would then say "Expand" while the result is already expanded.
3. **A changing name and no pressed state**, the other pattern the guidance allows.

**Taken:** 1.

**Why.** It is what the task's own text asks for, and the tooltip a sighted person reads stays true.
Options 2 and 3 are each a one-line change in `Workspace.tsx` if the owner prefers the guidance's
pattern.

## Q24. Task 10: does a new plot result open expanded if the last one was?

**The question.** A person who expanded the result and then looks up another plot: does the new
result open at half the page, or at its usual width? The plan does not say (diff review, T10R-6).

**The options.**

1. **It stays expanded** *(Recommended)*. The person chose the wide view; a new plot keeps it, and
   the Shrink glyph is right there.
2. **It opens at its usual width**, the sidebar back. Each result starts the same way, but a
   person comparing plots would press Expand every time.

**Taken:** 1.

**Why.** It keeps what the person chose and needs no code. A lone coordinate's result, which has no
Expand, always opens at its usual width with the sidebar back (T10R-1).

## Q9. Task 12: should the Expand glyph change its name and its pressed state both?

**The question.** Task 10's line asks the glyph to say Expand or Shrink to a screen reader and to
carry a pressed state. The plan-wide review (PR-5) noted that WAI-ARIA's guidance for a toggle is
one or the other: a name that changes, or a fixed name with a pressed state, since both together
read as "Shrink the result, pressed", which contradicts itself. Change it?

**The options.**

1. **Keep both, as task 10's line says** *(Recommended)*. It is what the plan asks, and
   `expand-browser.mjs` checks it.
2. **Keep the changing name and drop the pressed state**, as the guidance prefers.
3. **Keep a fixed name, "Expand the result", with the pressed state.**

**Taken:** 1.

**Why.** The run does what the plan's text says; the owner can choose option 2 in a line, with its
check edited to match.

