# Plan 3: the plot lookup

*Written 2026-11-13. Tasks: [`plot-lookup-tasks.md`](plot-lookup-tasks.md). Nothing here is repeated
there.*

***Shipped:** on `main` through PR #3 at `49ee0aa` (2026-11-14); tasks 8 and 11 completed through
plan 4 (2026-11-17 and 18). TMF is read for countries only, not plots, by the owner's choice (Q4).*

*Approved by the owner on 2026-11-13, with its open questions settled the same day (see *Settled
on 2026-11-13* below). Its scope, the map stack, which outside services may learn a plot's
location, and how the satellite allowance is guarded were the owner's answers of 2026-11-13, given
before it was written.*

**Purpose.** A person sourcing cocoa, coffee or timber needs to see what public maps say about one
farm plot since the end of 2020, not about one spot. This plan turns plan 2's single-coordinate check
into that lookup. A person draws or uploads the plot's outline, or drops a point and sizes a circle
around it. Deforest Lens shows how much of it the EU's forest map called forest in 2020, what two loss maps say
has happened since, year by year, and before-and-after satellite pictures on request. A country can
be looked up too, as background. Every line names its map, and none reads as a verdict.

**Summary.**

- **Four features, by the owner's choice:** look up by outline (s01), by point with a circle (s02),
  label each line as plot evidence or country background (s05), and look up a sourcing country (s03).
- **A drawable map from the start:** MapLibre, Terra Draw and OpenFreeMap's keyless basemap, the
  project's first three new dependencies for a feature (owner, 2026-11-13). Each package goes in
  only if it passes five checks, or its task is blocked for the owner: an open-source licence that
  allows this use, active maintenance by a known publisher, no high or critical `npm audit` issue,
  no install script, and an exact version pinned in the lockfile (owner, 2026-11-13).
- **The basemap's tiles come through Deforest Lens's own server,** so OpenFreeMap never sees the visitor
  (owner, 2026-11-13).
- **Three outside services may learn roughly where a plot is:** JRC, Copernicus and the host of the
  Hansen loss tiles. Each is named on a method page. Element 84 is never used (owner, 2026-11-13).
- **Satellite pictures load only on click, behind a per-visitor rate limit**, with no bot check
  (owner, 2026-11-13).
- **A circle is an outline.** A point with a radius becomes a polygon in the geometry door, so the
  map readers only ever see outlines.

## The shape

Plan 2 built one thin path: geometry door, one map reader, one sentence. This plan widens each
layer rather than adding new ones, so the result for a plot is assembled from readers that each
know only their own map.

### What a person sees

- **A map** on the entry page, where the person draws an outline, drops a point and drags its
  radius, or uploads or pastes a GeoJSON file. The outline shows on the map before anything is sent.
- **One result** per lookup, in lines. Each line says what one map shows, names the map, its version
  and year, and carries a label: *evidence for this plot* or *background for the country* (s05).
- **Pictures on click.** A "Show satellite pictures" button fetches one picture from late 2020 and
  one recent, each with its date. Nothing is fetched until it is pressed.
- **A country lookup** that takes a country name, shows the EU's risk class and yearly forest loss
  from two public sources side by side, all labelled as background.
- **A method page** listing every map, what each one answers, and every outside service that learns
  roughly where a plot is.

### Where the code splits

| Part | Its one job | Changed how |
|---|---|---|
| Geometry door | Every outline, circle and uploaded file goes through one server-side parser with size caps, and comes out as checked polygons. | Gains polygons, circles and GeoJSON. Points stay. |
| One reader per map | Returns its answer for an outline, or "Not available", with the map's name, version, year and link. | GFC2020 learns outlines across several tiles. TMF and Hansen join. |
| Picture reader | Asks Copernicus for one before and one after picture of the outline's box. | New. The only code that reads `CDSE_CLIENT_SECRET`. |
| Country reader | The EU risk class, built into the app from the Implementing Regulation, plus two country loss sources. | New. |
| Assembler | Puts the readers' answers in one result and labels each line evidence or background. | New, as plan 2 said it would arrive with the second source. |
| Wording | Every fixed sentence, including each map's answer said as what the map shows. | Grows with each reader. |

### What each map answers

The loss maps overlap on purpose: where they disagree, the person sees both.

| Map | The question it answers for the plot | Coverage |
|---|---|---|
| JRC GFC2020 | What share of the outline the EU's map called forest at the end of 2020. | 80° N to 60° S |
| JRC TMF | Whether the tropical forest inside the outline was cleared or degraded, and in which year since 2021. | The tropics, to 2025 |
| Hansen tree-cover loss | How much tree cover inside the outline was lost, and in which year since 2021. | Worldwide, to 2024 (risk r12) |
| Sentinel-2 | What the plot looked like in late 2020 and recently. | Worldwide |

### What stays the same

Nothing about a plot is stored, cached or logged (decision d08). Only map file headers and the EU
risk list, which hold no location, are kept in memory. Every read happens on the server, so the map
hosts never see the visitor's address. The lookup keeps its rate limit, and the picture route gets
one of its own.

## The order

The order front-loads what could sink the schedule: whether TMF and Hansen can be read in small
pieces at all, which only a test can settle (plan 2's open questions). If either cannot, the plan
changes shape, so that test runs first. The geometry door for outlines runs beside it, because it
needs no map. Everything that shows a result waits for the readers, and the map waits for the
geometry door, because drawing is only useful once an outline can be checked.

1. The TMF and Hansen file test, and in parallel the geometry door for outlines and circles.
2. GFC2020 for an outline, then the TMF and Hansen readers.
3. The assembler and the result view, then the map with drawing.
4. Pictures on click, with the owner's rate-limit rule.
5. The country lookup and the method page, which can run beside steps 3 and 4.
6. Everything end to end on a preview.

Milestone k09 in the atlas is 19 November, six days after this plan was written. That is tight for
eleven tasks. If it slips, the country lookup is the task to move into plan 4, because it shares no code
with the plot path.

## Deliberately not in this plan

- **The EU plot-file check and the evidence sheet** (s06, s07, s11). Plan 4. This plan accepts a
  GeoJSON file to find its outlines, and refuses one it cannot read in plain words, but does not
  check it against the EU's rules.
- **A bot check on the picture route.** The owner chose on-click loading plus a rate limit. Turnstile
  stays possible if the allowance runs low (risk r06).
- **Element 84** as a picture fallback (owner, 2026-11-13). When Copernicus cannot answer, the
  pictures show as Not available.
- **Region lookup** (s04, decision d03) and the AI summary of a plot's evidence (s13). Both open in
  the atlas; neither is built here.
- **Recent alerts** (s08, risk r13). No alerts source is chosen, and s08 needs saved plots.
- **Saving anything.** Plan 1 waits (d08).

## Settled on 2026-11-13

The owner answered each of the plan's open questions on 2026-11-13, when approving it.

- **How large an outline Deforest Lens reads:** a cap by area, the largest that keeps a lookup under 10
  seconds, measured in task 1 and refused in plain words above it. A 100 ha plot is about ten
  thousand GFC2020 pixels, and a huge upload could mean thousands of tiles.
- **Several plots in one file:** Deforest Lens lists them and the person picks one per lookup. A lookup of all
  of them belongs with the file check in plan 4.
- **The country lookup's two loss sources:** JRC TMF's country statistics, and Hansen's downloadable
  country file if task 9 finds its terms allow this use. If they do not, the Hansen line says Not
  available. GFW's API stays parked (d06).
- **Hansen's compression:** if its tiles use LZW, the project writes a short decoder of its own,
  with a check, rather than adding the `geotiff` package. Task 1 finds out whether it is needed.
- **The basemap host:** the tiles are served through Deforest Lens's own server, so OpenFreeMap learns the
  areas viewed but never the visitor's address. This costs Vercel bandwidth on the free plan, and
  OpenFreeMap's terms for serving its tiles this way are not yet checked; task 6 checks both.

- **JRC TMF for plots** (2026-11-13, after the unattended run): read for countries only, for
  now. Its download cannot be read in pieces (task 1); a copy in storage the owner creates is the
  way back if plot results need it.

## Open questions

- From plan 2, still open: whether the repo belongs in the course's GitHub organisation, and Vercel
  Hobby being for non-commercial use.
