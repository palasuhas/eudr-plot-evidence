# Screens

**Purpose.** A screen is read by its layers: a menu over a card, a button inside a panel. When two
layers share a colour, the reader cannot tell what is on top or what can be pressed. This file records
how this project's screens are coloured and laid out, and why, so the next screen is built the same
way and nobody re-argues it from taste.

**Summary.**

- Every layer that sits on another steps one way only: darker in light mode, lighter in dark mode.
- The step repeats however deep the layers go.
- This is the owner's rule of 2026-11-10. In light mode it differs from the measured reference.

Every entry is the same three things: **the decision, the reason, and what it cost.** The rules
belong in [`../../CLAUDE.md`](../../CLAUDE.md) under *Conventions*.

---

## Neutral page and sidebar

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

## A layer steps darker in light mode and lighter in dark mode

**Decision.** Whenever one part of a screen sits on top of another, the part on top is a visibly
different shade from what is under it. In light mode it is darker. In dark mode it is lighter. The
same step repeats at every level: a page, a card on the page, a button in the card, a menu opening
from the button, a highlighted row in the menu.

**Why.** The owner set this on 2026-11-10, after the atlas page's idea menu opened in the same colour
as the card beneath it and could not be told apart from it. One direction per mode means a reader
learns it once: the darker thing in light mode, or the lighter thing in dark mode, is always the one
in front. A rule with exceptions per component would have to be relearned on every screen.

**How it is built.** A few solid shades cover the layers that must be opaque: the page, a panel, a
pinned header, a floating menu. Everything smaller is a see-through wash of the text colour or of an
accent: controls, hover rows, lines, labels. The text colour is dark in light mode and light in dark
mode, so a wash of it steps the right way on whatever it sits on, at any depth, with no new shade to
pick. On the atlas page, version 12, the solid steps measure 1.10 to 1.13 apart in light mode and
1.17 to 1.26 in dark mode, and a wash adds about 1.12 in light and 1.2 in dark.

**Where it differs from the reference.** In dark mode the rule matches
[`../reference/theme-dark.md`](../reference/theme-dark.md), section 3. In light mode it does not.
[`../reference/theme-light.md`](../reference/theme-light.md), section 3, measured two apps whose
cards and inputs step towards white and whose menus take no step at all, relying on a rim and a
shadow. The owner's rule beats it, by
[`process.md`](process.md#a-convention-is-the-users-to-approve-and-their-latest-change-beats-it).
The references stay as they are: they record other applications. Their step sizes, their hairlines
and their floor for text contrast are still the numbers to build to.

**Cost.** Light mode has little room: each step darker takes contrast away from the text on it, so
the grey, green and amber text had to be darkened to stay readable three layers down, and a fourth or
fifth solid layer would need that checked again. A see-through wash cannot be used on anything that
content scrolls under, which is why the pinned layers keep solid shades that must be chosen by hand.

## Guided workspace controls and sidebar

The lookup workspace follows the Odyss button scale. Use a 28px row for labeled drawing tools, a 32px square for icon tools and a 32px row for method choices. Finish boundary and Look up use the 36px primary action. Labels use 13px type and tool glyphs use 14px. Keep the idle lookup button content-sized. A busy lookup can grow to show progress.

Container width determines when tools switch to icons and when method choices use short labels. On a coarse pointer the interactive targets grow to at least 44px on each axis. They occupy real layout space and may wrap. The compact desktop scale also exceeds the 24px WCAG minimum. [Carbon button sizes](https://carbondesignsystem.com/components/button/style/) and [WCAG target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) inform these choices. [WCAG enhanced target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) informs the touch target.

From 768px the sidebar starts at 224px and folds to a 56px strip. As in Odyss, the brand mark becomes the expand control on hover or keyboard focus. Page and account icons retain their accessible names and show tooltips. The layout keeps its width across client navigation. A fresh load opens the sidebar. Phones use the labeled menu drawer. The account tooltip shows the full signed-in email in either sidebar layout. In the compact sidebar, Sign out has its own icon, accessible name and tooltip. On touch tablets, every compact sidebar link and button has a target at least 44px wide and tall.
