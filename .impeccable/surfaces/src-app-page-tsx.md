---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: []
---

## Scope

The landing page (`src/app/page.tsx`), Persuade mode. Landing-only look; the app behind it keeps Paper and moss.

Visitor: sustainability or compliance staff at EU companies checking supplier plots under the EUDR. Job: understand in seconds that Deforest Lens reads named public maps for a plot, then open the lookup or the file check. Proof: three named sources, the plot outline, the end-of-2020 cut-off. Constraints: the logo unchanged; palette colours only (palettes.css / globals.css), so dark mode and every palette still work; two equal solid buttons; menu holds both checks; steps start right below the first screen (owner, 2026-12-15).

## Direction contract

THESIS: The first screen is one sheet of a printed survey map. The plot sits on the map face, the headline is the sheet's title box, and the three sources are its legend. It refuses the split hero (copy left, picture right, steps strip below) the page had.

OWN-WORLD: Canvas as map paper, ink neatline (a thick rule with a thin outer rule), grid references A–F and 1–4 in the margin, the field illustration as the map face under a faint grid, square-cornered panels cut from the paper with ink rules, legend swatches drawn as a map draws them. Familjen Grotesk for every word on the page. Colour comes only from the legend: accent for the plot, the JRC green, an ink hatch for loss (the result red is kept for labels a written rule sets), a dashed ink frame for pictures.

STORY: The visitor reads the title, sees a plot outlined on a map, reads the legend and learns each source answers one question, then chooses Look up a plot or Check a plot file.

FIRST VIEWPORT: Header in the sheet's top margin (logo left, four menu links right). Below it the sheet fills the rest of the window. Title box at top-left of the map face: headline at display-lg, intro, the two equal ink buttons. Legend box at bottom-right: "Your plot" and the three sources with their wording.ts names and explanations, and the method link. "Illustration, not to scale" in the map face's bottom-left corner.

FORM: Map sheet, position 1 on the ordered list (IMPECCABLE'S PICK, chosen by the owner). seed:ad8ff67f10760d89

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, the decision in docs/decisions/screens.md (this project keeps no DESIGN.md), and every shipping raster carrying its provenance

## Signature interaction

The title box and the legend rise once over the map face with the app's one entrance (`animate-rise`). A drawing-in sheet border was built and dropped: `scripts/motion.test.mjs` allows only the `rise` and `turn` keyframes.

## Open decisions

New words awaiting the owner's approval before merge: "Legend", "Your plot", "Pasted, uploaded or drawn", "Illustration, not to scale".
