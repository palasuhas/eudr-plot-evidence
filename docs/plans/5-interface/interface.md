# Plan 5: the interface

**Later decision, 2026-11-19.** The owner changed the entry flow. The landing page introduces Deforest Lens at `/` and links to the lookup workspace at `/lookup`. The earlier tool-first decision below records the original plan.


*Written 2026-11-16, and revised the same day after a full study of Odyss and of the free libraries.
Tasks: [`interface-tasks.md`](interface-tasks.md). Nothing here is repeated there.*

*The owner has not approved this plan as a whole. On 2026-11-16 the owner asked for an unattended
run to build what is feasible of it. What the owner settled is under* Settled on 2026-11-16*; the
rest is under* Open questions *at the end.*

**Purpose.** A person arriving at Deforest Lens today meets one long page of stacked cards: a map, three forms,
a file check, a spot lookup and a country lookup, all the same weight, in a default typeface and
placeholder greys. Nothing says where to start, the map scrolls away while the result is read, and
there is nowhere for saved plots to live. This plan gives the app one clear place for each job, a
map that stays in view beside its result, and a look of its own, so a first-time visitor can look up
a plot without instructions and a returning one finds their plots where they left them. It carries
over what eleven weeks of the owner's corrections taught on Odyss, so the same lessons are not paid
for twice.

**Summary.**

- **One workspace: a rail, the map, a reading pane.** A left rail moves between pages, the map is the
  large centre with the ways to give a plot beside it, and the result opens in a pane on the right.
  On a phone the rail is a drawer and the result slides up over the map.
- **A pistachio palette, measured from photographs.** Shell creams for every layer, skin plum as the
  accent, hull brown in small amounts. Green is not an accent: it keeps its usual meaning. The share
  of each colour on a screen, and in the one gradient, is measured from the photos too.
- **Odyss's system, not Odyss's look.** Its closed sizes, corner rule, button tiers, motion lengths,
  contrast floors and working method come over, each recorded in
  [`odyss-design.md`](odyss-design.md). Its navy, coral, logo and landing page stay behind.
- **No runtime package, and one for checking.** The browser's own dialog, pop-over and page
  transitions cover every control, and Next.js already hosts the font. `axe-core` is added for
  development only, to check accessibility. Each library was checked in
  [`libraries.md`](libraries.md).
- **The first five tasks can be built now,** since plan 4's pull request is merged; the rest wait
  for plan 4's later features. The last task takes over plan 4's task 20, the review of the interface.

## What Odyss taught

This section is here because the owner asked that Odyss's whole design history be the reference, and
then that it be studied in detail. It concludes that eight preferences explain nearly every
correction the owner made there, that the system those corrections produced is small and closed, and
that one part of it disagrees with this project's own convention. The full study is
[`odyss-design.md`](odyss-design.md); this section holds only what the plan builds from it.

**The owner's taste, in eight lines.** Premium and minimal with few accent colours. Colour off the
furniture. One loud button. Labels quieter than values. Lines, not boxes. Nothing jumps. No empty
space. Smaller, then shorter.

**What comes over, and where the plan uses it.**

| From Odyss | What it means here | Task |
|---|---|---|
| A closed list of what colour may mean; a missing value is grey | Plum means "press this", rose "the app refused or failed", grey a missing value. Nothing else carries colour | 1, 2 |
| Contrast held by a test, with separate floors for text, layers, states and lines | The same floors go into this app's contrast check, and two of Odyss's known misses are closed | 2 |
| Four solid text tiers, never opacity | Ink, body, muted and faint, each far above its floor | 2 |
| Six type sizes with the framework's own switched off | 32, 24, 17, 15, 13 and 12; a seventh cannot be typed | 2 |
| A corner is a quarter of the control's height | 8 on every control, 12 on a panel, 6 on a tooltip | 2 |
| Three control heights, by place and never by importance | 36, 32 and 28, each 4 taller on a phone | 2, 7 |
| One loud button, an edge for a real second choice, grey for the rest | "Look up" is the one fill; "Save plot" takes the edge; the rest are grey or bare words | 3, 4 |
| One file of shared styles; width belongs to the caller | Buttons, fields, chips and the segmented control each have one shape | 3 |
| Hand-drawn icons on one grid, taking the colour of their words | Adapted from Odyss's own icon file; every glyph-only control is named | 3 |
| A note beside what was clicked; a dialog for a question | Notes use the browser's pop-over; "delete my data" uses the browser's dialog | 3, 6 |
| The focus ring shows only while the keyboard is in use | Same rule, same small script | 3 |
| The window never scrolls; a title holds still | The pane and the result scroll; nothing above a result moves when it arrives | 3, 4 |
| A table is lines, a quiet pinned header and right-aligned numbers | The yearly loss table, the fault list and the whole-file table | 4, 5 |
| A chip states a fact; a warning is a chip with its count | The fault count sits on its section's header | 5 |
| The phone is a size up, with buttons as wide as their words | Same rules; the result is a sheet from the bottom edge | 7 |
| Four motion lengths, two curves, one entrance, held by a test | Same values; a page change slides, the theme crossfades | 8 |
| The five-second test, before and after | Run on every page at the start and the end of the review | 9 |

**Where Odyss and this project disagree.** Three places, each settled or raised below.

- **Light-mode layers.** Odyss's cards rise towards white on an off-white page, and only a hover or
  a chosen thing goes darker. This project's convention steps every layer darker in light mode
  ([`../../decisions/screens.md`](../../decisions/screens.md#a-layer-steps-darker-in-light-mode-and-lighter-in-dark-mode)).
  The plan builds to the convention, the owner's later word, and raises it as the first open
  question, because the owner liked both.
- **The smallest type.** Odyss's caption is 11 pixels. This repo's measured reference,
  [`../../reference/type-and-space.md`](../../reference/type-and-space.md), puts the floor at 12. The
  plan uses 12.
- **Things that happen unasked.** Odyss's tour opens by itself and its first result is held for a
  moment. Both bend this project's rule that nothing happens by itself, and neither comes over.

**What Odyss got wrong, and is not copied.** White text on the pale end of its button gradient
falls under the contrast floor. Its control outlines are well under the 3 to 1 that the standard
asks of a control's edge. Its motion lengths were checked by machine and never judged by eye.

## The shape

This section says what is built and why the parts fit. It concludes that the app becomes four pages
in one frame, with the lookup as the home page, and that every result keeps the words and order it
has today.

**The frame.** A rail on the left, 224 pixels wide, holds the app's name, then *Look up a plot*,
*Check a plot file*, *Saved plots* and *Sources and method*, with the theme switch and the account at
its foot. Every row has an icon. The rail is the layer below the page. Under 768 pixels it is a
drawer behind a menu button. The window itself never scrolls.

**Look up a plot** is the home page. Its centre is the map. Above the map, one segmented control
picks how the plot is given: *Draw*, *Circle*, *File*, *Spot* and *Country*, so the three lookups
that are separate cards today become one control with one button, "Look up". The fields for the
chosen way sit in a slim strip between the control and the map; *Country* needs no map and shows its
form in the map's place. The result opens in a reading pane on the right, about 400 pixels wide,
that scrolls by itself and can be closed: the plot's size, each map's line under its *evidence* or
*background* label with its source beneath, the satellite pictures on request, then *Print evidence
sheet* and *Save plot*. Until the first lookup the pane is closed and the map has the room.

**Check a plot file** is two headed sections split by a hairline, because its result is a table, not
a map: the file and its options above, the list of faults below with the fault count as a chip on
the section's header, the corrections with their tick boxes, and the whole-file lookup's table
scrolling inside its own frame.

**Saved plots** is a table-shaped list that scrolls inside its frame, one row per plot with its
dated results, opening a plot in the reading pane of the lookup page.

**Sources and method**, the privacy page and sign-in are plain reading pages in the same frame, text
capped at about 70 characters a line.

| Part | Why it is this way |
|---|---|
| The map stays, the pane scrolls | Reading a result while seeing the plot is the product. The rule that the window never scrolls makes it possible |
| One control for five ways in | Today each way has its own card and its own button, so the page has five equal starts. One control gives one start and one loud button |
| A reading pane, not a result card below | The atlas already opens any row in a pane on the right, and Odyss keeps work against a table in a side column. A phone gets the same pane as a sheet from the bottom edge |
| The file check is its own page | Its table needs the width, and a person checking a file is not looking at a map |
| A rail, not a top bar | Saved plots and the account need a place that stays in view, and it is the shape the owner already knows |
| The theme switch at the rail's foot | Odyss floats it at the top right of the content, where this app's reading pane opens. The foot costs no page height either |

**The palette.** Colours come from the pistachio: the shell's creams and tans for the page and every
layer on it, the purple skin for the accent, the hull's brown in small amounts. Task 1 finds a few
freely licensed photographs, saves them with their source and licence, and measures from them both
the colours and the share of the picture each one covers. That share sets how much of a screen each
colour may take, and the split of the one gradient, which appears on the main button only. A draft
made without photographs was shown to the owner on 2026-11-16 and is task 1's placeholder: shell
`#FBF8F1`, `#F1EBDD`, `#E6DECC`, `#DAD0BA`; ink `#2A1C24`; muted `#5A4A4F`; plum `#6F3F62`; brown
`#7A5A36`; rose `#A12D4B` for a refused input; in dark mode `#16120E`, `#25201A`, `#352E26`,
`#463D33`, ink `#F2ECE0`, muted `#CBC0B0`, plum `#DDB0D3`, brown `#DDBE8E`, rose `#F08CA8`.

**How the layers shade.** A layer on another steps darker in light mode and lighter in dark mode, at
every depth: page, panel, control, menu. A hover inside any of them steps one further the same way,
which is also the rule the owner gave Odyss. Solid shades cover the layers content scrolls under;
washes of the text colour cover the rest. In light mode a floating thing also gets a hard rim and a
soft shadow; in dark mode it gets a one-pixel lighter rim and no shadow, because a blur darkens what
is already dark. A tooltip leaves the ladder and inverts.

**Contrast.** The floors are Odyss's, held by this app's contrast check: 4.5 for text on every layer
it can sit on, 3 for a missing value or a glyph, 1.05 between layers, 1.1 for a state and in the
right direction, 1.12 for a hairline. Two things go further than Odyss: both ends of the gradient
hold white text at 4.5, and a field's outline reaches 3 to 1 on the layer it sits on.

**Green.** Green is not an accent (owner, 2026-11-16). It is kept for the meaning people already
give it. Where exactly it may appear is the second open question below, because a green "passed"
beside a map result would be the verdict this project's rules forbid. Odyss allowed green for one
thank-you tick and nothing else, and showed a finished step as a grey tick with a word.

**The map wears the palette too.** The plot's outline and the drawing handles take the accent, so the
plot reads as the person's own mark on a neutral map.

**Type.** Public Sans for everything, served by the app through `next/font`, in three weights, with
digits that line up in tables set once for the whole page. The atlas uses it, so the app and the
dashboard read as one family.

**Controls are the browser's own where one exists.** The dialog, the drawer and the phone's sheet are
the browser's dialog element, which already traps focus, closes on Escape and switches off the page
behind. A note is the browser's pop-over. The segmented control is a group of radio buttons, so
arrow keys work with no code. The account menu is a pop-over holding ordinary buttons, not a true
menu, and the country choice stays a plain field: a true arrow-key menu and a searchable box are the
two controls most often built wrongly by hand.

**Motion.** Four lengths chosen by how far a thing travels: 120 ms for a hover or a press, 240 for a
small surface arriving, 160 for it leaving, 480 for anything that travels. Two curves and one
entrance, a 4-pixel rise. A button shrinks to 98% when pressed. A note rises in and sinks out. A
drawer or sheet slides with no fade. A page change slides the new page 24 pixels in from the side
the person went, and the rail never moves. The theme crossfades. Nothing loops, bounces or plays
unasked, and with reduced motion asked for everything is cut. The full catalogue is in
[`odyss-design.md`](odyss-design.md#motion).

**Words.** No sentence a result shows is changed by this plan. Titles, button labels and the one
plain sentence under each page title are written in task 4 and read by the owner, in sentence case,
with one name per thing.

## The order

This section is here because the order protects the deadline. It concludes that the palette and the
tokens come first, since every later screen is built from them, and that the lookup page comes
before the others, since it is what a grader opens.

1. Photographs, the measured palette and the swatch page. This can start today: it touches no code
   plan 4 is changing.
2. Tokens for colour, type, size and motion, with the contrast and motion checks holding them.
3. The frame: rail, drawer, theme switch, shared buttons, fields and icons.
4. The lookup workspace, then the file check.
5. Saved plots, sign-in and the reading pages, once plan 4 has built them.
6. The phone layout and motion across all of them.
7. The review that was plan 4's task 20, on the new screens.

**What each step waits for.** The owner first chose to build this plan after plan 4's features were
on a preview, so that two sessions never edit the same screen. The owner then asked for an
unattended run to build what is feasible. This revision reads the two together, and that reading is
Claude's: steps 2 to 4 wait only for plan 4's open pull request, PR #4, to be merged into `main`,
because the screens they restyle are all in it and the session that built it has finished. PR #4
was merged later on 2026-11-16, so those steps are free to start. Step 5
waits for plan 4's sign-in and saved plots. If the owner meant the stricter reading, the task list's
*blocked by* lines are the only thing to change.

## Deliberately not in this plan

- **A landing page.** The tool is the first thing a visitor sees (owner, 2026-11-16). One sentence
  under the title does the explaining.
- **A component library.** shadcn/ui, Radix, Base UI and the rest each bring a second way to do
  what the browser now does. Base UI is held in reserve for one case, named in
  [`libraries.md`](libraries.md#the-smallest-set-of-additions).
- **The sheet and toast packages.** Vaul is unmaintained by its own README, and Vaul and Sonner each
  add a style block this app's script policy refuses.
- **A motion library and the effect libraries.** A slide and a fade need no package, and beams,
  spotlights and rolling numbers read as salesmanship on an evidence tool. A number must never be
  seen passing through wrong values.
- **An icon package.** About twenty glyphs, drawn in one file as Odyss did.
- **Hover tooltips on anything but a glyph-only control.** A section's explanation is a note opened
  by a press, which a phone can open too.
- **A logo.** The app's name is still its working name. The rail shows it as words.
- **A first-visit tour and a held first result.** Both make something happen that nobody asked for.
- **Changing what a result says,** or adding any colour, icon or badge to a result line.
- **Restyling the printed evidence sheet.** It stays dark ink on white paper, as plan 4's task 14
  built it; only its typeface follows.
- **Recolouring the basemap.** Possible, but a second design job on a style someone else maintains.
- **Dragging the phone's sheet down with a finger.** A close button, Escape and a tap outside
  dismiss it.

## Settled on 2026-11-16

- **This is plan 5, built after plan 4's features** (owner), against starting in parallel or folding
  it into plan 4. Later the same day the owner asked for an unattended run of what is feasible; how
  the two are read together is under *The order*.
- **The layout may be reshaped, with no separate landing page** (owner).
- **The lookup is a rail, the map and a reading pane** (owner), against Odyss's two stacked sections
  and against a top bar with no rail.
- **The palette is the pistachio's:** shades of plum, green and brown taken from nature, with the
  share of each colour and the gradient's split taken from pictures (owner, in their own words:
  "take pistatios' colors as reference … pick the color palette from the nature along with ratio of
  color compostion when using gradient referring to the pictures"). This replaces the atlas's fig
  palette as the app's source, which the request first named.
- **A session finds the photographs** (owner), saves them with source and licence, and measures them.
- **A gradient appears on the main button only** (owner).
- **Green carries its industry-standard meaning and is not an accent** (owner).
- **The typeface is Public Sans** (owner), against Figtree headings and against keeping Geist.
- **Odyss is studied in full, and the free libraries are checked thoroughly** (owner). The two
  studies are in this folder, and this plan was revised from them.

## Open questions

- **Light-mode layers: darker at every step, or Odyss's white cards?** The convention of 2026-11-10
  says darker. Odyss, which the owner asked to be the reference, puts a white card on an off-white
  page and saves darker for hovers. Claude's recommendation: keep the convention, since it is the
  owner's later word and the atlas is built on it; task 1's swatch page shows a card both ways so
  the owner can overrule it on sight.
- **Where may green appear?** The owner asked for green to mean what it usually means, "like
  passed". `CLAUDE.md` forbids any result showing a verdict, a badge or a colour that reads as one.
  Claude's recommendation: green confirms only an action the person took (saved, downloaded, signed
  in), and may mark a file-check rule that found no fault, in a sentence naming the rule; it never
  appears on a map result, a number or a plot. If the owner wants green on results, `CLAUDE.md`'s
  rule has to change first, and that is the owner's to say.
- **The gradient's two colours.** With green out of the accents, the draft's green-to-plum blend no
  longer stands. Claude's recommendation: skin plum into hull brown, split by their measured shares,
  decided when task 1 shows the measured colours.
- **Are amber and rose both wanted?** Odyss kept amber for "the input is odd" and red for "the app
  failed". Recommended here: rose for a refusal or a failure, and wording for the rest, until a
  case needs amber.
- **`axe-core` as a development package.** It needs the project's five checks and an entry in
  `docs/decisions/code.md`. Recommended: add it in task 9. Its `npm audit` check has not been run.
- **How a page change is carried.** Odyss wraps the browser's page transition in one small file, so
  the theme and a page change go through one path. The installed React now has its own component
  for it, which Odyss turned down untested. Recommended: Odyss's one file, tried first in task 8;
  React's component only if this app's cached pages break the first.
- **A quieter basemap.** OpenFreeMap's pale grey style would make a plum outline stand out more than
  today's greens and yellows. It may be a one-word change; whether the app's map relay passes it was
  not checked.
- **Spot and country as ways in, or pages of their own.** The shape above folds both into the lookup's
  control. A country lookup shows no map, so it may sit better as a rail page.
- **Public Sans's upkeep.** Its repository is reported as no longer actively developed. A finished
  typeface does not rot, so the plan keeps it, and task 2 tests that its digits line up.
- **The deadline.** The course ends on 24 November and plan 4's sign-in is not built. If time runs short, tasks 8, 7 and 6 are the ones to cut, in that order; the owner decides.
- **The product's name** is still the working name, so the rail's wordmark may change.
