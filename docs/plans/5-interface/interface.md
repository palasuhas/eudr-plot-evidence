# Plan 5: the interface

*Written 2026-11-16. Tasks: [`interface-tasks.md`](interface-tasks.md). Nothing here is repeated there.*

*Not yet approved. What the owner settled while it was written is under* Settled on 2026-11-16*; the
rest is under* Open questions *at the end.*

**Purpose.** A person arriving at S3 today meets one long page of stacked cards: a map, three forms,
a file check, a spot lookup and a country lookup, all the same weight, in a default typeface and
placeholder greys. Nothing says where to start, the map scrolls away while the result is read, and
there is nowhere for saved plots to live. This plan gives the app one clear place for each job, a
map that stays in view beside its result, and a look of its own, so a first-time visitor can look up
a plot without instructions and a returning one finds their plots where they left them. It carries
over what five weeks of the owner's corrections taught on Odyss, so the same lessons are not paid
for twice.

**Summary.**

- **One workspace: a rail, the map, a reading pane.** A left rail moves between pages, the map is the
  large centre with the ways to give a plot beside it, and the result opens in a pane on the right.
  On a phone the rail is a drawer and the result slides up over the map.
- **A pistachio palette, measured from photographs.** Shell creams for every layer, skin plum as the
  accent, hull brown in small amounts. Green is not an accent: it keeps its usual meaning. The share
  of each colour on a screen, and in the one gradient, is measured from the photos too.
- **Odyss's rules, not Odyss's look.** One loud button per screen, quiet labels, a page that never
  jumps, one way of moving, a phone layout a size up. Its navy, coral, logo and landing page stay
  behind.
- **No new package.** Public Sans through the font loader Next.js already has, icons drawn by hand as
  Odyss did, and motion in plain CSS.
- **It is built after plan 4's features are on a preview,** and takes over plan 4's task 20, the
  review of the interface.

## What Odyss taught

This section is here because the owner asked that Odyss's whole design history be the reference. It
concludes that the history yields about a dozen rules worth carrying, most of them corrections the
owner made after seeing a screen, and that Odyss's brand must not come with them. A research agent
read Odyss's decision files, plans, stylesheet and git history on 2026-11-16; the token values, the
label rule and the headings cited below were then checked against Odyss's files by this session.
Paths are in Odyss's private repository.

**Rules to carry**, each with where Odyss recorded it:

| Rule | What it means here | Odyss source |
|---|---|---|
| One loud button per surface | "Look up plot" is the only filled button on the workspace. A real second choice gets an outline, the rest are grey | `docs/decisions/buttons.md#one-loud-button-a-blue-edge-and-grey-for-the-rest` |
| Chrome is grey | The rail, tabs, toggles and icons carry no accent colour | `docs/decisions/buttons.md#the-chrome-stops-being-accent-coloured` |
| Labels must not outweigh values | Field labels are muted and small; table headers are not bold | `src/components/ui.ts`, `LABEL_SM` (owner, 2026-11-11) |
| No boxes inside boxes | A section is separated by a hairline and space, not by a card inside a card | `docs/decisions/components.md#the-dropzone-stops-being-a-box`, `layout.md#the-workspace-is-two-sections` |
| The window does not scroll | The pane, the result or a table scrolls inside its own frame; the map never leaves | `docs/decisions/layout.md#the-table-scrolls-the-page-does-not` |
| A title holds still | Content grows downward; nothing above it moves when a result arrives | `docs/decisions/layout.md#a-title-holds-still-and-the-block-grows-down` |
| A note opens beside what was clicked | Explanations are small pop-ups at the control, never a dialog over a dimmed page | `docs/decisions/components.md#a-note-opens-beside-what-you-clicked` |
| A warning is a chip with its count | The file check's fault count sits on its section header and filters the list | `docs/decisions/components.md#a-warning-is-a-chip-not-a-banner` |
| Motion says appeared, left or pressed | Four lengths by distance travelled, one slide for every move, nothing loops | `docs/decisions/motion.md#motion-says-a-thing-appeared`, `src/app/globals.css` |
| A missing value is grey | "Not available" is muted text, never amber or red | `docs/plans/sprint-3/5-ai-polish/ui-candidates.md`, U9 |
| The phone is a size up | Type and controls one step larger under 768 pixels wide, buttons as wide as their words | `docs/plans/sprint-3-post-feedback/mobile-fit/mobile-fit.md` |
| The page says what it is for and what comes next | A plain sentence under the title and a visible next step, from Odyss's five-second test | `docs/plans/launch/2-ux-pass/findings.md` |
| Contrast and motion are tests | Every text and layer pair is held to a floor by a script, not by eye | `docs/decisions/colour-and-type.md#the-contrast-floor-is-a-test-not-a-paragraph` |

**Numbers to start from.** Odyss's type scale after the owner found the app "zoomed in" is six steps:
32, 24, 17, 15, 13 and 11 pixels, with 13 the ordinary size. This repo's own measured reference,
[`../../reference/type-and-space.md`](../../reference/type-and-space.md), puts the floor at 12, so
this plan starts from 32, 24, 17, 15, 13 and 12. Controls are 36, 32 and 28 pixels high with a
corner radius a quarter of the height. Motion is 120 ms for a state change, 240 ms to arrive, 160 ms
to leave and 480 ms for anything that travels. The one breakpoint is 768 pixels.

**What stays behind.** The navy, blue and coral palette and its gradient, whose coral end failed the
contrast floor for white text; the logo and loader; Figtree; the globe and the landing page; the
entry card's tabs and paste box; the tour that opens unasked and the waiting floor, which were owner
calls for that product and bend this project's rule that nothing happens by itself.

**Where Odyss and this project disagree.** In light mode Odyss's cards step towards white. This
project's approved convention steps every layer darker in light mode
([`../../decisions/screens.md`](../../decisions/screens.md#a-layer-steps-darker-in-light-mode-and-lighter-in-dark-mode)).
The convention wins, as its own entry already says of the measured references.

## The shape

This section says what is built and why the parts fit. It concludes that the app becomes four pages
in one frame, with the lookup as the home page, and that every result keeps the words and order it
has today.

**The frame.** A rail on the left, 224 pixels wide, holds the app's name, then *Look up a plot*,
*Check a plot file*, *Saved plots* and *Sources and method*, with the theme switch and the account at
its foot. The rail is the layer below the page, as in Odyss. Under 768 pixels it is a drawer behind a
menu button.

**Look up a plot** is the home page. Its centre is the map. Above the map, one segmented control
picks how the plot is given: *Draw*, *Circle*, *File*, *Spot* and *Country*, so the three lookups
that are separate cards today become one control with one button, "Look up". The fields for the
chosen way sit in a slim strip between the control and the map; *Country* needs no map and shows its
form in the map's place. The result opens in a reading pane on the right, about 400 pixels wide,
that scrolls by itself and can be closed: the plot's size, each map's line under its *evidence* or
*background* label with its source beneath, the satellite pictures on request, then *Print evidence
sheet* and *Save plot*. Until the first lookup the pane is closed and the map has the room.

**Check a plot file** keeps Odyss's two-section workspace, because its result is a table, not a map:
the file and its options above a hairline, the list of faults below with the fault count as a chip
on the section's header, the corrections with their tick boxes, and the whole-file lookup's table
scrolling inside its own frame.

**Saved plots** is a table-shaped list that scrolls inside its frame, one row per plot with its
dated results, opening a plot in the reading pane of the lookup page.

**Sources and method**, the privacy page and sign-in are plain reading pages in the same frame, text
capped at about 70 characters a line.

| Part | Why it is this way |
|---|---|
| The map stays, the pane scrolls | Reading a result while seeing the plot is the product. Odyss's rule that the window never scrolls makes it possible |
| One control for five ways in | Today each way has its own card and its own button, so the page has five equal starts. One control gives one start and one loud button |
| A reading pane, not a result card below | The atlas already opens any row in a pane on the right, and the owner approved it there. A phone gets the same pane as a sheet from the bottom edge |
| The file check is its own page | Its table needs the width, and a person checking a file is not looking at a map |
| A rail, not a top bar | Saved plots and the account need a place that stays in view, and it is the shape the owner already knows from Odyss |

**The palette.** Colours come from the pistachio: the shell's creams and tans for the page and every
layer on it, the purple skin for the accent, the hull's brown in small amounts. Task 1 finds a few
freely licensed photographs, saves them with their source and licence, and measures from them both
the colours and the share of the picture each one covers. That share sets how much of a screen each
colour may take, and the split of the one gradient, which appears on the main button only. Both
ends of the gradient must hold white text above the contrast floor, the mistake Odyss shipped.
Layers step darker in light mode and lighter in dark mode, with solid shades for the layers content
scrolls under and washes of the text colour for the rest, as the atlas does. A draft made without
photographs was shown to the owner on 2026-11-16 and is task 1's placeholder: shell `#FBF8F1`,
`#F1EBDD`, `#E6DECC`, `#DAD0BA`; ink `#2A1C24`; muted `#5A4A4F`; plum `#6F3F62`; brown `#7A5A36`;
rose `#A12D4B` for a refused input; in dark mode `#16120E`, `#25201A`, `#352E26`, `#463D33`, ink
`#F2ECE0`, muted `#CBC0B0`, plum `#DDB0D3`, brown `#DDBE8E`, rose `#F08CA8`. By calculation every
text pairing in the draft is above 4.5 to 1 on every layer except brown text on the menu layer in
light mode, at 4.10.

**Green.** Green is not an accent (owner, 2026-11-16). It is kept for the meaning people already
give it. Where exactly it may appear is the first open question below, because a green "passed"
beside a map result would be the verdict this project's rules forbid.

**The map wears the palette too.** The plot's outline and the drawing handles take the accent, so the
plot reads as the person's own mark on a neutral map. The basemap's own colours are left alone.

**Type.** Public Sans for everything, served by the app through `next/font`, in three weights. The
atlas uses it, so the app and the dashboard read as one family, and its digits line up in tables.

**Words.** No sentence a result shows is changed by this plan. Titles, button labels and the one
plain sentence under each page title are written in task 4 and read by the owner.

## The order

This section is here because the order protects the deadline. It concludes that the palette and the
tokens come first, since every later screen is built from them, and that the lookup page comes
before the others, since it is what a grader opens.

1. Photographs, the measured palette and the owner's approval of it. This can start today: it
   touches no code plan 4 is changing.
2. Tokens for colour, type, size and motion, with the contrast and motion checks holding them.
3. The frame: rail, drawer, theme switch, shared buttons, fields and icons.
4. The lookup workspace, then the file check, then saved plots and the reading pages.
5. The phone layout across all of them.
6. The review that was plan 4's task 20, on the new screens.

Steps 2 onward wait for plan 4's task 19, everything on a preview, so the redesign sees every screen
at once and two sessions never edit the same component.

## Deliberately not in this plan

- **A landing page.** The tool is the first thing a visitor sees (owner, 2026-11-16). One sentence
  under the title does the explaining.
- **A component library or an icon package.** shadcn/ui, Radix and the effect libraries in
  [`../../reference/UI_LIBRARIES_AND_REDESIGN_RESEARCH_V2.md`](../../reference/UI_LIBRARIES_AND_REDESIGN_RESEARCH_V2.md)
  each bring their own look or a new dependency. The app has about a dozen controls; Odyss shipped
  with none of them.
- **A motion library.** Odyss fenced `motion` to its landing page. CSS transitions and the browser's
  own page transition cover a slide and a fade.
- **A logo.** The app's name is still its working name. The rail shows it as words.
- **A first-visit tour and a waiting floor.** Both make something happen that nobody asked for.
- **Changing what a result says,** or adding any colour, icon or badge to a result line.
- **Restyling the printed evidence sheet.** It stays dark ink on white paper, as plan 4's task 14
  built it; only its typeface follows.
- **The basemap's own style.** OpenFreeMap's tiles are shown as they come.

## Settled on 2026-11-16

- **This is plan 5, built after plan 4's features are on a preview** (owner), against starting now in
  parallel or folding it into plan 4.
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

## Open questions

- **Where may green appear?** The owner asked for green to mean what it usually means, "like
  passed". `CLAUDE.md` forbids any result showing a verdict, a badge or a colour that reads as one.
  Claude's recommendation: green confirms only an action the person took (saved, downloaded, signed
  in), and may mark a file-check rule that found no fault, in a sentence naming the rule; it never
  appears on a map result, a number or a plot. If the owner wants green on results, `CLAUDE.md`'s
  rule has to change first, and that is the owner's to say.
- **The gradient's two colours.** With green out of the accents, the draft's green-to-plum blend no
  longer stands. Claude's recommendation: skin plum into hull brown, split by their measured shares,
  decided when task 1 shows the measured colours.
- **Are amber and rose both wanted?** The draft keeps rose for a refused input. If green means
  passed, a matching amber for "needs attention" may be expected too. Recommended: rose only, and
  wording for the rest.
- **Spot and country as ways in, or pages of their own.** The shape above folds both into the lookup's
  control. A country lookup shows no map, so it may sit better as a rail page.
- **The deadline.** The course ends on 24 November and plan 4's task 19 has not landed. If it lands
  late, tasks 7 to 9 are the ones to cut, in that order from the end; the owner decides.
- **The product's name** is still the working name, so the rail's wordmark may change.
