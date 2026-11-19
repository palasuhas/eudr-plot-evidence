# Evaluation

**Purpose.** Deforest Lens asks people to trust what it says about a farm plot, so this page shows how far that
trust is earned: ten made-up plots with known answers, looked up on the live site and compared with
what the map makers' own viewers show for the same ground, plus the EU's own example files, the AI
helpers asked the same thing three times, and the checks that one person's data stays theirs and
can be deleted. It is the evaluation section of the presentation (plan 4, task 25), so every number here
names its source and the commit it ran on.

**Summary.**

- **All ten known plots agree** with both providers' viewers on the headline: forest or not in 2020,
  tree cover loss since 2021 or not, and the year of most loss. The small differences are a few
  percent of a plot put in a neighbouring year, where the viewer's pictures are coarser than the data.
- **The EU's four example files** read as the EU's own rules predict: one known fault in the
  single-point example (the EU's own slip), none in the other three.
- **The AI helpers are steady:** the column finder gave the same answer three times out of three;
  the two writing helpers said the same thing in different words each time, with no number and the
  "AI-generated" label every time.
- **Row security and "delete my data" hold:** another person can read, change or delete nothing of
  yours; deleting an account leaves none of its rows and its login stops working, on the live site
  and on a development database.

All runs were on 2026-11-19 by plan 4's task 24 session; the known plots were run again the same
day with a stricter script after PR #11's review, with the same numbers. Not verified: the viewers
were read by a script from the layers they draw; the owner checked three plots by eye in Hansen's
GLAD viewer, and their JRC side was drawn from JRC's map service, not opened in JRC's viewer.

## What ran, and on which build

The live site is https://eudr-plot-evidence.vercel.app. Its app code has not changed since the merge
of plan 4 at `4201094`; every later commit on `main` changed only docs and task 24's two live scripts and their fixture
(`git diff 4201094 HEAD` over `src`, `db` and the build files is empty). The two
deployments these runs hit are named by the commit Vercel built them from, read from Vercel's API.

| Run | Time (UTC) | Live deployment's commit | Script |
| --- | --- | --- | --- |
| Known plots | 13:13 | `c5fa5d6` | `scripts/known-plots-live.mjs` |
| Known plots again, stricter script | 14:19 | app code of `4201094` (deployment's commit not read) | `scripts/known-plots-live.mjs` at PR #11's review |
| EU example files | 13:16 | `c5fa5d6` | a request per file to `/api/file-check` |
| AI three times, and delete my data | 13:21 | `ab55319` | `scripts/ai-repeat-live.mjs` |
| Row security, delete my data | after 13:21 | dev branch `local`, not the live site | `scripts/rls.mjs`, `scripts/row-rules-check.mjs`, `scripts/delete-account-check.mjs` |

## The ten known plots

Each plot is a small made-up rectangle chosen so its answer is known before Deforest Lens is asked: two in
standing rainforest, three cleared in one known year since 2021, two farm fields that were never
forest, open sea, a plot north of 80° N where neither map reaches, and one on the corner where four
of Hansen's 10° files meet. Deforest Lens agreed with both viewers on all ten.

The plots are in [`scripts/fixtures/known-plots.json`](../scripts/fixtures/known-plots.json). The
three cleared plots were found by scanning Hansen's loss-year pictures near Humaitá, Amazonas, for
blocks of one colour, so they were picked by the viewer, not by Deforest Lens.

| Plot | Kind | Hectares (Deforest Lens) | Forest in 2020, Deforest Lens | Forest in 2020, JRC viewer | Loss since 2021, Deforest Lens | Loss since 2021, Hansen viewer (share of plot) | Headline |
| --- | --- | --- | --- | --- | --- | --- | --- |
| KP01 | standing forest, Amazonas | 19.77 | 100% | 100% | none | none | agree |
| KP02 | standing forest, DR Congo | 19.83 | 100% | 100% | none | none | agree |
| KP03 | cleared in 2021 | 3.98 | 100% | 100% | 2021: 3.98 ha | 2021: 94%, 2022: 6% | agree |
| KP04 | cleared in 2023 | 3.98 | 93% | 93% | 2023: 3.98 ha | 2023: 94% | agree |
| KP05 | cleared in 2025 | 3.98 | 100% | 100% | 2024: 0.31 ha, 2025: 3.67 ha | 2025: 97%, 2024: 3% | agree |
| KP06 | farmland, Iowa | 14.73 | 0% | 0% | none | none | agree |
| KP07 | farmland, Beauce | 13.20 | 0% | 0% | none | none | agree |
| KP08 | sea, North Atlantic | 17.17 | 0% | 0% | Not available | water or no data, 100% | agree |
| KP09 | north of 80° N, Greenland | 2.59 | Not available | nothing drawn | Not available | water or no data, 100% | agree |
| KP10 | four Hansen files' corner, 10° S 60° W | 19.53 | 30% | 30% | none | none (old loss: 2004 49%, 2005 5%, 2006 8%) | agree |

Deforest Lens's "not covered" share was 0% on every plot where it gave an answer.

### Where Deforest Lens and the viewers differ

None of these changes a headline. Each is listed with a verdict, so the presentation can say plainly what
they are.

| Id | What differs | Verdict |
| --- | --- | --- |
| EV-1 | KP03: Deforest Lens puts all 3.98 ha in 2021; the viewer shows 6% of the plot as 2022. | Expected from the viewer's coarser pictures. Not settled without the full-resolution data. |
| EV-2 | KP05: Deforest Lens puts 8% of the plot (0.31 ha) in 2024; the viewer shows 3%. | Same cause as EV-1, at the plot's edge. Not settled. |
| EV-3 | KP04: Deforest Lens counts loss over the whole plot, though JRC called only 93% of it forest. | Not a fault. The two maps are made separately; Deforest Lens shows each map's own answer and never merges them. |
| EV-4 | KP08 and KP09: the viewers draw "water or no data" or nothing, where Deforest Lens says "Not available" or 0% forest. | Agree in meaning. JRC stores sea as non-forest, so Deforest Lens says 0% (owner, 2026-11-13); north of 80° N neither map has data. |

- **How the viewers were read.** JRC: its GFC2020 version 4 map service (WMS layer `gfc2020_v4` at
  `ies-ows.jrc.ec.europa.eu/iforce/gfc2020/wms.py`, the service JRC's GFC page publishes), drawn
  100 × 100 pixels over each box; forest is drawn `rgb(77,146,33)`, everything else is left clear.
  Hansen: the loss-year map tiles of version 1.13 (`storage.googleapis.com/earthenginepartners-hansen/
  tiles/gfc_v1.13/loss_year/`, zoom 12), whose colour runs from yellow for 2001 to red for 2025. The GLAD viewer the owner used has its own
  colour key, with 2025 in light blue, so its colours do not match these tiles'.
- **What the reading cannot tell.** JRC's layer draws "not forest" and "not covered" the same way, so
  KP09's "not covered" comes from JRC's stated extent, not the picture. Hansen's zoom-12 pictures are
  about 38 m a pixel at the equator against the data's 30 m, so shares are close, not equal.
- **The headline rule** in the script: forest share within 10 points; loss since 2021 present or not
  the same; the year with most loss the same. Since PR #11's review, Deforest Lens's "Not available" for loss
  counts as agreeing only where the viewer shows no land in the plot (the sea, KP08). KP10's outline was answered from four Hansen files with
  nothing left uncovered.
- **Times:** Deforest Lens read the maps for KP01 at 13:13:21 UTC and for KP10 a few seconds later; each answer
  carries its own `at` time in the run's output.

### For the owner to open by hand

The viewers were read by a script, which the owner accepted on 2026-11-19 with a hand check of three
plots before the presentation. Open each in the GLAD Global Forest Change viewer
(https://glad.earthengine.app/view/global-forest-change) and the JRC GFC2020 viewer (linked from
https://forobs.jrc.ec.europa.eu/GFC), zoomed in close:

| Plot | Centre (latitude, longitude) | Box (west, south, east, north) | What to look for |
| --- | --- | --- | --- |
| KP03 | -7.57488, -63.04779 | -63.04869, -7.57578, -63.04689, -7.57398 | Green (forest) in JRC; a single-colour loss patch in Hansen in the 2021 colour |
| KP05 | -7.59802, -62.99698 | -62.99788, -7.59892, -62.99608, -7.59712 | Green in JRC; loss in Hansen's newest colour, 2025, with a sliver of 2024 at an edge |
| KP10 | -10.0, -60.0 | -60.002, -10.002, -59.998, -9.998 | About a third green in JRC; old loss (yellow-orange, 2004 to 2006) in Hansen, nothing in red |

**Checked by the owner, 2026-11-19.** The owner opened each plot in the GLAD viewer at about 200 m
scale (500 m for KP10), with the viewer's address bar confirming the place; the viewer reads typed
coordinates longitude first. The EU Observatory's map viewer offers no way to go to coordinates, so
for the JRC side a session drew each plot's box from the JRC's own map service
(`https://ies-ows.jrc.ec.europa.eu/iforce/gfc2020/wms.py`, layer `gfc2020_v4`) in the browser pane
the owner was watching: the same data the viewer shows, read the way the script read it.

| Plot | Hansen, by the owner's eye | JRC, from its map service | Verdict |
| --- | --- | --- | --- |
| KP03 | One red-orange patch over the plot; no 2025 blue, no old yellow | All green, plot and surroundings | Consistent. 2021 cannot be told from 2022 to 2024 by colour |
| KP05 | Mostly light blue (2025), red (2024) at the upper-right edge | All green | Consistent |
| KP10 | Yellow-orange (old loss) in the upper part, no loss below; no red or blue | The southern third green, the rest not forest | Consistent |

## The EU's example files

The file check should find no fault in the EU's own examples, except the one slip the EU's page
makes itself. On the live site it found exactly that. The files are in
[`scripts/fixtures/eu/`](../scripts/fixtures/eu/README.md), copied from the EU's page on 16 November
2026.

| File | Plots | Faults found | Expected |
| --- | --- | --- | --- |
| `single-point.geojson` | 1 | 1: the Point's position is not a pair of numbers (`position-not-numbers`) | 1, the EU's own slip |
| `point-and-outline.geojson` | 2 | 0 | 0 |
| `one-producer.geojson` | 2 | 0 | 0 |
| `many-producers.geojson` | 4 | 0 | 0 |

## The AI helpers, three times each

Each AI job was asked the same question three times on the live site, signed in as a throwaway
account. The column finder chose the same columns every time; the two writing helpers kept the same
meaning and changed only their wording. Every answer carried the "AI-generated" label and held no
digit. The three questions were the ones the offline checks use.

- **Explain the errors** (an outline left open, and an area written as text). All three said to
  repeat the starting corner at the end and to write the area as a plain number of hectares. Run 1:
  "The outline's ending corner does not match its starting corner. Repeat the starting corner at the
  end. Area is in quotes as text, so the EU system reads it as no area. Write Area as a plain hectare
  value without quotes." Runs 2 and 3 differ only in wording.
- **Find the location columns** (a German spreadsheet: Längengrad, Breitengrad, Fläche (ha),
  Betrieb). All three: latitude Breitengrad, longitude Längengrad, area Fläche (ha), name Betrieb.
- **Sum up the plot** (JRC forest, Hansen loss since). All three said JRC labels some or all of the
  plot forest at the end of its reference year, Hansen records tree cover loss in later years, and
  the maps were not found to disagree. Run 1 shortened the maps' names; runs 2 and 3 gave them in full.

Status 200 on all nine; nine OpenRouter calls, within the account's daily limit of twenty. The full
answers are in the session's run output, not kept in the repo.

## Row security and "delete my data"

These checks show that one person's saved plots, results and AI-call counts are theirs alone, and
that deleting an account removes all of it. They ran on the live site where they could go through
its pages, and on the development branch `local` where they need to read the database itself;
production's database was never connected to.

| Check | Where | Result |
| --- | --- | --- |
| Every table has row-level security, forced (`scripts/rls.mjs`) | dev `local` | 10 of 10 tables protected |
| Another person cannot read, change, delete or claim your rows (`scripts/row-rules-check.mjs`) | dev `local`, as `app_user` over the pooler | 22 of 22 pass |
| Deleting an account removes every row, keeps another person's (`scripts/delete-account-check.mjs`) | a local production build on dev `local` | 10 of 10 pass |
| "Delete my data" on the live site (`scripts/ai-repeat-live.mjs`) | live, `ab55319` | Deleted (200); the old cookie opens no session; the password signs nobody in (401) |

- The row-rules check's refusals come with the database's own codes (`42501` permission denied,
  `23503` a result for someone else's plot, `P0001` a count that goes down), each beside the same
  operation succeeding for the owner.
- The delete check found A's rows in all six tables before (1 user, 1 session, 1 login, 2 plots,
  2 results, 1 AI count) and none after; B's six stayed. Missing or wrong passwords deleted nothing,
  and rapid wrong ones met a 429.

## Not verified

- Seven of the ten plots were read by script only. The owner checked KP03, KP05 and KP10 by eye in
  the GLAD viewer; their JRC side was drawn from JRC's map service, the same source the script reads,
  since JRC's viewer cannot go to coordinates.
- EV-1 and EV-2 were not settled against Hansen's full-resolution data.
- The row-security checks ran on dev `local`, not on production, by the project's rule; production
  was last read for row security on 2026-11-19 (task 21, `scripts/rls.mjs`, all ten tables `ok`).
- The AI's wording was not judged by the owner.
