# Screens

**Purpose.** A screen is read by its layers: a menu over a card, a button inside a panel. When two
layers share a colour, the reader cannot tell what is on top or what can be pressed. This file records
how this project's screens are coloured and laid out, and why, so the next screen is built the same
way and nobody re-argues it from taste.

**Summary.**

- Paper and moss is the default palette. Settings also offers Shell and eucalyptus, Pine and stone and Fog and chalk.
- Paper and moss alone marks a chosen thing with colour: its green in the sidebar, and the main buttons' aubergine and berry on the lookup's chosen method and drawing tool.
- Hover, selection and floating layers still step: darker in light mode, lighter in dark mode.

Every entry is the same three things: **the decision, the reason, and what it cost.** The conventions
belong in [`../../CLAUDE.md`](../../CLAUDE.md) under *Conventions*.

---

## The lookup opens as a start page, with three ways in

**Decision.** The lookup page opens with a title, three ways to give a place, one line of help and one box, and no map. The ways are Coordinates, File upload and Draw on map. Coordinates is the default: one coordinate is a single location, one with a radius is a circle, and three or more are a plot's corners. The box takes typed or pasted text and a dropped file. Under it the page says what it read, and "Look up" works only once something was read. Under Coordinates and File upload the map is shown only while a result is: closing the result, or choosing one of those two ways from another, goes back to the start page. Draw on map always has the map. Once made, the map is kept and only hidden on the start page, so where a person panned and zoomed survives (owner, 2026-11-21, after review PR36). A table pasted or dropped is read as one plot's corners only when it has just a latitude and a longitude column; with any other column it may list several plots, and the page points to the file check (owner, 2026-11-21, after review PR36). The three ways are one switch on every screen, beside a result too, and the drop-down that stood in for it on a desktop is gone. The text in the boxes is Odyss's: the page's own typeface, and a grey example standing in for the box's name. The method switch and the drawing tools are one switch design, Odyss's theme switch: a grey track 32 pixels tall, the chosen choice a raised knob on it, and a hover that only darkens the words. The line "Nothing you send is stored unless you save the plot" left the lookup page (owner, 2026-11-21); the footer's "Plots are saved only when you choose" and the privacy page still say it. The country form left the lookup page, since Country overview has its own page.

**Why.** Suhas asked for it on 21 November 2026, with two screenshots of Odyss's lookup as the reference: most people arrive with coordinates or a file to paste, so the first screen should be the place to paste them, not a map to draw on. Five ways had grown from how the code was built (a spot, a circle and a file were separate forms), not from how a person thinks of a place. One box that reads what it is given removes the choice between them. The line under the box is there because the reading is a guess about someone else's text: the order of latitude and longitude most of all, which the page states and lets the person swap.

**What it cost.** A person who wants to draw sees the map one click later than before. A typed plot is no longer drawn on the map before it is sent, since there is no map until its result. A box's name inside it, set the day before, gave way to the grey example; the name is kept for screen readers. The start page is the same title, choice and form as the workspace, laid out differently by a `data-start` mark on the page, so the stylesheet carries a second layout. In Paper and moss the chosen way is filled with the buttons' aubergine, where Odyss's is white, because that palette's convention already says so. Code reads plain pairs, compass letters, degrees with minutes and seconds, labels and a headed table; anything else goes to the AI's reading or is refused ([`code.md`](code.md#the-ai-may-point-at-coordinates-in-a-persons-own-text)). Eighteen older browser checks named the five ways or expected the map at once, and were rewritten; the nineteenth, the result-text check, was rewritten in review PR36, dropping two checks the start page makes untrue: nothing above a result moves, and the country on the lookup. Its saved copy still needs the live map servers to re-record.

## The lighter lookup, and Paper and moss as the default

**Decision.** The default palette is Paper and moss: a near-white page, a pale green-grey sidebar and white cards. In it the sidebar's current page is filled with the palette's green, and the lookup's chosen method and the drawing tool in use take the main buttons' aubergine and berry. The other three palettes keep their colours and mark a chosen thing a layer up. In every palette the sidebar is 208 pixels wide, with plain-case group headings and a chevron to fold it. The lookup's layout switch is two icons in the theme switch's own track. Each lookup method is one row of boxes with their names inside, at one height, level with the method box. A plot's result leads with one box per map, holding its figure, the label naming the map and a button for its source, and says nothing twice on screen.

**Why.** Suhas chose the lighter of two mock-ups on 20 November 2026 ([the comparison](../reference/approved-mockups/README.md#lookup-comparison-20-november-2026)), then asked in the same session for the icon switch, the aligned method row, the compact result and the two colours. Green stays in the sidebar, so colour on the page says "this is on" in one voice, the buttons'. The other palettes were left as approved the same morning.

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
Text fields inside a card take the page shade, so they read as set into the card in dark mode. The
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

The lookup workspace follows the Odyss button scale. Use a 28px row for labeled drawing tools, a 32px square for icon tools and a 32px row for method choices. Finish boundary and Look up use the 36px primary action. Labels use 13px type and tool glyphs use 14px. Keep the idle lookup button content-sized. A busy lookup can grow to show progress.

Container width determines when tools switch to icons and when method choices use short labels. On a coarse pointer the interactive targets grow to at least 44px on each axis. They occupy real layout space and may wrap. The compact desktop scale also exceeds the 24px WCAG minimum. [Carbon button sizes](https://carbondesignsystem.com/components/button/style/) and [WCAG target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) inform these choices. [WCAG enhanced target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) informs the touch target.

From 768px the sidebar starts at 224px and folds to a 56px strip. As in Odyss, the brand mark becomes the expand control on hover or keyboard focus. Page and account icons retain their accessible names and show tooltips. The layout keeps its width across client navigation. A fresh load opens the sidebar. Phones use the labeled menu drawer. The account tooltip shows the full signed-in email in either sidebar layout. In the compact sidebar, Sign out has its own icon, accessible name and tooltip. On touch tablets, every compact sidebar link and button has a target at least 44px wide and tall.
