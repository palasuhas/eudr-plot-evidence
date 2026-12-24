---
version: 2
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: []
---

## Scope

The landing page (`src/app/page.tsx`), Persuade mode. It wears the app's own look, Paper and moss (owner, 2026-12-24, replacing the landing-only map sheet of 2026-12-15).

Visitor: sustainability or compliance staff at EU companies checking supplier plots under the EUDR. Job: understand in seconds that Deforest Lens reads named public maps for a plot, then open the lookup or the file check. Constraints: the logo unchanged; the app's scale and shared looks only, so dark mode and every palette still work; two equal main buttons; menu holds both checks; steps start right below the first screen.

## Direction contract

THESIS: The first screen is a map with its legend, drawn as the app draws a map: a rounded frame with floating cards. Opening a check should feel like going further in.

FIRST VIEWPORT: Header in the sidebar's colours (logo left, four menu links right). Below it the map fills the rest of the window. Title card top-left: headline at display-lg, intro, the two equal buttons. Legend card bottom-right: "Your plot" and the three sources with their wording.ts names and explanations, and the method link. "AI-generated picture, not a real place" in the map's bottom-left corner.

The decision and its reasons are in docs/decisions/screens.md, "The landing page wears the app's look".
