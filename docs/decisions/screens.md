# Screens

**Purpose.** A screen is read by its layers: a menu over a card, a button inside a panel. When two
layers share a colour, the reader cannot tell what is on top or what can be pressed. This file records
how this project's screens are coloured and laid out, and why, so the next screen is built the same
way and nobody re-argues it from taste.

**Summary.**

- Paper and moss is the default palette. The palette chooser is temporarily hidden; stored preferences and Light/Dark/System remain.
- Paper and moss alone marks a chosen thing with colour: the logo's rose-to-sage wash on the sidebar's current page, on the lookup's chosen method and drawing tool, and on the display mode chosen in Settings.
- A text field takes its card's own colour, never the page shade. A link that only opens a page is a plain link, not a button.
- Hover, selection and floating layers still step: darker in light mode, lighter in dark mode.
- Every page title sits at one spot, left-aligned; every move between pages slides; every wait shows one ring and a line.
- A focus ring shows only for the keyboard; a clicked text box takes its accent edge, the start box nothing.
- A result is one box beside the map with four tabs, Overview, Loss by year, Satellite pictures and Ask; the form is put away until Change plot. A plot's hectares show beside its outline.
- Outlines draw like map tools do, with a quiet guide (plan 10).
- A legal question in the plot chat gets the EUDR's cut-off and both maps against it, never a verdict; replies are quiet text with numbered map links.
- Every dropdown has one look in the palette's colours; a phone keeps its own picker.
- Two choices are two buttons, not a menu: under File upload, Choose file and Try a sample stand side by side.
- A short intro tour opens by itself once, on the first visit to the lookup, and again only when asked for.
- Every button with words is one height, 32 pixels, 36 on a phone or under a finger; the button that really deletes has red words and a red edge; the plot chat's small buttons are tinted pills.
- Every card and tile wears the lookup box's soft edge and shadow; the start box offers its example to Tab.
- The radius box shows its default, 0 for the exact point, with − and + buttons; a refused lookup's red line, the hint for unreadable text and the AI's notice and reading line sit under the box, never in it.
- Every icon is Lucide's, in one line weight; a button with words takes one only when its action has an obvious picture, and one picture keeps one meaning.
- One scale for the app's look: eight text sizes, five corners, twelve gaps, four weights, palette colours only and two shadows, styled with classes and shared looks (plan 14).
- The landing page wears the app's look: a map in the app's rounded frame, with the headline and the legend on two floating cards. It has no typeface, button or corner of its own.
- The landing page answers eight questions on one card, one answer open at a time.

Every entry is the same three things: **the decision, the reason, and what it cost.** The conventions
belong in [`../../AGENTS.md`](../../AGENTS.md) under *Conventions*.

---

## A result is one box with four tabs

A person who has looked up a plot wants the answer, not the form they filled in. The result now has
one heading and one box beside the map, and everything else is one press away.

**Decision.** From three drawn layouts (owner, 2026-12-24, option C):

- **The form is put away once there is a result.** The heading says what was looked up: the plot's
  size and where it is. "Change plot" beside it brings the form back with what was typed. "New
  lookup" starts again from an empty one. A refused lookup brings the form back with the reason.
- **One box, four tabs:** Overview, Loss by year, Satellite pictures and Ask. On a desktop none of
  them made the page scroll with the check's made-up plot; at 800 pixels wide the pictures scroll inside the box.
- **Print and Save plot sit in the heading,** with words. A print holds every part of the evidence,
  whichever tab is open, and never the chat.
- **The heading's buttons take a row of their own under the light/dark switch** (owner, 2026-12-25).
  The switch slides open to the left, and beside the buttons it covered "New lookup". 20 pixels above
  the switch, 18 between the rows and 20 under the buttons, all with one right edge. The map and the
  box start a little lower for it. In a window under 592 pixels high the page scrolls and the switch
  does not, so there the buttons stand at the left, under the title. The switch's name label opens to
  its left, since below the switch it covered "New lookup". Checked by `scripts/result-edges-browser.mjs`.
- **Ask is always there,** with no summary first and no account, since code writes its answers. The
  summary keeps its place in the Overview, under "In plain words", and "Chat more" opens Ask.
- **The pictures load only on "Show pictures",** never by opening their tab.
- **The size in hectares shows beside the outline on the map,** above it or below it, while a plot is
  drawn and after it is looked up. Too large a plot is said there, before Look up is pressed.
- **The tabs have a band of their own, and thin lines part the groups** (owner, 2026-12-24, option C
  of three drawn spacings, over wider gaps alone and a tile around each group). 24 pixels at the
  box's edge, on each side of a line and between the two figures, which stand 12 apart on a phone so
  their labels keep their lines.

On a phone the same tabs are in the result's sheet, with Print and Save in its header.

**Why.** The owner found the page clumsy and hard to navigate. The form, the map, the figures, a row
of five actions, the chat and two dividers all showed at once, each in a small box that scrolled by
itself. The hectares were asked for so a person knows, while drawing, that a plot must stay under
10,000 hectares.

**What it cost.** The figures and the chat are no longer side by side. Changing the coordinates takes
one press more. New lookup empties the box, where closing the result used to keep the text. This
replaces earlier choices, whose entries stay below as history: the one row of actions and the chat
that waits for a summary (plan 12, P12-11, P12D-2), Expand, Minimise and the chat's own card (plan
10, P10D-2, P10D-5), and the dividers beside and inside the result (plan 11). The sidebar keeps its
divider, and a tablet still folds the sidebar beside a result.

**Checked by** `scripts/result-tabs-browser.mjs` and `scripts/area-count-browser.mjs`.

---

## One button height, a red edge on the last step of a delete, tinted pills in the chat

**Decision.** From fifteen drawn options (owner, 2026-12-24, option C of each):

- **Every button with words is 32 pixels tall,** the main button included, and 36 on a phone or under
  a finger. The one value is `--spacing-button` in [`globals.css`](../../src/app/globals.css). The
  landing page's two buttons stay a step taller. A field that shares a row with a button takes the
  button's height (`FIELD_SM`); a field in a form of its own keeps its height, 36, or 40 on a phone.
- **The button that really deletes** has red words and a red edge, no fill (`OUTLINE_DELETE`). It shows
  only in the "are you sure?" dialog, after Cancel. The button that opens the dialog stays grey.
- **The plot chat's suggested questions and Explain** are one look, a round accent tint with no edge
  (`PILL`), the one small exception to the height: 28 with a mouse, 32 in a narrow window, 36 under a finger. The tint
  deepens when pointed at. Send stays the round accent button.

**Why.** The plain box came in two heights, so Edit and Cancel stood shorter than "Confirm and look
up" beside them, and "Choose file" differed between two pages. In the dialog, Delete looked exactly
like Cancel. The chat's two small buttons had two edges and two sizes.

**What it cost.** The main button stands out a little less. The accent now also tints two small chat
buttons, where plan 6 (P6D-2) kept it for the main and second-choice buttons. The other options were
one height of 36 (recommended) or 40, a solid red delete, and pills with an edge.

---

## The landing page wears the app's look

**Decision.** From the owner's choice between three previews (2026-12-24, preview A, "the map stays"):

- **The idea of a map with its legend stays; the printed-sheet styling goes.** The field
  illustration sits in the app's rounded frame. The headline and buttons are on one floating card
  and the legend on another, as things over the app's own map are.
- **Everything comes from the app's scale and shared looks:** Public Sans, the palette's colours, the
  five corners, the two shadows and the step strip. The header and footer take the sidebar's
  colours, and the theme switch looks as it does everywhere else.
- **The two buttons are the app's plum main button, a step taller** (`FILLED_LG`). They stay equal
  (owner, 2026-11-26), so this page alone shows two of a button every other page shows once.
- **The step icons sit on the paler wash** (`--figure-wash-from`, `--figure-wash-to`), the one that
  carries no meaning. The stronger wash stays for a chosen thing (owner, 2026-12-24).
- **The menu still says "Legend",** the word approved on 2026-12-15, since that is the title of the
  box it leads to.
- **The picture is an AI-generated photo of a farm at a forest's edge** (owner, 2026-12-24, number 3
  of eight), replacing the field illustration. The owner asked for a photorealistic picture and a
  more modern plot marking: a white line with plum corner dots. It shows no real place, so its
  caption says "AI-generated picture, not a real place". How it was made, and the runner-up, are in
  [`public/brand/README.md`](../../public/brand/README.md).

**Why.** The map sheet had its own typeface, square ink boxes, thick rules and black buttons, and
none of them appear in the app. A visitor who pressed a button landed somewhere that looked like a
different product. The owner saw it as inconsistent.

**What it cost.** The page is less distinctive than the printed sheet. Familjen Grotesk, the ink
button, the square theme switch, the grid letters and the three step drawings are gone. The legend
loses its line "Each source answers a different question about the same plot", and the footer its
two link columns; every page they led to is still linked from the page. "Back to top" goes too (the footer's logo
still leads there), the steps lose their visible 1, 2 and 3, and "How it works" takes the app's
24-pixel section title in place of the larger display size.

---

## The landing page answers questions

**Decision.** From the owner's request (2026-12-24): a "Frequently asked questions" section follows
"How it works", and the menu links to it as "FAQ". It is one card: eight questions on the left and
the chosen answer on the right, or under its question on a narrow window. One answer is always open.
The owner chose it from three previews, after rejecting eight stacked folds. The chosen question
takes the logo's wash, as a chosen thing does elsewhere. The words are plain and short, in
`src/lib/faq.ts`. An answer about the EU's rules links to the EU page it rests on.

**Why.** A visitor had to leave the page to learn when the rules start, what a result means, or
whether a plot is kept. The owner asked for language anyone can understand, with no filler. The
stacked folds were eight identical boxes beside an empty column; one card fills the page's width and
stays short.

**What it cost.** A short answer leaves room under it on a desktop. Without JavaScript only the first
answer shows. The starting dates are typed in, and nothing follows a change on the EU's page,
which was last read on 2026-12-24. Whether the EU's 2020 forest map is legally binding is left out,
because the pages that say so could not be opened that day.

---

## The landing page is a map sheet

**Replaced on 2026-12-24** by [the entry above](#the-landing-page-wears-the-apps-look). Kept because
the map, the legend's colours, the menu's words and the steps' place under the map come from it.

**Decision.** From the owner's choice between three sketched directions (2026-12-15), for the
landing page only:

- **The first screen is one sheet of a printed survey map,** framed by a thick ink rule with a thin
  one outside it, with grid letters and numbers in its margin. The field illustration is the map
  face. The headline, introduction and buttons sit in a title box cut into its top-left corner, and
  the three sources are its legend, cut into the bottom-right corner beside "Your plot".
- **The legend's colours are the app's own:** the accent the app draws a plot's outline with, and
  the JRC map's legend green. Tree-cover loss is an ink hatch and satellite pictures a dashed frame,
  since the result red is kept for labels a written rule sets.
- **Familjen Grotesk replaces Georgia** on the landing page, loaded through Next.js's font loader
  for that page only. The app keeps Public Sans.
- **Both hero buttons are solid ink and identical,** keeping the 2026-11-26 decision that neither
  check looks secondary. The menu names both checks (closing LP-1).
- **The theme switch takes the sheet's look on this page only:** square corners, the sheet's ink
  rule, and the chosen mode in solid ink like the buttons. The styles live in `globals.css`, keyed
  to the page's `data-landing` mark, so `ThemeToggle.tsx` stays Odyss's copy (P6D-9) and every
  other page keeps the rounded switch.
- **The three steps start under the sheet,** no longer inside the first screen. The sheet itself
  must fit a desktop window, which `scripts/landing-fold-browser.mjs` now checks, along with the
  title box and legend never overlapping.
- **The first visitor is compliance staff at EU companies.** `PRODUCT.md` records this for the
  design tool.

**Why.** The old page was a split hero (copy left, picture right, steps below) that any product
could use. A map sheet shows the product's idea before a word is read: a plot on a map, and the
named maps that describe it. Georgia came installed with the computer and read as a default.

**What it cost.** It reverses 2026-11-23's rule that the steps fit the first screen, and the
"What the maps show" section folds into the legend. The sheet's own drawing-in animation was
dropped, since the app allows one entrance (`animate-rise`). New words await the owner's approval:
"Legend", "Your plot", "Pasted, uploaded or drawn." and "Illustration, not to scale".

---

## One scale for type, corners, gaps, weights, colours and shadows

**Decision.** The app uses only these values (owner, 2026-12-13, plan 14, DS-Q1 to DS-Q8). The
sizes, corners, colours and shadows are named in [`globals.css`](../../src/app/globals.css) and
[`palettes.css`](../../src/app/palettes.css); the gaps and weights are held by the scale check (plan 14, task 2).

- **Text, eight sizes.** 32, 24, 17, 15, 13 and 12 pixels, each a step up on a phone, and two
  display sizes that grow with the room they have: `display-lg`, the landing hero's (now its title card's), from 36 to 88 pixels by the width of its column,
  and `display`, the lookup title's (the landing sections' too until 2026-12-24), from 28 to 40 (values approved by the owner from pictures at desktop, tablet and phone width, 2026-12-13). Three exceptions,
  each named where it is used: 16-pixel form fields on a touch screen, so an iPhone does not zoom
  in; the print page's sizes, in points; and the chat's source number, set relative to the text
  it follows.
- **Corners, five.** 6 for small marks (`tip`), 8 for buttons and fields (`control`), 12 for
  cards and panels (`panel`), 16 for a page's main object, the lookup box and the result card
  (`main`), and fully round.
- **Gaps and padding, twelve.** 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48 and 64 pixels. 2 and 6
  only inside small controls. The exceptions are each a place rather than a gap: the map zoom bar's
  knob is shifted 5 pixels to sit centred on its line (owner, 2026-12-14, plan 14, task 5); the
  phone's top bar and the landing page's header keep 104 pixels on their right, and a page pane's
  title 88 each side, for the floating theme switch (owner, 2026-12-14, task 10). A padding that is the larger of a step and
  the phone's safe area, round a notch or home bar, is judged by its step (owner, 2026-12-14,
  task 10).
- **Weights, four.** 400, 500, 600 and 700.
- **Colours.** Only the palette's named colours. The result figures' wash (`--figure-wash-from`,
  `--figure-wash-to`) is its own pair, apart from the stronger wash that marks a chosen thing.
  The JRC map's legend green (`--map-jrc-forest`) is one value for every palette and theme; its
  swatch stays square, as the map's cells are (owner, 2026-12-14). A button on the map takes the
  map's own hover (`--map-hover`), a solid step from the surface, so the map never shows through it
  (plan 14, task 5).
- **Shadows, two.** `card`, faint and off in dark mode, for things that rest on the page; `float`,
  a rim and a deep shadow, for things that lie over something, and for everything over the map.
  Float has one version for a shape rather than a box (`--shadow-float-shape`), its two soft
  shadows without the rim, for the draw guide's pointer (owner, 2026-12-13, plan 14, task 4).
  Buttons on the map take the shared looks `MAP_GLYPH`, `MAP_ROUND` and `MAP_ROUND_MAIN`, whose
  float rim is their edge (plan 14, task 5).
- **One way of styling.** Classes and the shared looks in [`ui.ts`](../../src/components/ui.ts). A page
  style file keeps only what classes say badly: the map library's own parts, print, complex
  "when this contains that" rules, and an animation of several parts on one timeline, such as the
  draw guide's (owner, 2026-12-13, plan 14, task 4). What it keeps uses the named values only.
- **One place to look a value up.** The app's own page at `/design` draws every value above and
  every shared look, with a line on when to use each (plan 14, DS-Q9). It shows on a laptop and on
  preview links, not on the public site.

**Why.** Each screen was polished on its own and nothing stopped a hand-typed value, so by plan 13
the app had 27 text sizes, 16 corners and 92 gaps ([inventory](../plans/14-design-system/inventory.html)),
and read as assembled rather than designed. Each choice keeps what already worked: the display
sizes keep the landing page's poster feel under the system, the large corner keeps the main object
apart from the tiles around it, the gap list matches what the classes already used, 650 becomes 600
so the result's table headings match every other tile title, and float gives the map's controls
contrast in dark mode, as the note over the map already had.

**What it cost.** It reopens plan 6's closed type scale by two sizes. Screens the owner already
approved shift by a pixel or two as they fold, so each screen task in plan 14 shows before and after
pictures for the owner to approve.

---

## The radius says its default, and an error sits under the box

**Decision.** From the owner, 2026-12-24:

- **The radius box reads "Radius in metres (0)",** with − and + buttons that step ten metres. 0 is
  the default and means the exact point, typed or left empty, so no one-point lookup changed.
  Anything else that is not a radius is refused with "The radius must be 0 or more metres, such as
  300." (owner, 2026-12-24, in the review of PR #86).
- **The red line saying why a lookup was refused sits under the lookup box,** never in it. So do the
  grey line for text the app cannot read and the notice that Look up will use the AI, their words
  unchanged (owner, 2026-12-24, second round), and the line saying the AI is reading, with its
  Cancel (third round). The notice still shows before anything is sent. The card to confirm what the
  AI found stays in the box.

**Why.** "(optional)" did not say what an empty box does. The error opened inside the box and
stretched it, which looked wrong. The others did the same.

**What it cost.** A typed 0, refused before, is now read as the exact point.
`scripts/refusal-place-browser.mjs` holds the four lines' places.

---

## One icon set

**Decision.** From the owner's answers of 2026-12-24:

- **Every icon is Lucide's,** in the app's own frame and one line weight, kept in
  `src/components/icons.tsx` with nothing installed. A typed arrow or star is an icon too.
- **A button with words takes an icon when its action has an obvious picture:** Look up, Choose
  file, Download, Search, Swap, Try again, Stop, Sign in, Sign out, Delete. Cancel, Edit, Clear, the
  chat's suggested questions and links inside sentences stay words.
- **One picture keeps one meaning.** In the sidebar, My plots is a bookmark (it had the Draw
  outline tool's shape), Next steps a checklist (it had the map layers') and the account one person.
- **Each Settings row starts with an icon,** in one column, so the rows read like the sidebar's.

**Why.** Half the icons were Lucide's, the rest drawn by hand or copied from Odyss, and a few buttons
had a drawing of their own with a thicker or thinner line. An icon helps a person find an action,
but one on every button is clutter.

**What it cost.** Look up, Choose file and a few other buttons are wider by one icon. `scripts/icons.test.mjs`
fails when an icon is drawn or typed outside the one file.

---

## Settings, fields and links (plan 14, task 4)

**Decision.** From the owner's review of the plan 14, task 4 pictures (2026-12-13):

- **A text field takes its card's colour,** with the strong edge, as in Odyss. No field takes the
  page shade.
- **Settings is one flat list,** a hairline between rows and no group headings. Each row says its
  setting once, with one grey line only where it adds something the row does not say (mockup 2 of
  two). The first row is the account: Guest with Sign in, or the email with Sign out.
- **The display mode switch is three icons** (sun, screen, moon) on the lookup switch's track, each
  named in a tooltip, the chosen one in Paper and moss's wash.
- **A link that only opens a page is a plain link:** My plots, Privacy and Delete account. Sign in,
  Change password and Sign out stay buttons.
- **No button is stretched wider than its words,** with one exception the owner kept: the sign-in
  and sign-up window's main button spans its form.

**Why.** A field in the page shade looked like a hole punched in the card. The Settings rows had
headings, labels and grey lines that each said the same thing again, and buttons stretched to one
width made a page link look like an action. Odyss, the reference app, does each of these the way
chosen here.

**What it cost.** It reverses plan 11's "Settings aligns its actions" and the 2026-11-20 field
shade. `scripts/settings-layout-browser.mjs` now checks that no action is stretched and that only
the buttons have an edge; it needs the development database, so it was not run in task 4.

---

## Lookup actions stay with their results

**Changed (owner, 2026-12-24).** The row of actions, the panes and the chat's window buttons gave way to tabs: [A result is one box with four tabs](#a-result-is-one-box-with-four-tabs).

**Decision.** From plan 11 (owner, 2026-11-23), Look up uses code first, then eligible AI extraction after sign-in, preserving the draft and asking for compact coordinate confirmation. Only the result footer shows the model selector, Summarise and an icon that opens Save plot. A successful summary replaces Summarise with Chat more about this plot; summary and chat use the same model choice. Save uses My plots without folders. KPI cards use a soft rose-to-sage wash.

The hand/pointer buttons are removed; clicking an active drawing tool or Escape returns to neutral navigation. The remaining drawing controls float bottom-centre in the map with a blurred backdrop, a red eraser and help behind i. JRC controls collapse to an icon; the target fits the current plot without geolocation. The sidebar, map/results width and results/chat height can be resized with pointer or keyboard, reset, and temporarily expanded without discarding the chosen sizes. Phone sheets have no resize handles.

The first pointer-initiated Tab accepting an example skips the card's thick focus ring; subsequent navigation and keyboard-only entry retain rings. Guidance sits above the input. Settings keeps Light/Dark/System and hides palette selection without changing stored colours. Its actions shared one width until plan 14, task 4 ([below](#settings-fields-and-links-plan-14-task-4)).

**Changed in the PR's review (owner, 2026-11-23).** Before Look up is pressed, a line under the box says when it will send the text to the AI. "Ask about this plot", an icon in the result's row, opens the chat before any summary and without an account, since the chat's answers come from code; with a summary in, Chat more opens it too. A failed summary offers to try again. The Save window says saving clears the summary and chat. "Summarise" is spelt as the rest of the app. Beside the open chat the result's card starts at 62% of the column, so its readable part keeps about 55/45; on a phone or a very short window it may fall to 45%. A folded result hides the action row while the chat is open. ([PR #50](https://github.com/palasuhas/eudr-plot-evidence/pull/50))

**Changed after the merge (owner, 2026-11-23).** The AI model menu leaves the result's row and sits only in the chat, under the typing box, beside the ring of today's AI use, for a signed-in person. Summarise uses the model picked there, the default until it is changed, not remembered after leaving the page; the ring and menu do not appear beside Summarise. ([PR #52](https://github.com/palasuhas/eudr-plot-evidence/pull/52))

**Changed by plan 12 (owner, 2026-11-23).** One row of actions under a result: Satellite pictures, the main button with its picture glyph and word, then Summarise, a second button with its glyph and word, then Print and Save as glyphs in the second button's look. In a narrow result Satellite pictures keeps its glyph only, its tooltip naming it, so the row keeps one line. The chat waits for a summary: no chat button shows before one, signed out or in, which reverses the PR #50 review's M2, so a signed-out visitor has no chat. When a summary fails or the day's AI use is spent, the chat's own glyph shows beside "Retry summary", since the chat needs no AI. The first summary uses the default model; the chat's menu sets the model after that. "Chat more" and "Retry summary" are shorter words for one row. ([plan 12](../plans/12-lookup-fit/lookup-fit.md), P12D-2, P12D-4)

**Why.** The owner found duplicate AI buttons, stretched controls, persistent drawing copy and scattered actions distracting. The new flow puts each action beside the thing it affects and makes extra help available on demand.

**What it cost.** AI extraction may prompt sign-in during Look up. Compact icon controls rely on accessible names and tooltips. Pane preferences last for the current visit only. This entry supersedes the action positions, fixed pane proportions, visible tool toggles and palette-picker details in the earlier entries below; their dated rationale remains historical.

## Every card wears the lookup box's edge

**Decision.** Every card and tile (the shared `TILE`, `FOLD` and `STEP`, the reading pane `PANE`, and the My plots list) wears the lookup start box's edge: a one-pixel line in `--color-card-edge` and the card shadow. In light mode the edge is the palette's line and the shadow shows; in dark mode the shadow is off and the edge is the line a step brighter, as the start box's was. `ui.ts` `CARD_EDGE` and `globals.css` `--color-card-edge` are the one place for it, and `scripts/lookup-box-browser.mjs` measures it in all four palettes, light and dark.

**Changed in the same round (owner, 2026-11-23).** The start box's example is only an example, so it sits lighter, and Tab in the empty start box puts it in, so a visitor can try the app at once; a note with a drawn Tab key says so, where there is a keyboard. A second Tab moves on, and beside a result the strip's box takes Tab as any box does. The radius box has up and down buttons inside its edge, which step ten metres, never to zero or past the largest circle; the arrow keys do the same. (Since 2026-12-24 the buttons are − and +, and they step down to 0, the exact point, [above](#the-radius-says-its-default-and-an-error-sits-under-the-box).)

**Why.** Suhas liked the start box's edge and asked for it on every tile, and asked for the example to read as an example a visitor can try with one key (2026-11-23).

**What it cost.** The example can go only about a tenth lighter before it drops under WCAG's 4.5 to 1 for text, which the app has held since review PR38-3; going further is the owner's call. Tab does something new in one place, the empty start box, once. Tiles inside a pane carry a shadow on the raised layer, a little heavier than before. ([PR #47](https://github.com/palasuhas/eudr-plot-evidence/pull/47))

---

## Every dropdown has one look

**Decision.** Every `<select>` takes the field's box (`FIELD`) and one shared block in `globals.css`: the app's chevron, the shape of the fold's chevron, in the muted ink, in every browser. Where the browser lets a page draw the open list (Chrome and Edge from 135) and the pointer is a mouse, the list is a floating layer: the card surface, the floating rim and shadow, a hover wash, and the chosen row in the one look of a chosen thing (next layer up, medium weight). Elsewhere the browser draws the list, its rows in the palette's colours, its highlight the system's. A phone keeps its own picker. The chat's model menu may be a compact, borderless variant of the box (`FIELD_QUIET`, plan 14, task 6), never of the chevron or the list. `scripts/dropdowns.test.mjs` holds every dropdown to this.

**Changed in the same round (owner, 2026-11-23).** A plot's result has no model menu beside "Sum up in words"; the default model answers there, and the file check's menus stay. The save line under a result is centred, and the space under it matches the space beside the text. The line under the lookup's boxes, such as "A circle of 600 metres around …", has room above and below it, and the map is a little shorter for it; Draw on map keeps one line of room there, so a refused drawing's line moves nothing (owner, 2026-11-23, review PR47-R2).

**Why.** Suhas found the plot chat's model menu opening as the browser's default list, a bright system-blue row in a grey box with a large arrow, and asked for the dropdowns to be fixed across the app (2026-11-23). CSS alone reaches the closed box everywhere and the open list in Chrome and Edge, so no custom menu was built: the native one keeps its keyboard, screen reader and phone behaviour for free. The menu beside the summary, the save line and the cramped line above the map came from the owner's screenshots the same day.

**What it cost.** In Firefox, Safari and older Chrome the open list's highlight stays the system's colour. Phones keep their own pickers, which do not follow the palette: the owner chose them for their familiar, large, accessible controls, on the condition that the closed box still looks as the app does (2026-11-23, review PR47-R3). It does, in light and dark, and its words are 16 pixels under a finger so an iPhone does not zoom the page. The map is about 14 pixels shorter on a desktop. ([PR #47](https://github.com/palasuhas/eudr-plot-evidence/pull/47))

## The lookup's panes, drawing and guide

**Changed (owner, 2026-12-24).** The row of actions, the panes and the chat's window buttons gave way to tabs: [A result is one box with four tabs](#a-result-is-one-box-with-four-tabs).

**Decision.** The lookup has one desktop layout: the map in the middle and the result in a pane on its right; the Wide map layout and its switch are gone (owner, P10D-3). The plot's chat starts closed behind an "Ask about this plot" button at the foot of the result, and opens under it in the same pane, about 60/40, each part scrolling on its own; on a phone it opens inside the result's sheet (P10D-2, P10D-6, P10D-12). Expand, a glyph beside the result's close button, and Satellite pictures widen the result to half the page and fold the sidebar; Shrink gives the sidebar back unless the person had folded it (P10D-5, P10D-13); a phone has no Expand. Outlines are drawn with Terra Draw like circles, the way map and CAD tools draw: a click adds a corner, a double-click, Enter or a click on the first corner finishes, Backspace or Ctrl+Z takes a corner back, Escape drops the outline, and a corner can be dragged while drawing (P10D-7). The drawing tools are two switches, [Hand | Pointer] and [Outline | Circle], and a finished shape chooses the pointer (P10D-8). A see-through cursor plays the next step on the map after 6 seconds without a click (8 between corners), at most twice a step and never for a tool already used to finish a shape (P10D-9, P10D-10). Finish boundary, and the Look up that follows it, sit below the map, centred (owner, 2026-11-22). Under a finger the lookup's controls are 36 pixels, its drawing toggles square (owner, 2026-11-22). The map's credit folds behind its i button 5 seconds after the map loads (publication notice fix, 2026-11-25), and the footer's i button is gone.

**Changed in the PR's review (owner, 2026-11-23).** From 768 pixels wide the result's column starts at the way switch's row, so the room above the result is the result's; the drawing tools or a way's form take a row of their own under the switch, the tools starting at its left edge. The opened chat is a card of its own under the result's card, its button still at the result's foot. Show satellite pictures and Print evidence sheet sit side by side wherever both keep one line. On a narrow map the drawing hint folds into "How to draw". On a tablet a result folds the sidebar, and the title beside it is one smaller line. The tools are named Hand, Pointer, Outline and Circle everywhere. ([review](../plans/10-lookup-layout/review/review-pr42.md))

**Changed again by the owner's next round (2026-11-22, branch `fix/lookup-map-round`).** While an outline is open, each corner placed is a dot, and a tick and a cross float beside its last corner: the tick finishes it once it has three corners, the cross discards it as Escape does; the other ways to finish stay. The guide's cursor is larger and shadowed, and its click ring larger; with reduced motion that ring shows, still, at every step it clicks (owner, review PR43-7). The map dims round where it plays until the pointer moves, so only an idle person sees the dimming, and with three corners it clicks the tick, not the first corner. A long bar under the zoom buttons zooms far in or out in one drag. The forest layer's box sits in the map's top-right corner, above the zoom buttons, its tick box at the row's right end. A drag of the map shows a closed hand under every tool. The result's column starts beside the title, under the theme switch; the opened chat takes about 45 of the column, not 40; its "Try asking" questions are small pills on one line. A figure box in the result has an edge and a shade a step deeper than before. Satellite pictures widen the result to about two thirds of the page, not half, leaving 26rem of the window where it allows, for the map, the folded sidebar and the margins.

**Why.** Suhas asked for these on 22 November 2026, with Odyss's results page as the picture of the chat, and chose each point in the question panel ([plan 10](../plans/10-lookup-layout/lookup-layout.md#what-the-owner-decided)); the button sizes and Finish boundary's place came in chat during the build. The result, the map and the chat had competed for one space, and the drawing tools mixed what the mouse does with what to draw. The questions the unattended build answered itself are in [its questions file](../plans/10-lookup-layout/lookup-layout-questions.md). The round of 2026-11-22 came from the owner's own use: the guide was easy to miss, finishing an outline meant finding the first corner, and zooming far took many clicks.

**What it cost.** This replaces parts of [The lookup opens as a start page](#the-lookup-opens-as-a-start-page-with-three-ways-in) (44 pixels under a finger, the corner count and Finish boundary above the map) of [The lighter lookup](#the-lighter-lookup-and-paper-and-moss-as-the-default) (the layout switch), and of [Approved desktop screens and appearance](#approved-desktop-screens-and-appearance) (the Wide map layout). The outline reaches into Terra Draw's private parts for three things it lacks, pinned to version 1.39 ([`code.md`](code.md#the-map-uses-maplibre-and-terra-draw)). The original three-second credit timing was replaced with five seconds in the owner's authorized notice fix on 2026-11-25, following OpenStreetMap's attribution guidelines. Other pages keep a phone's 40-pixel buttons.

## The plot chat's round: the EUDR cut-off, quieter replies, and its own window buttons

**Changed (owner, 2026-12-24).** The row of actions, the panes and the chat's window buttons gave way to tabs: [A result is one box with four tabs](#a-result-is-one-box-with-four-tabs).

**Decision.** A question about compliance, risk or legality gets code's answer, never the AI's: the EUDR's cut-off date, 31 December 2020 (Regulation (EU) 2023/1115, Article 2), both maps' readings against it, Hansen's own coloured label, and a line saying the maps are evidence, not a legal finding, and that legality and a due diligence statement are not covered. It never says "compliant". Explain asks the AI to say in everyday words what the evidence means, not to repeat the figures, and its label adds "AI can make mistakes". Replies are open text with no tile and no line; the user's question keeps its bubble. A reply's maps are small raised numbers in the link colour after its last line, 1 always JRC and 2 always Hansen, a quarter smaller than the text, underlined on hover, a tooltip naming the map, and a link to it. The conversation fades out at its foot, and the sign-in line is centred. The result's card and the chat's card each have Minimise beside Close, and the chat an Expand that widens the column as the result's does; not on a phone. A minimised result's row names it, "Plot evidence" or, for a spot, "Result". Signed in, the model menu sits under the typing box, borderless, with a ring beside it filling with today's AI requests, its words in a tooltip (replacing P10D-4's "no usage bar"). A circle picked up with the Pointer is one ring, its handles hidden, still resized from its edge (PR #48).

**Why.** Suhas asked for each of these on 23 November 2026, in chat and in the question panel, from screenshots of the chat in use: a compliance question had got a refusal with no figures, Explain repeated the reply above it, and the pills, tiles and lines made the chat busy. The cut-off is the law's own date, so code can state it; the line about what no map shows keeps the rule that no result states a legal conclusion ([`AGENTS.md`](../../AGENTS.md), Correctness).

**What it cost.** Hansen's tree-cover loss is not the EUDR's deforestation, so the answer says so rather than implying it. The usage ring adds a read of `app.ai_calls` (GET `/api/ai`) each time the chat opens and after each Explain. A circle's hidden handles leave no cue but the resize arrow over its edge.

**Changed (owner, 2026-12-24).** Explain covers only maps that gave a reading, and a reply in which none did has no Explain button. The AI is not told of a missing reading: code's line already says "Not available", and told of one, the AI called the loss unknown on a plot where Hansen had mapped it. A map that covers only part of the plot is named in what the AI is sent, so its gap does not put the other map's reading in doubt. ([PR #81](https://github.com/palasuhas/eudr-plot-evidence/pull/81))

## A focus ring is the keyboard's alone

**Decision.** No control draws a ring around itself after a mouse click or a tap; the ring shows only once the keyboard is in use. A small text box clicked into still turns its own edge the accent colour, as Odyss's does, so it shows where typing goes: the lookup's radius box, the other boxes on its row and the plot chat's box. The lookup's big start box stays as it was chosen: a click changes nothing around it. The rings this covers are the lookup's way switch and layout switch, the radius row, the plot chat's box, the map's zoom and credit buttons and Settings' palette choices. Each now keys on the app's one keyboard signal, `data-keys`, as the global ring already did; a label in Tailwind uses the `key-focus:` variant. The map's buttons show the app's accent ring alone, without MapLibre's blue glow, and the zoom buttons draw it just inside themselves, since their box cuts off anything outside it.

**Why.** Suhas asked on 21 November 2026, after seeing the radius box ringed after a click, the same fault fixed for the start box earlier that day. Chrome's own rule for a focus ring, `:focus-visible`, matches any text box clicked with a mouse and anything focused by script, so rules written against it alone ringed on a click. MapLibre's credit button drew its blue glow on any focus. Asked whether a clicked text box keeps its accent edge or shows no change, Suhas chose to keep the edge. The review of the change (PR #40) found the credit button showing the glow and the ring together and the zoom buttons' ring cut to a stripe; Suhas chose the app's ring alone, drawn where it can be seen.

**What it cost.** A rule that draws a ring must now name `data-keys` (or use `key-focus:`); one that names only `:focus-visible` brings the fault back, and `scripts/focus-ring-browser.mjs` catches it only for the controls it lists. MapLibre's glow is switched off with `!important`, as its stylesheet loads after the app's; a MapLibre update that moves its glow to another property would bring it back, and the check would catch that only on the zoom and credit buttons.

## A message sits where it is met

**Decision.** A refusal or failure sits beside what was pressed or typed: under the lookup's box, on the file check's button row (above the button on a phone), under a dialog's main button, under the result button that failed. A page that waits shows its loading line where its content will start, at the frame's left edge under the title; a button that waits shows its wait inside itself; a page slow to arrive shows a ring beside the theme switch, where the eye goes after a click in the sidebar. The map's own notes (a drawing warning, a file it cannot draw, the forest layer and its loading line) stack in one column in its top-left corner, clear of the zoom buttons, the warning first. A note opened from an information button opens beside the button, inside the window. The lookup's start page and its workspace glide into each other when Draw on map is chosen or a result arrives: the title and the way switch travel to their places and the rest crossfades. The start page's File upload way uses the app's grey "Choose file" button, not the browser's own control.

**Why.** Suhas asked on 21 November 2026 for spinners, failure notes and workflow notes to be placed with thought, to be friendly and accessible, and for the lookup's start page to be reviewed. Odyss's rules: an error stays beside its field, a note takes the free space, and nothing jumps. Before this, three map notes could lie on top of one another in one corner, the file check's refusal sat a row below and across from its button, and the start page swapped for the workspace in one frame.

**What it cost.** The way switch's change now lands a frame after the click, inside the glide, so a browser check must wait for the box rather than type at once. The "How to draw" note still opens over the map's top-right corner, its zoom buttons included, until it is closed.

## Every page title sits at one spot

**Decision.** Every page but the lookup shares one frame and one title: the same width (1280 pixels at most), the same gutter (40 pixels, 24 on a phone), and the title left-aligned at the frame's edge in the 32-pixel size at weight 700, its one line under it. A reading page such as Privacy narrows its text, never its frame. The not-found and error pages use the same frame; the page shown when the whole app fails (`global-error.tsx`) stays centred, since then the frame itself has failed (owner, 2026-11-21, review PR37-14). Section titles are 24 pixels and small titles 17, both at weight 600; Sources and method shows all three levels, its sections parted by hairlines. The lookup's start page stays centred. From the owner's ChatGPT mockups, five things came in: a country's "Background for the country" is said once, in sentence case, above its three tiles, where each tile repeated it in capitals; a map's label is one look everywhere, plain words behind a dot of its map's colour, its figure in that colour, with no pill (owner, 2026-11-21); the country list gives the label and the loss a column each, the loss a bare right-aligned figure in the map's colour; in a figure box the caption keeps the colour; a country's page leads with one figure box under its name, the loss since 2021 large and its label as the caption, as a plot's result leads, and the label sits beside the Hansen table it is read from too (owner's choice of two of three drawn options, 2026-11-21); "View country" is words and an arrow, not a boxed button, and its column lines up with its header; the file check's table takes the app's one table look; the empty and signed-out lines sit under the title at the frame's edge. Smaller things moved into line too: the sign-in's and Settings' close buttons are one shape; the sign-in's title is the 24-pixel size; the file check's panel takes the hairline and the panel's corner, and Choose file the grey button's look; the footer's Sign in and Privacy links look alike; a plot chat's error shows in the error red; and a country row loads its page's frame ahead of a click, so its loading line shows at once.

**Why.** Suhas chose it on 21 November 2026, asking for the app's look to be made consistent with Odyss as the bar and the ChatGPT mockups where they help. Titles came in four sizes and two alignments, so a page sliding in after another moved its title. Odyss tried centring and dropped it because centred titles cannot line up page to page.

**What it cost.** This reverses the centred titles and introductions of [Neutral page and sidebar](#neutral-page-and-sidebar) for every page but the lookup. Sources and method lost its larger title. A country page's text changed: the background heading shows once instead of three times, which `scripts/result-text-browser.mjs`'s saved copy does not know.

## Every move between pages slides

**Decision.** Every link inside the app slides the page as the sidebar did: the page left fades out and the next slides 24 pixels in, from the right going deeper or down the sidebar, from the left coming back. The browser's Back and Forward slide the same way, Back from the left where the browser says which way it went. Opening or closing the sign-in, sign-up or Settings over a page does not slide, and choosing a saved plot in My plots does not either, since the list stays and only the reading pane changes. Links go through one component, `MoveLink`, after Odyss's. The focus ring shows only once the keyboard is in use, so a dialog no longer opens with a ring round its close button or title. Every dialog, the phone's sheet and its drawer share one scrim, without blur.

**Why.** Suhas chose it on 21 November 2026. Only the sidebar slid; every other move swapped the page in one frame, which felt like two apps.

**What it cost.** A move holds the old page for up to one second while the new one comes from the server, as the sidebar's did. Back and Forward slide only in a browser with the Navigation API; elsewhere both slide from the right.

## One loading look: a ring and a line

**Decision.** A page or a part of one that waits for the server shows one block where its content will appear: a small turning ring and one line saying what is being read, such as "Reading your plots…". Nothing shows for the first 0.4 seconds, so a quick answer never flashes it. After 20 seconds the ring goes and the line says the page did not finish loading. Every button that waits uses the one busy look: its words swap for what it is doing after 0.4 seconds, with the ring beside them, and past 3 seconds the seconds count, in a space kept so the button never changes width. Signing in and out, saving, deleting, asking the AI and looking up again now do this too.

**Why.** Suhas chose it on 21 November 2026, from three options: words with a ring, words alone, or grey placeholder shapes. Each page wrote its wait differently, some at another size, and several buttons changed width or said nothing while they worked.

**What it cost.** The ring is the app's first loop, so the motion rules allow a second keyframe, `turn`, and `scripts/motion.test.mjs` names it. Its round is two screen lengths, so no fifth length is written. With reduced motion asked for, the ring stands still.

## The lookup opens as a start page, with three ways in

**Decision.** The lookup page opens with a title, three ways to give a place, one line of help and one box, and no map. The ways are Coordinates, File upload and Draw on map. Coordinates is the default: one coordinate is a single location, one with a radius is a circle, and three or more are a plot's corners. The box takes typed or pasted text and a dropped file. Under it the page says what it read, and "Look up" works only once something was read. Under Coordinates and File upload the map is shown only while a result is: closing the result, or choosing one of those two ways from another, goes back to the start page. Draw on map always has the map. Once made, the map is kept and only hidden on the start page, so where a person panned and zoomed survives (owner, 2026-11-21, after review PR36). A table pasted or dropped is read as one plot's corners only when it has just a latitude and a longitude column; with any other column it may list several plots, and the page points to the file check (owner, 2026-11-21, after review PR36). The three ways are one switch on every screen, beside a result too, and the drop-down that stood in for it on a desktop is gone. The text in the boxes is Odyss's: the page's own typeface, and a grey example standing in for the box's name. The method switch and the drawing tools are one switch design, Odyss's theme switch: a grey track 34 pixels tall with a 28-pixel knob, at every width with a mouse and 44 under a finger, the chosen choice a raised knob on it, and a hover that only darkens the words. 34 is the middle of Odyss's 32 and the 38 an older rule had stretched the drawing tools to (owner, 2026-11-21). The drawing toolbar sits at the right end of its row, and the tools, Undo and Clear show their glyphs only, since each one's tooltip says its name; a tooltip never opens under a finger, so on a touch screen the line under the corner count says what the chosen tool does, as it did on a phone (owner, 2026-11-21, review PR38-2). Mockup B's rule before the tools went with their centring (review PR38-5). The corner count and Finish boundary sit above the map, with no line under them. On the start page the box's text takes the help line's colour and plain figures, and its example is smaller, in the faint grey, at WCAG's 4.5 to 1 for text rather than Odyss's 3 to 1 (owner, 2026-11-21, review PR38-3). Clicking into the box changes nothing around it, as Odyss's box does, and the keyboard alone rings it. In dark mode the box stands a step off the page, about 1.2 to 1, and its edge about 2 to 1 against it, near Odyss's 1.15 and 2 (owner, 2026-11-21). The glide into the workspace fades the page out over 240 ms and in over 480, slower than a page change (owner, 2026-11-21). Everything that floats (a note, a dialog, the drawer, the sheet, and the plot's label on the map) casts a deeper shadow than Odyss's, in dark mode too, where Odyss has none, so a note or a label over the map stands off it (owner, 2026-11-21, the label confirmed in review PR38-4). The main button is aubergine and berry with white words in dark mode too, and the second-choice button's thin edge runs the logo's rose to pine, from its second rose stop so the edge clears 3 to 1 on every layer (owner, 2026-11-21). The line "Nothing you send is stored unless you save the plot" left the lookup page (owner, 2026-11-21); the footer's "Plots are saved only when you choose" and the privacy page still say it. The country form left the lookup page, since Country overview has its own page.

**Why.** Suhas asked for it on 21 November 2026, with two screenshots of Odyss's lookup as the reference: most people arrive with coordinates or a file to paste, so the first screen should be the place to paste them, not a map to draw on. Five ways had grown from how the code was built (a spot, a circle and a file were separate forms), not from how a person thinks of a place. One box that reads what it is given removes the choice between them. The line under the box is there because the reading is a guess about someone else's text: the order of latitude and longitude most of all, which the page states and lets the person swap.

**What it cost.** A person who wants to draw sees the map one click later than before. A typed plot is no longer drawn on the map before it is sent, since there is no map until its result. A box's name inside it, set the day before, gave way to the grey example; the name is kept for screen readers. The start page is the same title, choice and form as the workspace, laid out differently by a `data-start` mark on the page, so the stylesheet carries a second layout. In Paper and moss the chosen way takes the logo's rose-to-sage wash, where Odyss's is white, because that palette's convention says so. Code reads plain pairs, compass letters, degrees with minutes and seconds, labels and a headed table; anything else goes to the AI's reading or is refused ([`code.md`](code.md#the-ai-may-point-at-coordinates-in-a-persons-own-text)). Eighteen older browser checks named the five ways or expected the map at once, and were rewritten; the nineteenth, the result-text check, was rewritten in review PR36, dropping two checks the start page makes untrue: nothing above a result moves, and the country on the lookup. Its saved copy still needs the live map servers to re-record.

## The lighter lookup, and Paper and moss as the default

**Decision.** The default palette is Paper and moss: a near-white page, a pale green-grey sidebar and white cards. In it the sidebar's current page, the lookup's chosen method and the drawing tool in use take the logo's rose-to-sage wash with dark pine words: #dbbbbf to #b3d0c2 in light mode, #e0c3c5 to #a7c0cf in dark (owner, 2026-11-21, replacing the green fill and the aubergine knobs, so the main button stays the one strong fill). The other three palettes keep their colours and mark a chosen thing a layer up. In every palette the sidebar is 208 pixels wide, with plain-case group headings and a chevron to fold it. The lookup's layout switch is two icons in the theme switch's own track. Each lookup method is one row of boxes with their names inside, at one height, level with the method box. A plot's result leads with one box per map, holding its figure, the label naming the map and a button for its source, and says nothing twice on screen.

**Why.** Suhas chose the lighter of two mock-ups on 20 November 2026 ([the comparison](../reference/approved-mockups/README.md#lookup-comparison-20-november-2026)), then asked in the same session for the icon switch, the aligned method row, the compact result and the two colours. On 21 November the owner moved every chosen thing to the logo's wash, so the aubergine main button is the one strong fill on a page and the sidebar and the page say "this is on" in one voice. The other palettes were left as approved the same morning.

**What it cost.** The convention that a chosen thing is never marked by colour now holds in three palettes of four. Paper and moss's dark colours are derived from its light ones, since the mock-up shows light only, and the owner has not yet approved them. On screen the "Evidence for this plot" line and each source's name are left to the result's title, the boxes' labels and the source buttons; paper and screen readers keep them. A pasted GeoJSON file shows one line, and the map shows the rest.

## Approved desktop screens and appearance

The entry above supersedes this one's default palette.

**Decision.** At desktop widths the lookup opens with the sidebar. The map and its conversation sit beside the evidence. Selecting **Wide map** moves the measurements below the map and puts navigation at the top. Both layouts use the same method switch and drawing tools, so the open plot carries across the switch. The landing page uses the approved field illustration, and the file checker lists the plots, countries, geometries and faults in the submitted file.

**Why.** Suhas approved these four screens on 20 November 2026. The warm shell background and eucalyptus rail are the default. Each optional palette has its own page and rail colours and follows the device's light or dark preference unless the user overrides it. [Approved screens and palette references](../reference/approved-mockups/README.md)

**What it cost.** A dark pine sidebar needs light text even in light mode. Navigation uses foreground colours paired with its own background. Fog and chalk's dark companion keeps the lighter sidebar from its approved light reference.

## Neutral page and sidebar

The approved desktop screens and palettes above supersede this entry's page and sidebar colours and the heading alignment on those screens.

**Decision.** The page is off-white and the sidebar grey in light mode, and both are charcoal in
dark mode, after Odyss’s neutral surfaces. A filled accent marks the primary action and an accent
edge a secondary one. Navigation and pickers show their selection in neutral shades. Focus, errors
and evidence labels keep their own colours. Standalone headings and short introductions are
centred; form labels, tables and detailed evidence stay left-aligned for scanning.

**Why.** The owner chose this on 2026-11-19 and confirmed it on 2026-11-20 (PR #22). Neutral
surfaces leave colour to the things that carry meaning: the action to press, a focus ring, an error,
a map's label.

**What it cost.** The warm ivory page of plan 6 (P6D-10) is gone, and links on the reference pages
are body-coloured and underlined rather than accent-coloured.

## Resting surfaces follow Odyss; hover and selection keep the step

The approved palettes above supersede the specific resting colours in this decision.

**Decision.** The sidebar, the page and the cards resting on it take Odyss's surfaces. In light mode
a warm grey sidebar frames an off-white page and white cards. In dark mode the charcoal sidebar is
darkest and cards are lighter than the page. Two things still step: hover and selection darken in
light mode and brighten in dark mode, and anything that floats over the page (a menu, a pop-up
note) takes the overlay shade. A tile inside a white pane, such as the lookup's result pane or the
phone sheet, takes the raised shade so it never blends into what holds it.

**Why.** The owner asked for Odyss as the reference for the sidebar, page and tiles on 2026-11-20
(PR #25), and approved this convention over the 2026-11-10 one the same day. The flat resting
surfaces read calmer; keeping the step for hover, selection and floating layers keeps what the
2026-11-10 convention was for: telling what is on top, and what can be pressed.

**What it cost.** Resting cards on the page no longer step away from it in dark mode by shade alone.
Text fields inside a card took the page shade, so they read as set into the card in dark mode, until
plan 14, task 4 gave them the card's own colour ([below](#settings-fields-and-links-plan-14-task-4)). The
review that found a pane's tiles blending into it (PR25-R2) added a check,
`scripts/shared-pieces.test.mjs`, that a surface-coloured pane gives its tiles the raised shade.

## A layer steps darker in light mode and lighter in dark mode

**Superseded on 2026-11-20** by the entry above, for resting surfaces only. Hover, selection and
floating layers still follow it.

**Decision.** Whenever one part of a screen sat on top of another, the part on top was a visibly
different shade: darker in light mode, lighter in dark mode, at every level.

**Why.** The owner set this on 2026-11-10, after the atlas page's idea menu opened in the same colour
as the card beneath it and could not be told apart from it.

## Guided workspace controls and sidebar

The lookup workspace follows the Odyss button scale. The method switch and the drawing tools are one switch, a 34px track with 28px knobs, and the drawing tools are glyphs only (owner, 2026-11-21). Undo, Clear and the drawing note are 32px glyph squares. Finish boundary and Look up take the one button height (owner, 2026-12-24; [above](#one-button-height-a-red-edge-on-the-last-step-of-a-delete-tinted-pills-in-the-chat)). Labels use 13px type and tool glyphs use 14px. Keep the idle lookup button content-sized. A busy lookup can grow to show progress.

Container width determines when method choices use short labels. On a coarse pointer the interactive targets grow to at least 44px on each axis. They occupy real layout space and may wrap. The compact desktop scale also exceeds the 24px WCAG minimum. [Carbon button sizes](https://carbondesignsystem.com/components/button/style/) and [WCAG target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) inform these choices. [WCAG enhanced target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) informs the touch target.

From 768px the sidebar starts at 208px and folds to a 56px strip. As in Odyss, the brand mark becomes the expand control on hover or keyboard focus. Page and account icons retain their accessible names and show tooltips. The layout keeps its width across client navigation. A fresh load opens the sidebar. Phones use the labeled menu drawer. The account tooltip shows the full signed-in email in either sidebar layout. In the compact sidebar, Sign out has its own icon, accessible name and tooltip. On touch tablets, every compact sidebar link and button has a target at least 44px wide and tall.

## The file way shows two buttons, not a menu

**Decision.** On the lookup's File way, "Choose file" opens the computer's file picker at once, and "Try a sample" stands beside it (owner, 2026-12-24). This replaces plan 11's menu, where "Choose file" opened a list of "Upload from computer" and "Try a sample file". The sample is offered on the start page only, while the box is empty, so a stray press never replaces what a person pasted (review PR80-R4); beside a result, "Choose file" stands over "Look up".

**Why.** Nothing on the button said that it opened a menu, and a visitor with no file of their own found the sample only by opening it. With just two choices, a menu hid more than it saved. A dropdown with an arrow was drawn beside this and not chosen: it still cost an extra click and still hid the sample.

**What it cost.** The start page's row holds three buttons. They fit one row on a 390-pixel phone and wrap on narrower ones; once the box holds text there are two, so "Look up" has room to grow while it runs. `scripts/plot-file-browser.mjs` checks both.

## The intro tour opens once

**Decision.** On the first visit to the lookup, a tour of eight short stops opens by itself: a welcome, the three ways to give a plot, "Look up", then "Check a plot file", "Country overview" and "Sources and method" (owner, 2026-12-24). It follows Odyss's tour: the page is shaded, the control being described stays lit, and a small card says what it is for. Closed or finished, it does not open again. "Take a tour" in the sidebar opens it at any time. This replaces plan 5's decision to have no first-visit tour.

- **It is a named exception to "nothing happens by itself".** It creates, saves and looks up nothing. The one thing it changes is which way of giving a plot is chosen, on the start page only, so a result on screen is never put away.
- **"Next" and "Done" are the filled main button** (owner, 2026-12-24). Odyss gives them an edge only, so the card does not outshout the page; here the page behind is shaded, so the card's one action should look like it.
- **The page still works under the shade.** Pressing something else is never blocked.
- **It remembers one word in the browser** (`eudr:toured`, "skipped" or "done"). A browser that refuses storage gets no tour by itself, since it could never remember that it was closed.

**Why.** A newcomer met three ways to give a plot with nothing saying where to begin, and a tour that waits to be asked for is easily missed. Plan 10's research found that long tours before use do not raise success, so each stop is a sentence or two and the close button is on every card.

**What it cost.** One surface that opens unasked, and one more row at the sidebar's foot. On a phone the sidebar is shut, so the last three stops all point at the menu button. Every browser check now marks the tour as seen (`scripts/shoot.mjs`), since a fresh browser is a first visit. `scripts/tour-browser.mjs` walks it at desktop and phone width, and `scripts/tour.test.mjs` holds the rest.
