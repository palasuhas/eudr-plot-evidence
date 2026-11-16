# Plan 5: questions answered without the owner

*Written 2026-11-16 during the unattended run of [plan 5](interface.md). Tasks:
[`interface-tasks.md`](interface-tasks.md).*

**Purpose.** These questions were asked and answered during an unattended run, while the owner was
away, so the run could carry on. Each took Claude's recommended option. None is the owner's
decision: each is here for the owner to review, and any can be overruled by reverting the task that
built it.

**Summary.**

- Every answer is the option the plan or Claude recommended, and none loosens a rule in `CLAUDE.md`.
- The biggest surprise is Q5: the photographs show no violet, so the accent is a rose-mauve, and
  the error colour moved to a true red to stay apart from it.
- Task 1's own "done when" ends in the owner's approval of the palette. Q6 records that the run
  built on the palette without it.

## The owner's answers, 2026-11-16

The owner answered every question below in chat on 2026-11-16, each time choosing the recommended
option, so nothing built changes. The owner chose from Claude's written description of each option;
whether they opened the swatch page first is not recorded.

| Question | The owner's answer |
|---|---|
| Q1, Q2, Q4, Q6 | The palette approved as built: layers darker at every step, green only to confirm an action, one error colour. |
| Q3 | The gradient split at the measured 11%. |
| Q5 | The measured rose-mauve accent, with the true-red error colour. |
| Q7 | Saved plots and the account stay out of the rail until task 6. |
| Q8 | The question dialog is built with task 6. |
| Q9 | The "About this app" note kept as written. |
| Q10 | The lookup page's title, sentence, ways and "Look up" kept. |
| Q11 | The two section titles kept, and the count chip always shown. |
| Q12 | Page changes kept as built; Back and Forward do not slide. |

The same day the owner also answered two review points (P5R-6: the chip counts places to fix;
P5R-12: the drawing hint shows on the map until the first shape) and chose the screen reader's line
for P5R-14, "The result is shown.". They are recorded in the task list's review table.

## Q1. Task 1: light-mode layers, darker at every step or Odyss's white cards?

- **Darker at every step** *(Recommended)*: the convention of 2026-11-10. Every layer on another is
  darker in light mode.
- **White cards on an off-white page**, as Odyss does, with only a hover going darker. It would
  change the convention, which is the owner's to change.

**Selected: darker at every step.** It is the owner's later word, the atlas is built on it, and the
swatch page shows a white card beside it so the owner can overrule it on sight.

## Q2. Task 1: where may green appear?

- **Only to confirm something the person did** *(Recommended)*: saved, downloaded, signed in, and a
  file-check rule that found no fault, in a sentence naming the rule. Never on a map result, a
  number or a plot.
- **Also on results that look clear.** That would be the verdict colour `CLAUDE.md` forbids, so it
  needs the owner to change that rule first.

**Selected: only to confirm something the person did.** It keeps `CLAUDE.md`'s rule, and the swatch
page shows each allowed place.

## Q3. Task 1: the gradient's two colours, and its split

- **Skin plum into hull brown, split by their measured shares** *(Recommended, as the plan wrote it)*:
  the skin is 11% of skin plus brown in the photos, so the blend's midpoint sits at 11%, and the
  button reads mostly brown with a plum start.
- **The same two colours, split evenly.** Not measured; shown on the swatch page for comparison.
- **Plum into a lighter plum.** No brown, so not what the plan names.

**Selected: plum into brown at the measured 11%.** It is what the owner asked for, "ratio of color
composition ... referring to the pictures". Both ends hold white text above 4.5 to 1. The owner may
well find it too brown on sight; the even split is one number away.

## Q4. Task 1: are amber and the error colour both wanted?

- **One error colour for a refusal or a failure, and wording for the rest** *(Recommended)*, until a
  case needs amber.
- **Amber as well**, for "the input is odd", as Odyss has.

**Selected: one error colour, no amber.** Fewer colours is the owner's stated taste, and no screen
yet needs a third meaning.

## Q5. Task 1: the photographs show no violet. Where does the accent come from?

The draft's plum, `#6F3F62`, is a violet at a hue of about 317°. In the five photographs, the skin is
85% red-brown, 15% rose-mauve at about 346°, and 0.1% violet.

- **The rose-mauve end of the skin, and the error colour moved to a true red** *(Recommended)*. The
  accent stays measured, and the error colour keeps its own look: brighter and redder, while the
  accent is dusty.
- **Keep the draft's violet.** It reads more like "plum", but no photograph supports it, which is
  the opposite of what the owner asked.
- **Find more photographs** until one shows violet. That picks the answer first and the evidence
  second.

**Selected: the rose-mauve end, with a true-red error colour.** Accent `#8B4757` in light mode and
`#D49AA7` in dark; error `#BC242C` and `#F57E83`. The two are told apart by strength of colour more
than by hue, so the owner should judge them side by side on the swatch page.

## Q6. Task 1: merge the palette before the owner approves it?

Task 1 is done when the owner has answered the questions above and approved the values. The owner
is away and asked for as much of the plan as is feasible.

- **Merge it into the plan branch, marked as waiting for approval, and build tasks 2 onward on it**
  *(Recommended)*. Every value lives in one place from task 2, so a changed colour is a change to
  one file, and the whole plan branch can be reverted.
- **Stop the run at task 1.** Nothing else in the plan could start.

**Selected: merge and build on it, approval pending.** It can be undone by reverting, it does what
the owner asked for this run, and the task's row says plainly that the approval is still the
owner's.

## Q7. Task 3: Saved plots and the account in the rail before plan 4 builds them?

The plan's rail lists four pages and the account. Saved plots and sign-in wait on plan 4's tasks 7
to 9, so neither exists yet.

- **Leave both out of the rail until task 6 builds their pages** *(Recommended)*. The rail shows the
  three pages that work.
- **Show them now, greyed out.** A row that leads nowhere is a control that does nothing.
- **Show them now, leading to a "coming soon" page.** A page the owner did not ask for.

**Selected: leave them out until task 6.** Adding a row later is a one-line change, and nothing on
screen promises a feature that is not there.

## Q8. Task 3: build the question dialog now, before anything asks a question?

Task 3's "done when" names a question in the browser's dialog, with the safe answer first. The
first real question is "Delete my data", in task 6.

- **Build it with its first use, in task 6** *(Recommended)*. The dialog's movement is already in
  the stylesheet from task 2; the component waits for a question to ask.
- **Build it now, unused.** Code nothing runs, and its first caller may want it shaped differently.

**Selected: build it with task 6.** So task 3's line about the dialog is not yet true, and its row
says so.

## Q9. Task 3: the rail on a phone, and the new words, before tasks 4 and 7

- **Below 768 pixels the rail sits across the top until task 7 makes it a drawer, and the one new
  sentence, the rail's "About this app" note, stays until the owner reads it** *(Recommended)*.
- **Hide the rail on a phone until task 7.** A phone would lose its only way to the other pages.

**Selected: across the top for now.** The note reads: "What public forest maps say about a farm
plot since the end of 2020, with every source named. It shows what each map says; the conclusion is
yours." It is new wording the owner has not read.

## Q10. Task 4: the lookup page's new words

The plan says the page title, its one sentence and the button labels are written in task 4 and
read by the owner. The owner is away.

- **Write them now, plainly, and mark them for the owner's reading** *(Recommended)*. Title "Look
  up a plot", the rail's name for the page. Sentence: "Give a plot, a spot or a country, and see what
  each named public forest map shows there since the end of 2020. Nothing you send is stored." Ways:
  Draw, Circle, File, Spot, Country. One button, "Look up", replacing "Look up this plot", "Look up
  circle" and "Look up file". The drawing hint moved behind an info button, "How to draw", with its
  words unchanged.
- **Keep the old title and the three sections' sentences.** They describe three cards that no longer
  exist.

**Selected: the new words, for the owner to read.** No sentence a result shows changed;
`scripts/result-text-browser.mjs` compares them letter by letter with a copy taken before the task.

## Q11. Task 5: the file check page's new words, and a count chip at zero

- **Two section titles, "The file" and "What the check found", and a grey chip counting faults,
  shown at zero too ("0 faults")** *(Recommended)*. The count is worked out by code from the
  check's own list; the chip is the grey fact chip, never green or red.
- **Hide the chip when there is no fault.** A count that appears and disappears is a thing that
  jumps, and "always visible" is the plan's wording.

**Selected: the two titles and an always-shown grey chip, for the owner to read.**

## Q12. Task 8: how a page change is carried

- **Odyss's way, adapted: one small file starts every page change through the browser's own view
  transition** *(Recommended, as the plan says)*. React's own component only if this app's cached
  pages break it.
- **React's `<ViewTransition>` component in each page.** Odyss turned it down untested; the plan
  keeps it as the fallback.

**Selected: one file, `src/lib/transition.ts`.** It worked with this app's cached pages in the
sealed browser check: the new page slid in and the old one faded out on both directions. The
browser's back and forward buttons change page with no movement, as Odyss's trimmed copy would
need more code to slide them.
