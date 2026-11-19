# Plan 3: questions answered during the unattended run

*Started 2026-11-13. Plan: [`plot-lookup.md`](plot-lookup.md). Tasks: [`plot-lookup-tasks.md`](plot-lookup-tasks.md).*

**Purpose.** The owner was away while plan 3 ran. Each question the run would have asked them was
asked here instead, answered with the option that is safest and easiest to undo, and left for the
owner to review. Any answer can be overruled; each says what changing it would take.

**Summary.** One entry per question, numbered in the order they came up. Each names its task, the
options, the one selected and why. A question with *None selected: blocked* stopped its task.
**The owner reviewed all nine on 2026-11-13 and kept every selected answer** (see *The owner's
rulings* at the end).

## Q1. Task 2: what happens to a plot given as a point inside an uploaded file?

EU plot files may give a small plot (under 4 hectares) as a single point instead of an outline.
The plan says a file becomes outlines, but does not say what to do with a point in a file.

- **Leave it out of the list, and say so when a file has nothing else** *(Recommended)*. A file
  with only points is refused with a sentence pointing to the circle lookup. A file with outlines
  and points lists only the outlines.
- **Turn each point into a circle of a fixed size.** The size would be a guess Deforest Lens makes for the
  person, which is a judgement the plan does not ask for.
- **Refuse the whole file.** Safe, but a file with good outlines would become useless because of
  one point.

**Selected: leave it out.** It does what the plan says and nothing past it, invents no size, and
the person can still look a point up with a circle they size themselves. The EU file check in plan
4 is where points in a file get their own treatment. To change it, `parseGeoJson` in
`src/lib/geometry.ts` is the one place.

## Q2. Task 9: do Hansen's country figures' terms allow Deforest Lens to show them?

You said to use Hansen's downloadable country file if its terms allow it. The file itself (Global
Forest Watch's `global.xlsx`, 2025 edition) states no licence. Global Forest Watch's terms page
says each dataset carries its own licence. The Hansen data's own page says CC BY 4.0, and WRI's
open-data policy makes CC BY 4.0 its standard. Nothing found limits use in an app.

- **Show the figures, credited to Hansen/UMD/Google/USGS/NASA and Global Forest Watch, as CC BY 4.0**
  *(Recommended)*.
- **Show "Not available" until you or WRI confirm the file's licence.** The safest reading, but
  it drops one of the two sources the plan asks for on a doubt no source raised.

**Selected: show them, credited.** CC BY 4.0 is the licence on the data the figures come from, and
it allows this use with credit. The doubt is only that the spreadsheet does not repeat it. To undo
it, the build script's Hansen step is the one place.

## Q3. Task 9: how should the EU's class appear, when no result may show a risk label?

`CLAUDE.md` forbids Deforest Lens showing a verdict or a risk label such as "low risk". The plan asks the
country lookup to return the EU's class, which uses the words "low", "standard" and "high" risk.

- **Say it as what the regulation lists, in a sentence that names it** *(Recommended)*: "Commission
  Implementing Regulation (EU) 2025/1093 lists Ghana as a low-risk country." No badge, colour or
  grade, and labelled background for the country.
- **Leave the class out.** Safe for the rule, but drops what the plan asks for.

**Selected: say it as the regulation's listing.** It quotes a named public source, as every other
line does, and Deforest Lens adds no judgement of its own. The wording is `riskSentence` in
`src/lib/wording.ts`.

## Q4. Task 4: TMF cannot be read in pieces. Hold the whole task, or land Hansen alone?

Task 1 found that JRC's TMF download sends the whole 95 MB year-file for every request, so a
lookup cannot read just the plot. The plan says you decide how TMF is read before task 4. Hansen
reads in pieces and needs nothing from you.

- **Land the Hansen reader now and leave the TMF reader blocked for you** *(Recommended)*. Task 4's
  row says which half is done. The result view (task 5) shows the maps that have a reader, and
  TMF joins when you choose how it is read.
- **Block all of task 4.** The result view and the method page wait too, with Hansen finished
  but unused.
- **Stream TMF from JRC up to the tile needed.** Works, but takes 2 to 47 seconds per year, past
  the 10-second goal, and pulls megabytes per lookup from JRC's server.

**Selected: land Hansen, hold TMF.** Nothing needs undoing whichever way you decide for TMF, and
the plan's later tasks keep moving. The choice for TMF itself is yours: a copy in storage you
create (the subagent's recommendation), streaming, or leaving TMF to the country lookup only.

## Q5. Task 7: the cloud figure is for a whole satellite tile, not the plot

Copernicus reports cloud cover for the whole Sentinel-2 tile a picture comes from, about 110 km
across. The plot's own box may be clear under a cloudy tile, or cloudy under a clear one.

- **Show Copernicus's figure, with a sentence saying it covers the whole tile** *(Recommended)*.
  It is the source's own number, said as what it is.
- **Measure cloud inside the box with a cloud-mask request.** More accurate, but it costs more of
  the free allowance on every press, and Deforest Lens would be computing a figure Copernicus did not give.

**Selected: the source's figure, said plainly.** It adds no cost and no number of Deforest Lens's own. The
sentence is `cloudSentence` in `src/lib/wording.ts`.

## Q6. Task 7: a very small plot gives a blurry picture

Sentinel-2's pixels are 10 m, so a 1-hectare plot is about ten pixels across, stretched to the
picture's 512-pixel width.

- **Show the plot's own box as it is** *(Recommended)*, and let the method page (task 10) say why
  small plots look coarse.
- **Widen the box to at least 1 km** for context. Clearer, but the picture would then show land
  outside the plot without saying where the plot is in it.

**Selected: the plot's own box.** It shows only what was asked for, and nothing about another
person's land around it.

## Q7. Task 10: the method page waits on task 4, whose TMF half is blocked. Build it now?

The method page is blocked by tasks 4, 7 and 9. Task 4's Hansen half landed; its TMF half waits
for you (Q4).

- **Build it now, listing what Deforest Lens reads today, and say plainly that TMF is not read for plots
  yet** *(Recommended)*. When you choose how TMF is read, its line is added in the same change.
- **Wait for TMF.** The page would stay missing although every source Deforest Lens reads today is known.

**Selected: build it now.** It describes the app as it is, and says what is missing rather than
leaving it out. It also names OpenFreeMap as the basemap, which task 6 serves through Deforest Lens's own
server as you chose; if task 6 does not land, that line comes out.

## Q8. Task 6: do OpenFreeMap's terms allow Deforest Lens to relay its map?

You chose to serve the background map through Deforest Lens's own server, so OpenFreeMap never sees the
visitor. OpenFreeMap's home page says its public map is free, with no limit on views, commercial
use allowed, and credit required (shown on the map). Neither its home page nor its terms mention
relaying or caching. The nearest line, under "User Conduct", forbids collecting data "in automated
ways", except offline downloads of at most 3,000 tiles or 50 MB, sent with a User-Agent naming the
app.

- **Keep the relay, which fetches one visitor's view at a time and names itself, and ask
  OpenFreeMap once to confirm** *(Recommended)*. Asking is an email only you can send, to
  info@openfreemap.org.
- **Read the "automated ways" line as not applying** and record that reading, without asking.
- **Load the map straight from OpenFreeMap.** Fits its terms plainly, but reverses your privacy
  choice of 2026-11-13.

**Selected: keep the relay and ask.** It keeps your privacy choice, and the relay is not bulk
collection. The email is yours to send; until it is answered this stays open.

## Q9. Task 6: the first map view costs about 2.9 MB

Measured on a local build: 28 requests, about 2.9 MB, mostly fonts (1.1 MB) and the shaded-relief
picture tiles (1.0 MB). Vercel's network caches repeats, and may compress them; that was not
measured on Vercel.

- **Leave the map as it is for now** *(Recommended)*, and measure on a preview in task 11.
- **Start the map over the tropics and drop the relief layer**, saving about 1 MB. A change to
  how the map looks, which the plan does not ask for.

**Selected: leave it.** It does what the plan says and nothing past it; the saving is yours to
choose once the preview shows the real cost.

## The owner's rulings, 2026-11-13

The owner went through Q1 to Q9 after the run and kept the selected answer to each.

- **Q1 to Q3 kept.** For Q3, quoting a named source's own classification, such as the EU's list,
  is now an exception written into `CLAUDE.md`'s rule against risk labels.
- **Q4 kept, and settled:** JRC TMF is read for countries only, for now. Plot results show
  GFC2020 and Hansen. TMF for plots can come back later as a copy in storage the owner creates.
- **Q5 to Q7 kept.**
- **Q8 kept:** the relay stays, and the owner emails info@openfreemap.org to confirm it fits
  OpenFreeMap's terms. Open until they answer.
- **Q9 kept:** the map's weight is measured on a Vercel preview in task 11, and decided then.
