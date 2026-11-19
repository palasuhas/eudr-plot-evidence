# Plan 3: the plot lookup, tasks

*Written 2026-11-13. Plan: [`plot-lookup.md`](plot-lookup.md). The argument for every choice below is
there.*

**Purpose.** These are the steps from plan 2's one-coordinate check to a lookup by outline, circle
and country on a Vercel preview, each with a check that proves it.

**Summary.** Written and approved by the owner on 2026-11-13. Tasks 1 to 7, 9 and 10 are done and
on `main` (PR #3, `49ee0aa`, 2026-11-14), TMF for plots apart. Task 8 was done by the owner on
2026-11-17 (plan 4's task 2); task 11's checks passed on 2026-11-18 through plan 4's task 19, but for
one gap (the Côte d'Ivoire outline was pasted, not drawn). Tasks 8 and part of 6 are the owner's. Atlas task t13, reading a Hansen tile, is task 1 here. Plan 4
([`../4-finish/`](../4-finish/finish-tasks.md), written 2026-11-15) folds task 8 into its task 2 and
waits on task 11 for its task 19.

**Branches.** `plan/plot-lookup` off `main`. Each task is `task/plot-lookup/<n>-<slug>` off the plan
branch, and is merged back when its *done when* line is true. At the start of each task, `main` is
merged into the plan branch.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | TMF and Hansen file test | done, merged into main (PR #3) | timings only from the owner's connection |
| 2 | Geometry door for outlines and circles | done, merged into main (PR #3) | a hole crossing its ring; the 180th meridian |
| 3 | GFC2020 for an outline | done, merged into main (PR #3) | live timings only from the owner's connection |
| 4 | TMF and Hansen readers | Hansen done, merged into main (PR #3); TMF for plots not built | only two regions tried |
| 5 | Assembler and result view | done, merged into main (PR #3) | offline and in a local build only |
| 6 | The map, with drawing | done, merged into main (PR #3) | see *Progress notes* |
| 7 | Satellite pictures on click | done, merged into main (PR #3) | one live run only |
| 8 | A limit per visitor on pictures | done, by the owner, through plan 4's task 2 | not tried on a preview |
| 9 | Country lookup | done, merged into main (PR #3) | not opened in a browser |
| 10 | Method page | done, merged into main (PR #3) | see *Progress notes* |
| 11 | Everything end to end on a preview | checks passed on a preview but for one gap, through plan 4's task 19 | the Côte d'Ivoire outline pasted, not drawn |
| Wrap-up | Reviews of the whole plan, and their fixes | done, merged into main (PR #3); fixes made | see *Progress notes* |

## Progress notes

*Each task's full record, moved here from the table on 2026-11-19 word for word, so the table stays a glance (owner, 2026-11-19).*

### Task 1: TMF and Hansen file test

- **Status:** **done, on `main`** (PR #3, `49ee0aa`, 2026-11-14). Hansen reads in pieces; **TMF does not**, so the owner decides before task 4. Cap: 10,000 ha
- **Landed:** 2026-11-13
- **Not verified:** Timings from the owner's home connection only, not from Vercel's `fra1`. One TMF tile (2025, S10_W70) and two Hansen tiles tried. The LZW decoder was checked against Pillow on a Hansen strip only. Hansen's 1–25 range and TMF's legend are the subagent's reading; Claude re-checked range support, file sizes and the TIFF tags by hand. See the findings under the task

### Task 2: Geometry door for outlines and circles

- **Status:** **done, on `main`** (PR #3, `49ee0aa`, 2026-11-14). `parsePlace` in `src/lib/geometry.ts`; caps 10,000 ha, a 5,641 m radius and 5,000 corners
- **Landed:** 2026-11-13
- **Not verified:** Checked offline only (`scripts/outline.test.mjs`, 15 checks); no route uses it yet, task 5 does. A hole crossing its outer ring is not caught, nor an outline across the 180th meridian. Point plots inside a file are left out of the list: Q1 answered without you

### Task 3: GFC2020 for an outline

- **Status:** **done, on `main`** (PR #3, `49ee0aa`, 2026-11-14). `readGfc2020Outline`; the GeoTIFF reading moved into a shared `src/lib/sources/geotiff.ts`, with the LZW decoder task 4 needs
- **Landed:** 2026-11-13
- **Not verified:** Offline on bytes recorded 2026-11-13 (`scripts/gfc2020-outlines.mjs`); the live run took 170 to 440 ms per outline from the owner's connection, not Vercel's. All three test outlines are wholly forest or wholly sea, so a mixed forest edge is checked only through the pixel-counting check. Shares are weighted by latitude per pixel row, not by exact pixel area. An outline smaller than a pixel takes the pixel under its first corner

### Task 4: TMF and Hansen readers

- **Status:** **Hansen done, on `main`** (PR #3, `49ee0aa`, 2026-11-14): `src/lib/sources/hansen.ts`. **TMF for plots not built**: JRC's server sends the whole year-file, and the owner chose countries only for now (Q4, 2026-11-13)
- **Landed:** 2026-11-13 (Hansen)
- **Not verified:** Hansen checked offline on bytes recorded 2026-11-13 (`scripts/hansen-outlines.mjs`); live reads took 0.4 to 3.8 s from the owner's connection, not Vercel's. Only Rondônia and the deep Amazon were tried; places where Hansen marks a no-data value were not. Loss is in hectares from the outline's own area, rounded to a hundredth. TMF reader not written. Q4 answered without you

### Task 5: Assembler and result view

- **Status:** **done, on `main`** (PR #3, `49ee0aa`, 2026-11-14). `/api/lookup` takes a circle or a GeoJSON outline and asks GFC2020 and Hansen side by side; a plot card on the entry page shows the result and the pictures button. TMF waits for the owner (Q4)
- **Landed:** 2026-11-13
- **Not verified:** Offline checks (`scripts/plot-lookup.test.mjs`) and, on a local production build of `91e6644`, `scripts/plot-browser.mjs` in a sealed headless Chrome: a 300 m circle in Rondônia (23.7% forest; loss in 2021 to 2023) and a pasted outline near Soubré, Côte d'Ivoire, then satellite pictures pressed once. **Correction (task 6):** that check could read the circle's answer for the pasted outline, so its pass on the outline was not proof; the outline's figures (0% forest, 100% non-forest, no loss, about 2 s) came from calling the lookup directly. Task 6 fixed the check, which now shows those figures in the browser. The spot, script-policy and shell browser checks pass too; the spot check now clicks its own form's button, as the plot card comes first. Not on a Vercel preview; a file upload by the file picker was not driven, only pasting. A spot request keeps its 1 KB limit inside the 4 MB body read

### Task 6: The map, with drawing

- **Status:** **done, on `main`** (PR #3, `49ee0aa`, 2026-11-14). A MapLibre map with Terra Draw on the plot card: draw an outline or a circle, or see a pasted or uploaded file, then look it up. The basemap comes through `/api/basemap`; the browser asks no outside host. Built by a subagent, reviewed by Claude
- **Landed:** 2026-11-13
- **Not verified:** Packages `maplibre-gl` 6.16.0 (6.17 and 6.18 are under a week old, which this machine's npm refuses), `terra-draw` 1.39.0 and its MapLibre adapter 1.5.0 passed the five checks; recorded in `docs/decisions/code.md`. The script policy gains only `worker-src 'self'`, for MapLibre's worker. OpenFreeMap's terms neither allow nor forbid relaying (Q8). First view about 2.9 MB in 28 requests, on a local build (Q9). `scripts/map-browser.mjs` draws a square with real mouse clicks and sees the result, with every request to the app's own address; the circle and reshape tools and the file picker were not driven; keyboard and screen-reader use not tested; Terra Draw's colours not checked in dark mode. Nothing on a Vercel preview. The relay route has no rate limit of its own. Q8 and Q9 answered without you

### Task 7: Satellite pictures on click

- **Status:** **done, on `main`** (PR #3, `49ee0aa`, 2026-11-14). `/api/pictures`, `src/lib/sources/sentinel2.ts` and a `SatellitePictures` button, placed on the page by task 5. Built by a subagent, reviewed by Claude
- **Landed:** 2026-11-13
- **Not verified:** One live run on 2026-11-13 for a 500 m circle at -9.9, -63.0: 7 Oct 2020 at 7.59% cloud and 22 Aug 2026 at 0%; about 2.07 processing units per press (1.0 per picture, 0.03 to 0.04 per search). Offline check on that run's recorded answers, sign-in token replaced. Not run on Vercel, so whether the two Copernicus keys are set there is not checked. A period with more than 100 catalogue results reads only the first 100. Suggested limit for task 8: 5 presses a minute per visitor. Q5 and Q6 answered without you

### Task 8: A limit per visitor on pictures

- **Status:** **done, by the owner** (2026-11-17), through plan 4's task 2: one shared Vercel firewall rule (named *Rate limit the lookup* in the dashboard; plan 4's rename to *Rate limit the costly routes* was not made), 40 calls a minute per visitor on `/api/lookup`, `/api/pictures`, `/api/file-check`, `/api/spreadsheet` and `/api/ai`
- **Landed:** 2026-11-17, Vercel dashboard
- **Not verified:** Checked on the live site with `plan/finish`'s `scripts/rate-limit-check.mjs`: each route answered the app first, then 429; Vercel refused request 41. Not tried on a preview, and the window's reset after 60 seconds was not timed

### Task 9: Country lookup

- **Status:** **done, on `main`** (PR #3, `49ee0aa`, 2026-11-14). A second card on the entry page and `/api/country`; data built by `scripts/build-countries.mjs`
- **Landed:** 2026-11-13
- **Not verified:** Checked offline (`scripts/countries.test.mjs`, 8 checks) and by build; not opened in a browser. EU list read from the Publications Office copy, as EUR-Lex showed a bot check; no amending act found, but one from the last few days may not be indexed. Kosovo and a few disputed areas are left out of the datasets. The route has no rate limit, as it calls nothing outside the app. Q2 and Q3 answered without you

### Task 10: Method page

- **Status:** **done, on `main`** (PR #3, `49ee0aa`, 2026-11-14). `/method`, linked from the header on every page; its words in `src/lib/method.ts`, built on the readers' own source constants
- **Landed:** 2026-11-13
- **Not verified:** Checked by `scripts/method.test.mjs` and the links check, and opened once in a sealed headless Chrome on a local production build at 1280 and 400 wide (6 sources, 5 services, no sideways scroll, no script error). The coverage and licence lines are from the providers' pages and task 1, not re-read by a second person. "Nothing about a plot in the logs" rests on reading the code's error messages, not on Vercel's logs. TMF for plots is said to be not read yet. Q7 answered without you

### Task 11: Everything end to end on a preview

- **Status:** **checks passed on a preview, but for one gap** (2026-11-18), through plan 4's task 19
- **Landed:** 2026-11-18, plan 4's fourth unattended run, on the `plan/finish` preview at `6b22f31`, in a sealed headless Chrome: `plot-browser.mjs` (a 300 m circle in Rondônia and an outline in Côte d'Ivoire, every map line with its source and label, pictures on click, none kept across plots), `lookup-browser.mjs` (two points), `preview-browser.mjs` (a square drawn in the Amazon; Côte d'Ivoire as a country; the four safety headers and a fresh nonce on each load; `/api/health` 200; no script error), and `rate-limit-check.mjs` (each limited route answers 429 past 40)
- **Not verified:** The Côte d'Ivoire outline was pasted, not drawn; only the Amazon one was drawn. `/api/health` touching nothing outside the app is shown on the code (`health.test.mjs`), not on the preview. Atlas milestone k09 is not marked: the atlas is the owner's page

### Task Wrap-up: Reviews of the whole plan, and their fixes

- **Status:** **done, on `main`** (PR #3, `49ee0aa`, 2026-11-14). Diff review, Next.js security scan and Vercel scan; the Critical and High findings that code can fix are fixed: a hole outside its outline, a plot stretching over 28 km and a file over 20,000 corners are refused; at most 128 MB of map unpacked per lookup; each map file's layout read once (Hansen re-read it every lookup); a new plot no longer shows the last plot's pictures
- **Landed:** 2026-11-13
- **Not verified:** The two High findings only the owner can fix are firewall rules: `/api/pictures` (task 8) and `/api/basemap/*`. The Medium and Low findings left are listed in the run's report, not fixed. Reviews read code only; nothing ran on Vercel

### 1. TMF and Hansen file test

**Done when** a throwaway script, kept out of `src/`, has read one plot-sized window from a TMF
annual-change file and from a Hansen loss-year tile over the web, and the task's row records for
each: the file's address and format, its compression, whether a window can be read by range
request, the bytes and time per read, and what value means what, from the provider's own legend. The
row also records the outline area that keeps a lookup under 10 seconds, which sets the size cap in
task 2. If a file cannot be read in pieces, the row says so and the owner decides before task 4. If
it needs a compression Node.js lacks, such as LZW, task 4 writes a short decoder of its own with a
check (owner, 2026-11-13). This is
atlas task t13.

**Blocked by** nothing.

**What it found** (2026-11-13, a subagent's throwaway scripts in the run's scratch folder, with
the key facts re-checked by Claude):

| | Hansen loss year | JRC TMF annual change |
|---|---|---|
| Address | `storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/Hansen_GFC-2025-v1.13_lossyear_<10S>_<070W>.tif`, 10° tiles named by their top-left corner. v1.13 is the newest; it reaches 2025, not 2024 (risk r12 eases) | `ies-ows.jrc.ec.europa.eu/iforce/tmf_v1/download.py?type=tile&dataset=AnnualChange_<year>&lat=S10&lon=W70`, one 10° tile per year, 1990 to 2025 |
| Format | GeoTIFF, 40,000 × 40,000 pixels of about 28 m, one 8-bit band, stored in one-row strips | BigTIFF, 256-pixel tiles of about 30 m, one 8-bit band, about 95 MB per tile per year |
| Compression | LZW, no predictor. Node.js has no LZW reader: task 4 writes its own | LZW, no predictor |
| Read in pieces? | **Yes**: range requests answer 206. A window is three requests: the strip offsets, the strip sizes, then the strips, which lie back to back | **No**: a range request gets the whole file (200, 94,650,026 bytes). Reading one tile means streaming the file from its start: 2.2 s for a tile 6% in, up to about 47 s for one near the end, per year |
| Bytes and time | Header about 66 KB, 1.9 s cold. Window: 100 ha 133 KB in about 1.2 s; 1,000 ha 422 KB in 1.2 s; 10,000 ha 1.34 MB in 1.4 to 2.0 s | One 256-pixel tile is about 7 KB compressed, but only after the stream reaches it |
| Values | 0 no loss; 1 to 25 loss mainly in 2001 to 2025. The provider's page says "1-20" beside "2001-2025"; value 25 was read in the file | 1 undisturbed tropical moist forest, 2 degraded, 3 deforested land, 4 regrowth, 5 water, 6 other land cover, which also holds no data (JRC's TMF Data Users Guide) |
| Licence | CC BY 4.0, credit "Source: Hansen/UMD/Google/USGS/NASA" | Free of charge, without restriction of use; cite Vancutsem et al. 2021 |

GFC2020, for comparison: 0.33 s for its header, then 126 to 141 ms per window of one or two tiles.

**The size cap is 10,000 ha.** At that size Hansen and GFC2020 together took about 4 seconds cold,
leaving room for a 10° tile edge and for Vercel's network. Hansen's strips grow with how varied the
land is, so a much larger cap is not safe on this evidence.

**TMF needs the owner.** No plot size meets 10 seconds through JRC's download, because the time
depends on where the tile sits in its file. The subagent's options, each needing the owner:

- keep a copy of the tropical TMF year-files in storage the app can read by range request (about
  95 MB per tile per year; this needs a storage account the owner creates);
- stream from JRC up to the tile needed, at 2 to 47 seconds per year;
- JRC's map service or Earth Engine, which give pictures, not values, or need an account.

### 2. Geometry door for outlines and circles

**Done when** `src/lib/geometry.ts` turns a drawn outline, a point with a radius, or a pasted or
uploaded GeoJSON file into checked polygons, and `scripts/geometry.test.mjs` shows each accepted
beside refused ones: an outline that does not close, crosses itself, has too few corners, swapped
latitude and longitude that fall outside the ranges, a radius of zero or over the cap, an outline
over the area cap, and a file that is not GeoJSON. Each refusal is a plain sentence. A circle comes
out as a polygon, so no reader handles circles. A file with several plots comes back as a list to
pick from.

**Blocked by** nothing.

### 3. GFC2020 for an outline

**Done when** the GFC2020 reader returns, for an outline, the share of its area labelled forest,
reading every tile the outline touches and no other. `scripts/gfc2020.test.mjs` replays recorded
bytes for an outline inside one tile, one across a tile edge, and one partly outside the map's
coverage, which says how much of the outline the map does not cover rather than guessing. The
single-point path still passes its checks.

**Blocked by** 2.

### 4. TMF and Hansen readers

**Done when** `src/lib/sources/tmf.ts` and `src/lib/sources/hansen.ts` each return, for an outline,
the area cleared or lost per year since 2021, or "Not available", with the map's name, version, year
and link, the way task 1 found they can be read. Each has an offline check on recorded bytes with an
outline that lost tree cover in a known year beside one that did not. Outside the tropics, TMF
answers "Not available". Each starts with `import 'server-only'`.

**Blocked by** 1, 2.

### 5. Assembler and result view

**Done when** one lookup route takes an outline, asks every map reader, and returns one result whose
every line names its map and carries the label *evidence for this plot* or *background for the
country*. The entry page shows it, with every value from code and every sentence from
`src/lib/wording.ts`. A check confirms no plot-evidence line holds "compliant", "deforestation-free", "risk",
"pass" or "fail", and that a reader's failure shows that line as Not available while the others
still show.

**Blocked by** 3, 4.

### 6. The map, with drawing

**Done when** the entry page shows a MapLibre map on OpenFreeMap's basemap where a person can draw an
outline, drop a point and drag its radius, or upload or paste a file, and see the outline before
sending it. Each of the three new packages passed the plan's five safety checks, and
`docs/decisions/code.md` has an entry for each that records them. The basemap's tiles come through a
route on Deforest Lens's own server, so the browser never contacts OpenFreeMap; the row records OpenFreeMap's
terms for this and the bandwidth one map view costs. The script policy in `src/proxy.ts` gains no
outside map host, and `scripts/csp-browser.mjs` passes with the map loaded. A browser check in a
sealed headless Chrome draws an outline and sees the result.

**Blocked by** 2.

### 7. Satellite pictures on click

**Done when** a picture route asks Copernicus for one picture from late 2020 and one recent, for the
outline's box, each with its date and the cloud cover Copernicus reports, and the page fetches them
only when "Show satellite pictures" is pressed. The route is the only code that reads
`CDSE_CLIENT_SECRET`, and `scripts/cdse-secret.test.mjs` still passes. When Copernicus does not
answer, each picture shows as Not available and the rest of the result stays. An offline check runs
on a recorded response, and one live request is recorded with its processing-unit cost.

**Blocked by** 2.

### 8. A limit per visitor on pictures

**This one is the user's.** It follows plan 2's task 10.

*2026-11-16: taken over by [plan 4's task 2](../4-finish/finish-tasks.md#2-firewall-rules-and-the-openrouter-key).
A Hobby project gets one rate-limit rule, so pictures shares the lookup's rule instead of having
its own (owner's choice). The steps below are the original plan.*

1. In Vercel's firewall, add a rate-limit rule for the picture route's path, with the number of
   requests per minute the session suggests from task 7's cost. Check: the rule shows as published.
2. Tell the session. It runs `scripts/rate-limit-check.mjs` against the picture route on a preview.
   Check: the request after the limit answers 429.

**Blocked by** 7.

### 9. Country lookup

**Done when** a country name, in any spelling the EU list uses, returns the EU risk class from
Implementing Regulation (EU) 2025/1093, read at the source and built into the app with its date, and
yearly loss from JRC TMF's country statistics and Hansen's downloadable country file side by side,
every line labelled background. The row records Hansen's file terms; if they do not allow this use,
the Hansen line says Not available. A name it does not recognise is refused in a plain sentence, never
guessed. Odyss's `src/lib/countries.ts` (plan 2's R3) is checked and adapted. An offline check covers
a high, a standard and a low risk country, and an unknown name.

**Blocked by** nothing.

### 10. Method page

**Done when** a method page lists every map and picture source with what it answers, its version,
coverage and licence, and every outside service that learns roughly where a plot is (JRC,
Copernicus, the Hansen tile host and the basemap host), following Odyss's `src/lib/privacy.tsx`
(plan 2's R4). The links check in `npm test` covers its links.

**Blocked by** 4, 7, 9.

### 11. Everything end to end on a preview

**Done when** on a Vercel preview a sealed headless Chrome draws an outline in the Amazon and one in
Côte d'Ivoire, looks up a point with a circle, and looks up a country, and each result shows every
map line with its source and label, pictures on click, and no script error. The safety headers and
nonce still pass, the lookup and picture routes answer 429 past their limits, and `/api/health`
still touches nothing outside the app. Atlas milestone k09 is marked reached.

**Blocked by** 5, 6, 8, 10.
