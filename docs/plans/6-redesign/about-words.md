# Plan 6: the About page's words

*Drafted 2026-11-16 by Claude during the unattended run of [plan 6](redesign.md), for
[task 11](redesign-tasks.md#11-to-do-about-deforest-lens). **Approved by the owner on 2026-11-18**, with the
four changes listed below.*

**Purpose.** The About page is built only once its words are approved (P6D-17). This file is
those words, as the owner approved them, so task 11 builds the page to them and nothing else.

**Summary.**

- The sections follow the mockup "About Deforest Lens_ EUDR Evidence Guide": a line in brief, what the app
  does, who it is for, and how it works.
- Every sentence is something the app does once plan 4 is on `main`. The mockup's own claims are
  left out: the app is not an EU service, does not follow or check "the EUDR requirements", and
  makes no plot "verified".
- No tick or label sits beside any claim, as the task asks.
- Its storage and AI lines describe plan 4's saved plots and AI text, which reached `main` by
  PR #9 at `4201094` on 2026-11-19, so the page can be built now.
- Updated at the owner's request on 2026-11-24: distinguish country background from plot input,
  explain coordinate extraction, temporary sign-in counts and the separate shipment preview.
  The approval record below preserves the original decisions; *The words* holds the current copy.

## The owner's changes, 2026-11-18

Asked in the question panel; each answer was the recommended option.

| Id | Point | Owner's answer |
| --- | --- | --- |
| P6A-1 | "Nothing kept" stops being true once plan 4 saves plots and their files. | Say what plan 4 does: kept only when a signed-in person saves. |
| P6A-2 | The title said "About Deforest Lens", a name the rest of the app never shows. | "About" plus the on-screen name, so task 15's new name is one change. |
| P6A-3 | "Get in touch" had no address to give. | Leave the section out until there is one. |
| P6A-4 | The draft said nothing about plan 4's AI text. | Add one line: the AI only rewords, and its text is labelled. |

The rest of the draft was approved as written, "Print an evidence sheet" and "make the fixes … in
a copy" included.

## The words

### Title and line under it

- **About Deforest Lens**
- What this app is, what it does with a plot, and what it does not do.

### In brief

Deforest Lens shows what named public forest maps and satellite pictures say about a farm
plot since the end of 2020, and checks a plot file against the rules on the EU's own pages. It
draws no conclusion: each line says what one source shows, and the reading is yours.

### What it does

- **Look up a plot.** Draw a plot, give a circle, or paste or upload coordinates or a plot file,
  and see what each map shows there, each figure with its source. The Countries page gives country background.
- **Check a plot file.** See every rule on the EU's own pages that each plot in a file breaks, with
  the page that states it, and have the app make the fixes that have one right answer, in a copy.
- **Print an evidence sheet.** Print one plot's result with its outline, the date and time of the
  lookup, and every source.

### Who it is for

- **People who send plot files under the EU's deforestation regulation**, and want to see what
  public maps show about each plot before they do.
- **Anyone checking a plot file**, who wants each fault named with the EU page that states it.

### How it works

- **Named sources only.** Every figure comes from a public map or list, named under it with its
  version and licence. The Sources and method page lists them all.
- **No conclusion.** The app never says a plot is compliant, deforestation-free or low risk. A
  label says only what one named map shows.
- **Code checks; AI explains.** Code finds every map figure and file fault. AI explanations are
  labelled AI-generated and hold no numbers. If code cannot read coordinates in your text, Look up
  can ask the AI to find them; you check them before any map is searched. Sources and method explains what is sent.
- **You choose what to keep.** Ordinary lookups are not stored unless you save a plot. Temporary
  sign-in attempt counts help stop password guessing. Saved plots and their files stay until you
  delete them, and an account unused for a year is erased. The separate shipment preview, where
  enabled, keeps temporary records; Sources and method explains its limits.

## Not checked

- The storage line was written from plan 4's task list (tasks 8, 9 and 26), not from its code or
  a run on `plan/finish`. Task 11 checks it against the built app before the page ships.
- "Paste a file" matches the check page's wording; the lookup's File tab was not opened to confirm
  it also takes a pasted file.
