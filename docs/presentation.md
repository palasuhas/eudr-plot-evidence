# The presentation

*Written 2026-11-19 and approved by the owner the same day, with the SMART goal kept. Plan 4, task 25, step 2. The slides are [`../presentation/deforest-lens.pptx`](../presentation/deforest-lens.pptx), built by [`../presentation/build-deck.cjs`](../presentation/build-deck.cjs).*

**Purpose.** The capstone ends with a ten-minute presentation and five minutes of questions. This
outline is what the slides will be made from, so every number on a slide is here first, with where
it comes from. The course asks for six points (problem, solution, data, evaluation, challenges and
what's next), framed with SCR (Situation, Complication, Resolution) or a SMART goal. This outline
uses both: SCR for the order, SMART for the goal.

**Summary.**

- **Situation:** under the EUDR, anyone selling cocoa, coffee, soy and four other goods in the
  EU must show where they were grown and that the land wasn't forest cleared after 2020.
- **Complication:** small exporters and farmer groups have the plot files but no mapping specialist,
  and the public maps are spread over several sites in formats only specialists read.
- **Resolution:** Deforest Lens, a live web app. It shows what two public forest maps and satellite pictures
  say about a plot, checks the plot file against the EU's rules, and never states a legal verdict.
- **The evidence** that it can be trusted: ten plots with known answers, the EU's own example files,
  and the checks that one person's data stays theirs.
- **The project brief's case:** Case 2, AI automation. The AI rewords what code found and never
  finds, judges or counts anything itself.

**Waiting on the owner before this is final:**

1. Re-read the brief's own page on intra.turingcollege.com for changes (task 25, step 1).
2. Approve or change the SMART goal below. It is a proposal.
3. The date of the presentation, if it is before 24 November.
4. Whether to say when the EUDR applies. No doc in this repo records the date, and it was moved
   more than once, so a slide that gives it needs the EU's own page checked first.

## Timing

Ten minutes, about one minute a slide, with the live demo the longest part.

| # | Slide | Minutes | SCR |
| --- | --- | --- | --- |
| 1 | The problem | 1 | Situation |
| 2 | Why it's hard for a small exporter | 1 | Complication |
| 3 | The goal | 0.5 | Resolution |
| 4 | What Deforest Lens does | 1 | Resolution |
| 5 | Live demo | 3 | Resolution |
| 6 | The data | 1 | Resolution |
| 7 | How far it can be trusted | 1.5 | Resolution |
| 8 | What was hard | 1 | — |
| 9 | What's next | 0.5 | — |

## 1. The problem (Situation)

- The EU deforestation regulation (EUDR) covers cocoa, coffee, soy, palm oil, cattle, rubber and
  wood. Source: README.
- A seller must give each farm plot's location and show it wasn't forest cleared after the end of
  2020. Source: README.
- The location goes to the EU as a GeoJSON file in a format the EU's own page sets out. Source:
  the EU's GeoJSON page, cited on Deforest Lens's `/method` page.

## 2. Why it's hard for a small exporter (Complication)

- The answer lives in public maps: JRC's 2020 forest map and the Hansen tree cover loss map. Each
  has its own site, and they're built for specialists.
- The EU's page sets format rules for the plot file, such as a shape that closes on its starting
  corner and an area written as a number. Even the EU's own single-point example breaks one of
  them (slide 7). Source: `docs/evaluation.md`.
- Small exporters and farmer groups rarely have a mapping specialist. Source: README.

## 3. The goal (SMART, a proposal for the owner)

> By 24 November 2026, a person with no mapping skills can draw or upload a farm plot on a live
> website and, in one visit, see what two named public forest maps say about it since 2020, with
> every figure traceable to its source, and get a list of every EU format error in their plot file.

- **Specific:** one plot, two named maps, one file check.
- **Measurable:** the ten known plots agree with both maps' own layers, and the EU's four example
  files read as the EU's rules predict (slide 7).
- **Achievable:** built on free public data and free plans.
- **Relevant:** the EUDR's two asks, the plot's location and the land's history.
- **Time-bound:** live before the course ends on 24 November.

## 4. What Deforest Lens does (Resolution)

- Look up a plot: draw it, give a point and a radius, or upload the file. You get JRC's share of
  forest in 2020 and Hansen's hectares lost each year since 2021, each line naming its map.
- A coloured label says what one named map shows, for example "Tree-cover loss detected". It never
  says "compliant" or "low risk".
- Check a plot file against every rule on the EU's own page. Faults that have one right fix can be
  corrected in a downloaded copy.
- Save plots with an account, and print a one-page evidence sheet with every source and the date.
- Three AI helpers for signed-in people: explain a file's errors, find a spreadsheet's location
  columns, and sum up a plot. A person picks which AI model answers from a short menu. Every AI
  text is labelled AI-generated.

## 5. Live demo

Proposed path, about three minutes. The owner rehearses it once on the live site.

1. Draw a plot over the cleared Amazon example (KP03 in `docs/evaluation.md`) and show the red label
   and the year of loss.
2. Upload a plot file with an error and show the fix and the downloaded copy.
3. Ask the AI to explain the error and point at the "AI-generated" label.
4. Print the evidence sheet.

Fallback if the network fails: screenshots of the same four steps.

## 6. The data

- **JRC Global Forest Cover 2020** (the EU's own reference map): forest or not at the end of 2020.
- **Hansen Global Forest Change**, version 1.13: tree cover loss by year, to 2025.
- **Sentinel-2 satellite pictures** (Copernicus): late 2020 and the last 90 days, loaded only when
  asked for.
- **The EU's own country list**, quoted as background, never as a label on the plot.
- Every map is read on the server, and nothing about a plot is kept unless a signed-in person saves
  it.

Source: README and `/method`.

## 7. How far it can be trusted (evaluation)

All from `docs/evaluation.md`, run on the live site on 2026-11-19.

- **10 of 10** known plots agree with both map makers' own layers on the headline: forest in 2020,
  loss since 2021, and the year of most loss. The owner checked three of them by eye.
- **The EU's 4 example files:** Deforest Lens found the 1 slip in the EU's own example and nothing in the
  other 3.
- **The AI asked the same thing 3 times:** the column finder gave the same answer every time, and
  the writing helpers kept the same meaning with no number in any answer.
- **Row security:** 10 of 10 tables protected, and 22 of 22 checks that another person can't read,
  change or delete your data. Deleting an account removed every row it had.
- **What it can't tell:** small differences at a plot's edge (EV-1, EV-2), where the viewers'
  pictures are coarser than the data.

## 8. What was hard (challenges)

- **Keeping the AI away from numbers.** Answers that hold a digit or a number word are refused. The
  model kept writing "two corners" and was refused about one answer in five until the
  instructions named plain substitutes. Source: `src/lib/ai.ts`, plan 4, Q22.
- **Choosing a model with an organisation's key.** The organisation's key blocks the first choice,
  Claude Haiku, so models were tried live. On 2026-11-19, 3 of 17 cheap models kept every rule.
  Source: `docs/plans/8-model-menu/trial.md`.
- **Neon in place of Supabase.** The course stack names Supabase; the owner chose Neon, so sign-in
  (Better Auth) and row-level security were built by hand. Source: README.
- **Saying what a map shows without saying what the law decides.** Every label names its map, and
  the words "compliant", "deforestation-free" and "low risk" are refused everywhere. Source:
  `CLAUDE.md`.
- **Directing a coding agent safely.** Plans, task branches, reviewed pull requests, and a plan of
  its own for stronger limits on the agent (plan 7). Source: `docs/plans/`.

## 9. What's next

- Next steps, Settings and Country overview pages (plan 6, tasks 12 to 14).
- Stronger limits on the coding agent (plan 7).
- Real users: so far nobody but the builder has used the live pages.

## Not verified

- The EUDR's application date is not in the outline: no doc here records it.
- The brief's own page has not been re-read since the handbook was made (step 1).
- The model menu (plan 8, PR #13) moved from "What's next" to section 4 on 2026-11-19 (owner);
  it has not been seen on the live site.
- Slide timings are estimates, not yet rehearsed.
