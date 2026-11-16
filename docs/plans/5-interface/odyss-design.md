# What Odyss's design teaches

*Written 2026-11-16 for [plan 5](interface.md). It records another project, so it changes only if
that study is redone.*

**Purpose.** Odyss took eleven weeks and about 1,390 commits to reach a look its owner was happy with,
and most of that time went on corrections: a thing was built, the owner saw it, and said what was
wrong. This page collects those corrections and the system they produced, so the next app starts
from what the owner already likes and nobody pays for the same lesson twice.

**Summary.**

- **The taste is consistent.** Premium and minimal, few accent colours, one loud button, quiet
  labels, lines over boxes, nothing that jumps, no empty space, and shorter wording every time.
- **The system is small and closed.** Six type sizes, three control heights, one corner rule, four
  motion lengths, a written list of what each colour may mean, and tests that keep each one closed.
- **One part does not carry over as it stands.** In light mode Odyss's cards rise towards white,
  while this project's approved convention steps every layer darker. Only the direction of a hover
  matches. That is an open question in the plan.
- **How it was read.** Four research agents read Odyss's decision files, rules, stylesheet, shared
  styles and tests on 2026-11-16. This session then checked about fifty of their cited lines against
  Odyss's files. The last section says what nobody read.

Paths below are in Odyss's private repository. `css` is `src/app/globals.css`, `ui` is
`src/components/ui.ts`, `D/` is `docs/decisions/` and `R/` is `.claude/rules/`. A heading is given by
its anchor, the words joined by hyphens, and is not a link, since the file is in another
repository. Text in double quotes
is recorded in Odyss's docs as the owner's own words. Other reasons are the docs' wording of them.

## The owner's taste

This section comes first because it is what the rest serves. It concludes that eight preferences
explain nearly every correction in Odyss's history, and that each one was stated more than once.

| Preference | What the owner said or did | When | Source |
|---|---|---|---|
| Premium, minimal, few accents | Eighteen comments summed up as: the app should look very premium and minimalistic, and it shouldn't have too many accent colours | 2026-09-04 | `D/buttons.md`, heading "the-premium-pass" |
| Colour off the furniture | "the drop-downs don't look good": they were dressed as coloured buttons. The rail, pickers and toggles went grey | 2026-09-04 | `D/buttons.md`, heading "the-chrome-stops-being-accent-coloured" |
| One loud button | An audit of 173 controls found the loudest button on the results page was the optional one. Approved whole: one loud, an edge for a real second choice, grey for the rest | 2026-11-10 | `D/buttons.md`, heading "one-loud-button-a-blue-edge-and-grey-for-the-rest" |
| Labels quieter than values | Bold dark labels "competed with the values in their boxes"; table headers fought the rows | 2026-11-11 | `ui` `LABEL_SM`; `D/results.md` |
| Lines, not boxes | "it seems like there's a box inside a box"; a border round Remove "does nothing"; three cards on the results page became two sections split by a hairline | 2026-09 to 2026-11-10 | `D/components.md`, heading "the-dropzone-stops-being-a-box", `D/layout.md`, heading "the-workspace-is-two-sections" |
| Nothing jumps | A title lifting as text was typed "reads as the page jumping"; a control must not open over its neighbours; the page must never scroll | 2026-10-10 to 2026-10-13 | `D/layout.md`, heading "a-title-holds-still-and-the-block-grows-down" |
| No empty space | A short list adrift mid-page, a card taller than its rows, and the sides of a wide window that "read empty" were each fixed | 2026-09-23 to 2026-11-10 | `D/layout.md` |
| Smaller, then shorter | The app "looked zoomed in" and went down a fifth. Help lines under headings "read as a form" and moved into tooltips. Wording got shorter at every pass | 2026-09-05 to 2026-11-11 | `D/responsive.md`, heading "the-scale-down", `D/layout.md` |

Smaller preferences, each stated once:

- **Weight.** A headline at weight 800 read as shouting and 600 read flat; 700 was chosen.
- **Subtle over boxed.** On a phone: "Instead of a button, use text and an arrow icon, to keep it
  subtle."
- **Buttons with a ceiling.** "Make sure the buttons are not too thin and stretched out."
- **Phone a size up.** "The mobile version looks smaller, so scale it up a bit."
- **Small moves on state changes.** "add some micro animations and neat transitions wherever
  applicable"; "a neat sliding animation"; "a smooth animation".
- **Slide, never fade.** The app's slide on every move, never a crossfade (2026-10-14).
- **Light mode with body.** "it looks currently too bright and washed out"; and of the rail, "it
  looks like it has a blue hue, but it should have a muted shade like grey or beige".
- **A grey fact, not a coloured alarm.** An amber "Unsaved" badge and amber "Not available" cells
  were both turned down for grey.
- **Alignment.** Controls end on the content's edge, not the window's; lines that do not meet
  "looked untidy"; a column 72 pixels off centre was moved back.
- **A subtler mark.** The logo was redrawn quieter, and a glow lowered from 15% to 12% the same day.

## Colour, contrast and layers

This section is here because colour was corrected more often than anything else. It concludes that
Odyss holds contrast by test, not by eye, and that its light and dark themes are built on different
ideas rather than one inverted from the other.

**The ladder.** Three resting layers and two states, under one set of names for both themes.

| Layer | Light | Dark | Step from the layer under it |
|---|---|---|---|
| Rail, below the page | `#ecedea` | `#08111f` | 1.08 light, 1.10 dark |
| Page | `#f5f6f3` | `#0c1b33` | — |
| Card, panel, menu, dialog | `#ffffff` | `#19273e` | 1.08 light, 1.15 dark |
| Hover, table head, disabled | `#dfe0dd` | `#26344b` | 1.33 light, 1.20 dark, from a card |
| Hover on something already hovered | `#cbccc9` | `#33425c` | 1.22 light, 1.24 dark |

- **Light mode:** a card goes up towards white; a hover or a chosen thing goes down into grey. The
  stylesheet says so in bold: "Elevation goes up towards white; state goes down into grey"
  (`css:61`).
- **Dark mode:** a card and a hover both go lighter.
- **A nested hover steps one past its container.** The owner's rule of 2026-10-09: "if there is a
  component inside another component, the hover effect should result in lighter shade for the inner
  component compared to the encompassing component in dark mode and vice versa for light mode"
  (`D/colour-and-type.md`, heading "a-hover-inside-a-filled-thing-steps-past-it").
- **A menu over a card takes the card's own fill** with a stronger border. In light mode there is no
  whiter white to step to.

**Edges and shadows differ by theme.**

| | Light | Dark |
|---|---|---|
| Card | Hairline, plus a barely visible two-layer shadow | Hairline louder than the fill step; no shadow |
| Floating list | A hard rim and a soft blur | A one-pixel lighter rim; no blur |
| Tooltip | Leaves the ladder: near-black with white text | Black with white text and a rim |
| Scrim behind a dialog | Navy at 45% | Black at 66% |

Dark mode has no shadows because "a blur over a near-black ground darkens what is already dark"
(`css:456`). Neither theme uses background blur.

**Text.** Four solid tiers, never opacity. On the page in light and dark: headings 15.9 and 17.2 to
one, prose 10.7 and 10.4, captions and labels 7.3 and 7.9, missing values and placeholders 5.6 and
6.1. All sit well above the 4.5 floor on purpose: a design where every step sits on its floor "reads
as one pale field".

**The floors, held by a test.** `scripts/contrast.test.mjs` reads the stylesheet and fails the build
on any shortfall.

| What | Floor |
|---|---|
| Text on every layer it can sit on | 4.5 |
| A missing value, a placeholder, a glyph | 3 |
| A layer on the layer under it | 1.05 |
| A hover or chosen state on its ground | 1.1, and in the right direction |
| A hairline on a card | 1.12 |
| A control's outline on a card | 1.4 |
| A chosen toggle half in dark mode | 1.8 |
| The scrim | 2.5 in light; 60% opacity in dark |

It also checks that the two copies of the dark theme are identical and that every shadow is read
through its variable, after one was found baked in at its light value.

**What colour may mean.** A closed, written list of five.

| Colour | Means | Never means |
|---|---|---|
| Accent blue | Press this: a link, the focus ring, the chosen option | Decoration on the furniture |
| Red | The app failed; the fill of Delete | A missing value |
| Amber | The input is odd; an allowance is running low | Unsaved; not available |
| Teal | The far end of a route | Good, done or valid |
| Green | One thank-you tick, added on request on 2026-11-11 | Anything else |

A missing value is grey: "a fact about the source, never an error". Six tag colours exist and mean
nothing; they share one lightness and saturation recipe and keep their hue across themes.

**Known misses.** White text on the coral end of the main button's gradient measures 3.59, under
the floor, accepted and held as "no worse than decided". A control's outline is 1.87 to 2.01 on a
card, so it does not reach the 3 to 1 that WCAG asks of a control's edge. Both are things to do
better, not to copy.

## The theme switch

This section is here because the owner named it. It concludes that the switch is three choices that
cost no page height, with nothing stored when the choice is "follow my computer".

- **Choices.** Light, system and dark, as a sun, a monitor and a moon.
- **Storage.** One browser key holding `light` or `dark`. System is the key removed, so nothing can
  fall out of step.
- **No flash.** A small script in the page's head applies a stored choice before anything is drawn.
- **The stylesheet.** One set of colour names. The dark values are written twice, once for the
  computer's setting and once for the stored choice, and a test keeps the copies identical.
  `color-scheme` is set, so the browser's own menus and scrollbars follow.
- **The change.** The whole page crossfades over 480 ms. Asked for on 2026-10-10.
- **Where it sits.** Fixed at the top right, ending on the content's right edge, not the window's.
  A top bar for it was turned down because it would take about 40 pixels off every page.
- **How it folds.** Shut, it shows one glyph, the current choice. It slides open on hover or
  keyboard focus and pushes its neighbours along; opening over them was turned down (2026-10-13).
  The chosen square sits flush with the track, because an inset one "read as two borders".
- **On touch.** With no hover it shows all three, except on a phone's results page, where a tap
  opens it.

This project's switch already stores its choice the same way, adapted from Odyss by plan 2.

## Type and size

This section concludes that Odyss runs on six type sizes and three control heights, and that both
came down after the owner saw the first build.

| Step | Desktop | Phone | Line height | Weight |
|---|---|---|---|---|
| Page title | 32 | 34 | 1.15 | 700 |
| Section title | 24 | 26 | 1.2 | 600 |
| Small title | 17 | 18 | 1.3 | 600 |
| Large text | 15 | 16 | default | set on the element |
| Ordinary text | 13 | 14 | default | set on the element |
| Caption | 11 | 12 | default | set on the element |

- **Closed.** The framework's own sizes are switched off, so a seventh size cannot be typed.
  Eighteen sizes were in use before.
- **Came down a fifth** on 2026-09-05, from 40, 28, 20, 16, 14 and 12, because the app "looked
  zoomed in".
- **Digits line up everywhere:** tabular numbers are set once on the whole page.
- **Two families.** Figtree for titles, picked by the owner from a sheet of four; Inter for the rest.
- **Sentence case.** Table headers keep the file's own wording and are never upper-cased.
- **One thing not to copy.** The 11-pixel caption is below the 12-pixel floor that Odyss's own
  measured reference found in four design systems.

**Sizes.**

| Thing | Value |
|---|---|
| Control heights | 36 for a page's main action, 32 in a card or toolbar, 28 inline; each 4 taller on a phone |
| Main button's width | A 180-pixel floor from 768 wide, set by the caller, never on the shared style |
| Rail | 224 wide; drags from 240 to 380; folds to a 56-pixel strip of icons |
| Content | Capped at 1280; it was 960 until the sides "read empty" |
| Side column | Opens at 400; drags from 320 to 640 |
| Page gutter | 40 on a desktop, 24 on a phone |
| Label to its field | 6 |
| Between sections | A hairline with 16 above and below |
| Icons | 14, or 20 when large; 12 in a table header |
| Dialog | 384 wide, 16 padding |
| Note | At most 320 wide |

## Corners

This section concludes that the corner is a rule, not a number: a quarter of the control's height.

| Thing | Corner |
|---|---|
| Every button and field, 28 to 40 tall | 8 |
| A control past 44 tall | 12; none exists now |
| Card, dialog, side column | 12 |
| The one lifted entry surface | 16 |
| Menu, note, floating list | 8 |
| Tooltip, small badge | 6 |
| Menu item | 4 |
| Tag chip, step dot, loading ring | Fully round |
| A knob inside a track | The track's corner less the gap: 9 outside, 3 gap, 7 inside |

"The plan asked whether the radius was 8 or 12. It is neither" (`D/buttons.md`). The corner was 12
while the main button was 48 tall, and became 8 when sizes came down.

## Buttons

This section concludes that a button's look says how much it matters and its size says where it
sits, and that the two are never mixed.

| Tier | Look | Used for |
|---|---|---|
| Loud | Filled, one per surface | The surface's main action |
| Destructive | Flat red fill | Confirming a delete, with the safe answer first |
| Second real choice | Neutral fill with a thin accent border, 1.25 pixels | Save, export, create |
| Grey, boxed | Neutral outline | Cancel, keep, a choice that must be found |
| Grey, bare | Words that underline on hover, no box | Back, clear, remove, undo |
| Glyph only | A 32-pixel square; grey hover | Rename, close, page arrows; always named in a tooltip |

- **Hover.** The filled button brightens by 5%. A boxed button takes the hover grey. Bare words
  underline and take no fill: both together were "two answers to one hover".
- **Press.** Every boxed and glyph button shrinks to 98%. Bare words do not, since the underline
  already answers.
- **Disabled.** Hover grey fill with missing-value grey words, and no hand. Added after "a disabled
  Keep looked live".
- **Waiting.** Nothing changes for 0.4 seconds. Then the words swap for what it is doing, in a space
  reserved so the width never moves. Past 3 seconds, the seconds count inside the button. Never a
  percentage.
- **Width belongs to the caller.** A width floor on the shared style once pushed a dialog's Cancel
  off a 320-pixel screen.
- **Two answers to one question** share a size and a type step.
- **On a phone** a button is as wide as its words, never full width.
- **The history** is a run of reversals. A teal secondary button lasted under a week. A plain accent
  outline was turned down. Downloads went from border to fill and back. The chat button was loud,
  then bordered, then loud again on the results page alone.

## Fields, menus, notes and dialogs

This section concludes that Odyss picks the surface by what the person is doing: a note explains, a
dialog asks, a side column holds work.

**Fields.**

- A neutral outline, the same fill as the card, 8-pixel corners; on focus an accent border, and from
  the keyboard a soft 3-pixel ring as well.
- The label sits above, left-aligned, small and muted.
- Two fields on one surface lose their boxes for a bottom rule, because "two outlined boxes inside
  one surface were boxes inside a box". A list of fields shows no box at rest.
- A placeholder may stand in for a label only if the real label stays for screen readers.
- Help text is rare: Settings has no hint lines but the two deletes.
- An error stays beside its field. A page-level failure is one centred line under the content.
- **Drop-downs are the app's own.** A native one opens "as a blue system list" that cannot be
  styled. The replacement is a list walked by arrows, Home, End and typing, opening on the chosen
  value, with a tick marking it, never a fill. Its trigger is shaped like a field, not a button.

**Which surface, when.**

| Need | Surface | Rule |
|---|---|---|
| More about this | A note beside what was clicked | "never centred and never over a dimmed page"; opens below first, since "a note should take the free space, not the thing it is about" |
| A question | A centred dialog, the browser's own | Safe answer first; opened after its contents are drawn |
| Work against a table | A side column | The rows stay in view; a dialog that covered the table was reversed |
| A short account task | A pop-up over the current page | Settings was a page for one day; the owner had asked for a pop-up |
| A document | A page | The method page was a dialog first |
| The name of a glyph | The app's own tooltip | Dark, 6 pixels off the control; shows on hover and keyboard focus; never takes focus |

Everything that floats is drawn on top of the page from its trigger's position and kept inside the
window, after a menu inside a scrolling pane was clipped.

**Chips.** "A chip states a fact; anything you would do about it is a control." A warning is a chip
above the table with its count always showing, never a banner and never below the rows, since "a
warning read after the rows is read too late". A finished step is a grey tick with a word, because
"a bare tick read as a button that did nothing".

## Tables

This section concludes that a table is plain: lines, quiet headers, and numbers that line up.

- Hairlines between rows, no stripes, no row hover.
- The header is pinned, on the hover grey, in ordinary weight and the same size as the cells.
- Numbers are right-aligned; one line per row, about 29 pixels apart.
- The table scrolls inside its own frame and is as tall as its rows, with a floor of 144 pixels.
- A missing value is "n.a." in grey with the full words in a tooltip.
- The source sits in one line under the table.
- Colouring cells by category was turned down: thousands of blue numbers are "a blue table, not a
  hierarchy".

## Icons

- Drawn by hand in one file, with no package: "a few lines each, and a package is a dependency to
  keep current". Odyss has 48 glyphs.
- One grid of 24, one stroke of 1.75, round ends, no fill; the icon takes the colour of its words.
- No icon fills because it was chosen.
- Every rail row has one, since a row without shifts its label sideways.
- A glyph replaces a word only where the word was the widest thing on the row, and it always
  carries a name for screen readers and a tooltip.

## Motion

This section is here because the owner asked for it by name. It concludes that Odyss's app moves
with CSS and the browser's own page transitions alone, on four lengths and two curves, and that a
test keeps a fifth from appearing.

**The lengths.**

| Name | Length | For |
|---|---|---|
| State | 120 ms | A hover, a focus ring, a press |
| Enter | 240 ms | A small surface arriving: a note, a menu, a chip, a dialog |
| Exit | 160 ms | The same surface leaving; shorter, since "what leaves has no news to read" |
| Screen | 480 ms | Anything that travels: a page change, a row gliding, the theme |

The rule is length by distance. One length for a 4-pixel chip and a 300-pixel glide "was why the
app's speeds felt uneven". Two curves: a gentle ease-out, `cubic-bezier(0.25, 1, 0.5, 1)`, for small
surfaces, and a spring with no bounce for travel. One entrance, a 4-pixel rise with a fade.

**The history.** Motion began as "hover and focus only" on 2026-09-02. The owner reversed it on
2026-09-06: "add some micro animations and neat transitions wherever applicable." On 2026-10-11 the
owner found screen changes "too fast and uneven", and two lengths became four.

**What moves, and how.**

| Thing | Move |
|---|---|
| Hover, colour change | 120 ms on colour, border, opacity and scale |
| Button press | Shrinks to 98% |
| Note, menu, floating list | Rises 4 pixels in over 240; sinks 4 out over 160 |
| Tooltip | Fades only, 120 both ways; a rise on every hover was turned down |
| Dialog | Rises 4 pixels and grows from 98%; its backdrop only fades |
| Drawer | Slides its own width with no fade, since "a slide that also fades reads as two effects" |
| Side column and rail fold | Width over 240 opening, 160 closing; switched off while dragging |
| Theme switch opening | Width and opacity, in the flow |
| Theme change | The page crossfades over 480 |
| Page change | The old page fades over 160; the new one slides 24 pixels over 240, starting 80 in |
| A row deleted | It fades and the rest glide closed over 480 |
| A confirmation | Words or glyph swap in a reserved space, then go back after 1.5 seconds |
| A row just fixed | A soft tint held 1.5 seconds, then fading |

**Page changes.** Deeper and sideways come from the right; back comes from the left. The rail never
moves. An 8-pixel slide over 180 ms "read as a twitch" and became 24. A crossfade was dropped
because it "held two pages half-seen on top of each other". One move per change: content that
would rise inside a sliding page starts finished.

**Refused.** Loops, bounce, numbers that count up, staggered rows, an entrance on something already
on screen, fake progress and percentages, scroll reveals in the app, a second keyframe, a fifth
length.

**Waiting.** A ring inside a line or a button; the brand mark for a wait that fills a page; after 20
seconds one line saying the page did not load. A first result is held for a short minimum so the
person can read what the work found, never longer than the work, and filled only with facts the
work produced.

**Reduced motion.** Everything is cut to 0.01 ms, never zero, because a zero-length change never
tells the page it finished and a dialog would not close. The owner chose "everything stays cut"
over keeping fades.

**Held by a test.** `scripts/motion.test.mjs` allows four lengths, two curves and one keyframe, no
length typed in a component, and page transitions started from one file only.

**A caution.** Odyss's own docs say the lengths were checked by machine but "how they feel has not
been watched". The feel is unproven; the structure is sound.

## Layout and the frame

This section concludes that the frame is a rail and one pane, that the window itself never scrolls,
and that where a page starts is fixed so nothing shifts between pages.

- **Rail.** Pages first, then the things the person has open, then help and the account at the foot.
  It began as a list of projects and changed because "a project list is content sitting in the
  furniture".
- **Pane.** One width across pages. Controls in the corner end on the content's edge.
- **Scrolling.** The window never scrolls. A long page scrolls in the pane; a table scrolls in its
  own frame. Every child of the pane says whether it may shrink, after nine rows showed as seven
  with no scrollbar.
- **A title holds still.** From 768 wide a page's title stays on its line and content grows down.
  Centring a short block was tried first and dropped: centring cannot line up two pages' headings.
- **Sections on a working screen** are two headed blocks split by a hairline. Numbered steps in
  cards were tried and cut the next day.
- **A wrong address** is a real page beside the rail that says nothing was lost, with no red.

**On a phone, below 768 wide.**

| Rule | Value |
|---|---|
| Navigation | The rail becomes a drawer, using the browser's own pop-over |
| Cards | None; the gutter is the only side padding |
| Gutter | 24; it was 20 |
| Type and controls | One step up |
| Buttons | As wide as their words |
| Secondary detail | Folds behind quiet text and an arrow, by height |
| Table | Capped at 40% of the screen |
| The assistant | A round-ended pill at the bottom right; a tab on the side edge "looks awkward" |
| Never checked | A real phone, widths from 391 to 767, a 44-pixel touch target |

## Words

- Plain words; method terms move down the page.
- One name per thing on every button and heading.
- Shorter at every pass; the space chooses the length, and the short form says the same thing.
- A missing value is said as a fact.
- An error is in the app's words, never the parser's.
- Every factual sentence is traced to data or code.
- No claim the app cannot back: Odyss "certifies nothing".

## How the design work was done

This section is here because the method is as reusable as the result. It concludes that screens were
measured and compared, not judged from memory.

- **A mockup gives hierarchy and ratios, never literal values.** The tokens, sizes and words stay
  the app's. Reading a mockup by eye once produced a control that did not exist.
- **Measure the painted page,** from a fresh production build, never the code or a server left
  running. A stale server once reported a table at 666 pixels against a true 188.
- **Before and after.** The same screens captured at 1440 and 390 wide, in both themes, before a
  change and after it, filed by date.
- **The five-second test.** A reader with no knowledge of the project looks at each screen and
  answers: what is it, who is it for, why trust it, what does it cost, how do I try it. On a working
  screen, also: where am I, and what happens next. A finding with no question behind it "is a
  preference and goes to the user as one".
- **Words first.** Wording is approved in a file before the layout is built round it.
- **Variants side by side.** Where taste decides, several versions are captured for the owner to
  pick from.
- **Check the state the mockup does not draw:** ten rows, a long name, an empty list.
- **Every task says what was not verified.**

## The brand kit

This section is here because the owner asked how the brand kit was used. It concludes that the kit
gave the starting colours and proportions, and that almost every part of it was then changed by
measurement or by the owner's eye.

| Part | What the kit gave | What became of it |
|---|---|---|
| Page colours | Off-white `#F5F6F3` and navy `#0C1B33` | Kept exactly, as the light and dark pages |
| Blue | `#245A9C` | Kept in light; lifted to `#7fb2ea` in dark so it clears the text floor |
| Teal | `#39A6A6` | Darkened twice to `#1d6363`, the second time because a test failed |
| Coral | `#E4775C` | Deepened to `#DE6040` everywhere, on request (2026-10-09) |
| Gradient | Blue to coral, on dark only | Built in both themes; a different one per theme "looked flat blue" |
| Greys | Six swatches | Firmed when light mode looked washed out, then shifted off blue |
| Typeface | Poppins | Plus Jakarta Sans, then Figtree, picked by the owner from a sheet of four |
| Type sizes | 40, 28, 20, 16, 14, 12 | Cut a fifth to 32, 24, 17, 15, 13, 11 |
| Buttons | Three levels, drawn 240 by 48 | The 5 to 1 shape and the quarter-height corner kept; sizes came down to 180 by 36 |
| Icons | Twelve line glyphs | The style kept; the app draws its own set |
| Logo | A ring, a sail and waves | Redrawn subtler as an O with a wave, from the owner's own mockup |
| Photographs | Four | Six kept, on the landing page only |
| Red and amber | Not in the kit | Added, for failure and for odd input |
| Tone | Journey, ocean, direction | "minimal, quiet, dense but airy", after Notion, ChatGPT and Claude |

Three kit images exist and disagree with each other. Odyss's rule for that: "The hex on the label
beats the pixel under it." A generated mockup is treated the same way, as "a measurement, not a
picture".

What this teaches the new app: a palette taken from a source, here photographs, is a starting
point. Each colour still has to pass the contrast floors on every layer it sits on, and the owner's
eye on a real screen has the last word.

## What stays in Odyss

- The navy, off-white, blue, teal and coral palette, and the blue-to-coral gradient.
- The mark, the rolling-wave loader, Figtree and Inter, the photographs and two illustrations.
- The landing page, its globe, and the two packages allowed there alone.
- The entry card, the step rail, folders, and the rule about room above a table.
- The tour that opens unasked and the held first result. Both were owner calls for that product, and
  both bend this project's rule that nothing happens by itself.
- The exact pixel values tied to Odyss's home page.

## Where Odyss disagrees with itself

Later sources win. These matter only to someone reading Odyss directly.

- Comments in `ui` give the gradient's coral contrast as 2.96; the stylesheet and the test say 3.59
  since 2026-10-09.
- Older decision entries say colour has four meanings; there are five since 2026-11-11.
- `D/motion.md`'s summary still says screens fade; they have slid since 2026-10-11.
- Two places call the table header 11 pixels; it has been 13 since 2026-10-09.
- A comment says notes open above; they have opened below first since 2026-10-13.
- The contrast test's prose quotes the references' ranges; the constants it runs are lower.

## Not read, not verified

- **Nothing was seen in a browser.** No value was measured from a painted page; every number is as
  Odyss's code or docs state it.
- **The layout study ran out of time** and is partial. It did not reach the owner's twelve landing
  notes, the mockup redesign's task list or the sign-up plan.
- **Quotes** are as Odyss's decision files record them. No chat was checked, and most requests are
  recorded only as "on request".
- **Screenshots:** about 30 of 745 were looked at. Not seen: a folder page, the settings pop-up, the
  open phone drawer, most dark screens.
- **The course feedback PDFs** are images. The first two or three pages of each were read; they hold
  no visual corrections beyond those above.
- **Odyss's archive of superseded decisions** was read only where the motion history needed it.
- **This session's check** covered about fifty cited lines across the stylesheet, the shared styles,
  the contrast test, the transition code, the rules and six decision files. The remaining citations
  rest on the agents' reading.
- **The 23 questions of Odyss's phone pass** were answered by an unattended session, not the owner,
  beyond the five asks quoted above.
