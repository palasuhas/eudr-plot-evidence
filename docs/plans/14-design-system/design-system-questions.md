# Plan 14: the design system's questions

**Purpose.** The app's look had drifted: 27 text sizes against a scale of six, 16 corner roundings,
92 gaps, and three ways of styling. Before anything is tidied, the owner chose which values the app
may use and how a component gets its look, so the cleanup moves every screen towards one agreed
system rather than towards a guess. This file keeps those answers and the reasons, so a later
session builds to them.

**Summary.**

- The owner answered eight questions on 2026-12-13, all put in the question panel with the numbers
  from the design inventory in front of them.
- Text gets two display sizes on top of the six. Corners gain a large step, 16 pixels. Gaps snap to
  a written list in 4-pixel steps, plus 2 and 6 pixels.
- Four weights, every colour from the palette, two shadows. The map's controls take the float shadow.
- One way of styling: classes and shared looks, with a page style file kept only where classes say
  a thing badly.
- The reference page lives in the app at `/design`, shown on a laptop and on preview links, and
  hidden on the public site (DS-Q9, asked in task 3).

The numbers come from `scripts/design-inventory.mjs`, read from `main` at `e67ce529`. It is a text
search of `src/`, not the running app. Question ids carry a `DS-` prefix so they cannot clash with
other plans' ids.

## DS-Q1. Text sizes: how should the scale handle big headings?

**The question.** In plan 6 the owner closed the scale at six sizes: 32, 24, 17, 15, 13 and 12
pixels, each one step up on a phone ([`redesign.md`](../6-redesign/redesign.md)). Since then the
landing page's headings have come to grow with the window, up to 88 pixels for the hero title. The
lookup page's title grows from 25 to 34. Together these add 13 sizes outside the scale.

**The options.**

1. **Add two display sizes** *(Recommended)*. Two named heading sizes that grow with the window
   between fixed limits: one for the landing hero, one for the landing sections and the lookup
   title.
2. **Keep the scale at six.** The landing hero title drops to 32 pixels and loses its poster look.
3. **The landing page stays free.** The scale rules the app's screens only.

**Taken:** 1. This reopens plan 6's closed scale, by two sizes.

**Why.** The landing page keeps its poster feel, and its type comes under the system instead of
staying unmanaged. The other strays are near-copies that fold into the nearest size: 15.2 to 15,
24.8 to 24, 28 to the smaller display size, and 16 to 15 or 17 by place. Three exceptions stay,
each named in the scale:

- 16-pixel form fields, which stop an iPhone zooming in.
- The print page's size, which is in points.
- The chat's source number, which is set relative to the text it follows.

## DS-Q2. Corners: should a larger corner join the scale?

**The question.** The scale has 6 (small marks), 8 (buttons and fields), 12 (cards and panels) and
fully round. The lookup box and the result card use 16 to 17.6 pixels, which makes them read as the
page's main object.

**The options.**

1. **Add a large corner, 16** *(Recommended)*.
2. **Keep the scale as it is.** The lookup box and result card drop to 12.

**Taken:** 1. The scale becomes 6, 8, 12, 16 and fully round.

**Why.** A page's main object keeps what sets it apart from the tiles around it, and any later main
object gets the same corner. The rest fold in: 7 and 9 to 8, the chat bubbles' 10.4 to 12, and the
slider track, splitter handle and colour swatch to fully round.

## DS-Q3. Gaps and padding: which scale?

**The question.** No gap scale was written down. Classes typed in place mostly use 4-pixel steps
(205 of 235 uses). The rest are 2, 6 and 10 pixels, mostly inside small controls. The page style
files use their own fractions, such as 5.6, 7.2 and 10.4 pixels.

**The options.**

1. **4-pixel steps, plus 2 and 6** *(Recommended)*: 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64.
2. **Strict 4-pixel steps.** The shared label, field and table looks shift.
3. **8-pixel steps, 4 for tight spots.** The most visible change to screens already approved.

**Taken:** 1.

**Why.** It matches what the classes already use, keeps the shared looks unchanged, and still gives
the page style files' fractions one place each to snap to. The 2 and 6 are for fine spacing inside
small controls only.

## DS-Q4. Text weights: where does 650 go?

**The question.** Six weights are in use. Two are in-between weights found only on the lookup page
and the landing footer: 650 (6 uses) and 750 (2 uses). 750 folds into 700 either way.

**The options.**

1. **Four weights, 650 becomes 600** *(Recommended)*.
2. **Four weights, 650 becomes 700.**
3. **Keep 650 as a fifth weight.**

**Taken:** 1. The weights are 400, 500, 600 and 700.

**Why.** The result's table headings and caption become semibold, the same weight as every other
tile title in the app.

## DS-Q5. Colours: what does the headline figures' wash become?

**The question.** The lookup result's headline figures sit on a pale rose-to-sage wash. Its colours
are typed by hand in `LookupWorkspace.module.css`, so every palette gets Paper and moss's wash. The
palette already has a stronger wash that marks a chosen thing.

**The options.**

1. **Its own named palette colour** *(Recommended)*.
2. **Reuse the chosen-thing wash.**
3. **Drop the wash.**

**Taken:** 1.

**Why.** The figures look as they do today in Paper and moss, each palette can set its own, and
"chosen" keeps its stronger wash, so the two meanings never mix.

## DS-Q6. Colours: where does the map legend's green live?

**The question.** The map's layer menu shows a green square beside "JRC forest cover · 2020". Its
colour, `#4d9221`, copies the colour that map draws with. It is typed into `PlotMap.tsx`.

**The options.**

1. **A named map colour in the palette file** *(Recommended)*.
2. **Leave it in the map's code**, as an exception the guard check allows.

**Taken:** 1. It is named after its map and is the same in every palette and theme, because it must
match the map's own picture. Later legend colours go beside it.

**Why.** Every colour then comes from one file. The other hand-typed colours need no question: the
chat's fade mask is a mask, not a colour, and the draw guide's dark spotlight joins the scrim colour.

## DS-Q7. Shadows: what do the map's controls use?

**The question.** The app has two shadows: card (faint, and off in dark mode) and float (a rim and a
deep shadow). On 2026-11-21 the owner gave float to the note over the map, because it had no
contrast there. The map's zoom buttons and credit use a thin line and the card shadow, so in dark
mode they have only the line.

**The options.**

1. **Float, like the note** *(Recommended)*.
2. **Card, as today.**

**Taken:** 1. Everything over the map takes float.

**Why.** The controls stand off the map in both themes, as the note already does. The other two
hand-made shadows need no question: the lookup toolbar's outline becomes a plain border, and the
drawing guide's pointer takes float.

## DS-Q8. Which way of styling is the one way?

**The question.** A component gets its look from the shared looks in `ui.ts`, from classes typed in
place, or from a page style file. There are 10 page style files, the lookup page's at 772 lines. 18
of 57 files mix two ways. Most off-scale values live in the page style files, where nothing stops a
hand-typed size.

**The options.**

1. **Classes and shared looks; style files only where needed** *(Recommended)*.
2. **Classes and shared looks only.** Every page style file is deleted.
3. **Keep all three, enforce the scale.**

**Taken:** 1.

**Why.** It is one way, with a narrow, named exception, and without rewriting approved screens line
by line. A page style file stays only for what classes say badly:

- the map library's own parts;
- print;
- complex "when this contains that" rules;
- an animation of several parts on one timeline, such as the draw guide's. Added by the owner
  in task 4 (2026-12-13), choosing to keep the guide's keyframes in their own file.

What stays in those files may use only the scale's named values, and the guard check (step 6 of the
approach) enforces it.

## DS-Q9. Where does the reference page live?

**The question.** Asked at the start of task 3. The reference page draws every value and shared
look, with a line on when to use each, and must not drift from the code.

**The options.**

1. **An app page at `/design`, hidden on the public site** *(Recommended)*. Drawn by the app, so
   always true; shown on a laptop and on Vercel's preview links.
2. **An app page, public.** The same page, also on the public site.
3. **A generated file in the plan folder.** Ships nowhere, but needs a build to get real styles and
   draws shared looks by copying class names.
4. **A Claude artifact.** Easy to share, but nothing in the repo keeps it in step.

**Taken:** 1 (owner, 2026-12-13).

**Why.** Only the app can draw the shared looks with their real components, so only an app page
cannot drift. Hiding it keeps the public site to what a visitor needs. Nothing on it is secret:
every value is already in the stylesheet any visitor downloads. The public site answers 404 for it,
by the proxy (`src/proxy.ts`), since a page rendered under Suspense cannot send its own 404.

## Asked and answered during the unattended run (2026-12-14)

**Purpose.** On 2026-12-14 the owner asked for the rest of plan 14 to run unattended. These
questions came up during that run. Each was answered with its recommended option so the run could
go on, and is kept here for the owner to review. Any of them can be undone by reverting its task.

## DS-Q10. Does the lookup task split in two?

**The question.** From task 9, and the plan's open question. The lookup's style file holds the
start page, the intake row, the toolbar, the result and its phone sheet. The plan said the task
splits into "start and intake, then the result" if its first pictures show many changes.

**The options.**

1. **One task** *(Recommended)*. The pictures show few changes: a larger title and figures,
   lighter table headings, and spacing moved by a pixel or two.
2. **Two tasks.** Start page and intake first, then the result, each with its own pictures.

**Taken:** 1, without the owner.

**Why.** Splitting buys a smaller review only when there is a lot to review. Here the before and
after pictures differ in a handful of named places, so one set of pictures is easier to check.

## DS-Q11. Which size do the lookup's headline figures take?

**The question.** From task 9. The figures in a plot result's boxes and on a country's page ("62%",
"924,240 hectares") were 28 pixels, off the scale.

**The options.**

1. **The smaller display size** *(Recommended)*. DS-Q1 named this fold: 28 goes to the smaller
   display size. It grows with the window, from 28 on a phone to 40 on a wide screen.
2. **32, the largest fixed size.** A little larger than today at every width.
3. **24.** A little smaller, so the figures stand out less.

**Taken:** 1, without the owner.

**Why.** It is the fold the owner already chose in DS-Q1, so it adds no new decision. On a phone
the figures stay 28; on a laptop they grow to about 38 to 40. If they read too large beside the
map, option 2 is a one-line change.

## DS-Q12. How much of the lookup's style file moves into classes?

**The question.** From task 9. P14D-8 keeps a page style file only for the map library's parts,
print, complex "when this contains that" rules, and animations. Most of the lookup file's rules
change an element by the state of the whole page: the start page, a result being open, the chat
being open, a touch screen.

**The options.**

1. **Fold every value; move the looks that stand alone** *(Recommended)*. Every value comes onto
   the scale. Looks that belong to one element and no page state (the help line, the radius
   buttons, the confirmation box, the country's tables, the splitters) become classes. Rules that
   depend on the page's state stay in the file, as P14D-8 allows.
2. **Move everything a class can say.** State rules become classes with data-attribute variants
   spread through four components.
3. **Fold values only.** The file keeps every rule.

**Taken:** 1, without the owner.

**Why.** It meets P14D-8 without rewriting an approved screen line by line, which DS-Q8 warned
against. Moving the state rules would spread one page's layout across four files, harder to read,
for no change on screen.

## DS-Q13. May task 9 merge before the owner approves its pictures?

**The question.** From task 9. Its done line asks for the owner's approval of the lookup pictures,
and the owner is away.

**The options.**

1. **Leave task 9 on its own branch, pushed, with its pictures ready** *(Recommended)*. Task 10
   waits for the approval.
2. **Merge it now**, and let the owner review afterwards.

**Taken:** 1, without the owner.

**Why.** Every earlier task merged only after the owner saw its pictures; merging first would skip
the one check the owner kept for themselves. Task 10 builds on all nine, so it waits too.
