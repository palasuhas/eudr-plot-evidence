# Product

<!-- impeccable:product-schema 1 -->

**Purpose.** The design tool (Impeccable) reads this file before any design work, so it knows who
Deforest Lens serves and what it may never claim. It holds product facts only; how the app looks is
recorded in [`docs/decisions/screens.md`](docs/decisions/screens.md).

**Summary.** Deforest Lens shows what public forest maps and satellite pictures say about a farm
plot since the end of 2020, and checks a plot file against the EU's format rules. Its first visitor
is a compliance person at an EU company. Every number names its public source, and nothing reads as
a legal verdict.

## Platform

web

## Users

- **First visitor (owner, 2026-12-15):** sustainability or compliance staff at EU companies that
  place cocoa, coffee, soy, palm oil, cattle, rubber or wood on the EU market. Under the EU
  Deforestation Regulation (EUDR) they collect plot files from suppliers and must show where each
  crop was grown and that the land was not forest cleared after 2020. They are not mapping
  specialists.
- Also served: small exporters and farmer groups preparing those plot files.
- Also seen by: course reviewers and hiring managers, since the app is a Turing College capstone.
  The landing page is not tuned for them.

## Product Purpose

A person names a place (pasted coordinates, a plot file, a drawing on the map, a point or a
country). Code reads what public maps say about it since the end of 2020 and checks the plot file
against every rule on the EU's own GeoJSON page. Success: every figure on screen traces to a named
public source, and the person can print or save the evidence.

## Positioning

Evidence, not a verdict. Each finding names the one map it comes from, and the app states no legal
conclusion. The file check lists each fault with the EU page that states it.

## Operating Context

- Three outside sources, read on the server: JRC Global Forest Cover 2020, Hansen Global Forest
  Change (tree-cover loss by year) and Copernicus Sentinel-2 satellite pictures (late 2020 and the
  last 90 days, loaded only when asked).
- A one-page printable evidence sheet per plot, carrying every source and the lookup's date.
- A country overview quoting the EU's own country list as background, with its source.
- Optional sign-in to save plots and their dated results. Nothing about a plot is stored unless a
  signed-in person saves it.

## Capabilities and Constraints

- No result states "compliant", "deforestation-free" or "low risk", and carries no grade, score or
  seal. A label may say what one named map shows, such as "Tree-cover loss detected".
- Code computes every number. AI text holds no digits or number words and is labelled
  "AI-generated".
- A value a source does not have is shown as "Not available".
- Next.js on Vercel, Postgres on Neon, sign-in with Better Auth.

## Brand Commitments

- Name: Deforest Lens. The logo (the "D" mark and wordmark, `public/brand/`) stays unchanged
  (owner, 2026-12-15).
- Voice: plain, everyday words; a sentence names its source.

## Evidence on Hand

- `public/brand/forest-edge.jpg`: a photorealistic aerial view of a farm at a forest's edge with a
  plot outlined in white, generated with Google's Gemini 3.1 Flash Image (asset record in
  `public/brand/README.md`). It shows no real place and is not satellite imagery, and must be
  labelled as AI-generated wherever shown.
- `docs/evaluation.md`: ten known plots checked against the map makers' own layers.
- `samples/`: sample plot files and a spreadsheet to try the app.
- No customers, testimonials, press or usage figures exist. None may be invented.

## Product Principles

1. Every number traces to a named public source.
2. Show what a map says, never what the law concludes.
3. Nothing happens on the person's behalf: nothing saves, calculates or sends itself.
4. Plain language for people who are not mapping specialists.
