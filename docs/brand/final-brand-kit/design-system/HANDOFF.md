# Implementing the Deforest Lens design system

Open [the visual guide](index.html) to compare the two themes, inspect tokens, and try the controls offline. The Odyss kit supplied the structure for this reference: independent logo masters, palette roles, a type scale, button tiers, icon assets, and imagery guidance. Deforest Lens uses its own parcel mark, Public Sans, and map evidence conventions.

## What to reuse

| Need | In the kit | In the app |
| --- | --- | --- |
| Brand identity | [Logo guide](../index.html), light and dark SVG masters | Choose the asset for the background immediately behind it. Use the mark alone for the collapsed rail and the horizontal lockup where space permits. |
| Theme, typography, spacing, elevation, motion | [Portable CSS](tokens.css), [JSON values](tokens.json) | Reuse the existing variables in `src/app/globals.css`. The JSON dark and phone objects are overrides of the base object. |
| Button, field, tile, disclosure and table recipes | [Interactive controls](index.html#actions) | Import the appropriate named recipe from `src/components/ui.ts`. |
| Glyphs | [Icon directory](icons/), [usage sheet](index.html#icons) | Import the React glyph from `src/components/icons.tsx`. Use GlyphButton for an icon alone. |
| Result language and colour | [Evidence panel](index.html#evidence) | Let `src/lib/labels.ts` choose readings and `ResultLabel.tsx` render them. |
| Workspace and reports | [Parcel treatment](index.html#parcel) | Use `Workspace.tsx`, `PlotMap.tsx`, and `EvidenceSheet.tsx` for the corresponding interaction and print behaviour. |

The logo variants are owner-approved. The specimens document existing interface choices. Their illustrative parcel, sample values, and control examples are references for composition. Future changes to shared styles should update the app source and the portable reference together.

## Foundation decisions

- Use the lower-left Pine & rose glow on a light ground and Night moss on a dark ground. At favicon size on charcoal, the ivory monochrome mark gives a clearer silhouette. Pistachio shell, rose and kernel colours support identity materials. Light actions use the horizontal aubergine-to-berry gradient. In dark mode the primary uses a broad radial glow from muted green (#376951) at the lower left into deep blue (#294B6A). The secondary keeps its surface and draws a thin edge in the logo’s rose to pine, left to right: #85696D to #294A42 in light mode, and pale rose #E0C3C5 to blue-grey #A7C0CF in dark. The rose starts at the logo’s second stop, since the first is under 3 to 1 on the grey layers (owner, 2026-11-21).
- Set interface text in Public Sans. Use 400 for reading, 500 for labels, 600 for headings and primary actions. Use the supplied A2 outline for the wordmark in both modes. Its Bricolage Grotesque setting is weight 625, width 98, optical size 48 and tracking −0.016 em. Set numbers in tabular figures in tables. Keep reading paragraphs within 70 characters per line. The specimen bundles the Latin variable font and its license.
- Use a 4 px spacing step for layout. A tile has 16 px padding and 8 px between children. Allow 16 px between tiles, 12 px between form groups, 6 px between a label and its field. Controls, panels and tooltips have 8, 12 and 6 px radii respectively.
- Build depth with canvas, surface, raised and overlay, in that order. A tile sits one level above its container. Keep sibling tiles at one level. Use the card shadow on light surfaces, the float style for overlays, and the dark theme’s rim to describe their edges.

## Controls and feedback

| Intent | Recipe | Behaviour |
| --- | --- | --- |
| Submit the current task | FILLED | One primary per page. White text, theme-specific gradient, 5% brighter on hover, scale to 98% on press. |
| Save or print | OUTLINE | Gradient edge enclosing the local surface. Hover adds the ink wash. |
| Findable utility | GREY / GREY_SM | Neutral outline; compact version for rows or toolbars. |
| Clear or back | BARE | Text with an underline on hover. Navigation links use LINK with persistent underline. |
| Act using a glyph alone | GLYPH / GlyphButton | 32 px square on desktop and 36 px on phones. Supply a verb phrase, tooltip and accessible name. |
| Choose one of a few modes | SEGMENTED / SEGMENTED_OPTION | Native radios support arrow keys. Use neutral overlay and medium text for the chosen value. |
| Enter a value | FIELD / LABEL | Persistent label, normal-weight text, accent border on focus. Tie help and errors to the field. |
| Display a fact | CHIP | Short factual value, independent of selection. Loss and coverage use ResultLabel. |

A disabled action uses neutral raised fill and faint text. For an invalid input, retain its contents, identify the field and give a correction. While a lookup runs, show the waiting state and suppress duplicate submission. Announce completion or failure where the action began. A successful save may use confirmation colour. Evidence colours belong to observations.

## Layout, motion and access

From 768 px, place the result in a 400 px pane beside the map when using the workspace pane recipe. Below 768 px, use the existing bottom sheet and the larger mobile type and control sizes. Let action rows wrap. In dialogs keep the primary action and cancel reachable at narrow widths. Use a named, focusable scroll region for long tables and preserve visible column headings, units and right-aligned figures.

Use a TILE for a group, FOLD for supplementary detail, FACTS for aligned name/value rows, STEPS for ordered instructions, and SUMMARY_TILE for a count with its label. Present the finding and coverage before optional methodology. For destructive actions use the existing Confirm dialog, name the affected object, and restore focus on dismissal.

Use a 2 px accent focus outline with 2 px offset. Keep native radio, button and disclosure semantics. Give each map tool a text equivalent and expose the result as readable text beside the map. State changes use 120 ms, entrances 240 ms, exits 160 ms and screen transitions 480 ms. Use the duration and easing tokens; honour reduced motion with immediate state changes.

## Map, imagery and evidence language

An accent stroke identifies the user's parcel. The app uses a 3 px outline and a 12% accent fill for the selected plot, and a 15% fill while drawing. Preserve attribution, source date and coverage with real imagery. Use a labelled schematic in onboarding or training. For a report prefer the actual plot view at a useful extent and show the units, reporting period and source next to the measurement.

Keep “Not available”, a measured zero and partial coverage distinct. A JRC forest classification for 2020 stays neutral. Any reported Hansen loss since 2021 receives a red label with the hectares. Green requires complete plot coverage with no reported loss. A country label summarises the country's available yearly figures. Scope each sentence to what the source observed. A map reading alone cannot establish a parcel's legal status.

For print, use the ink-on-paper master, keep results legible in grayscale through words and values, and preserve methodology and sources. Review a narrow viewport, both themes, a keyboard-only path, reduced motion and the printed report when a consuming screen changes.
