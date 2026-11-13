# Plan 3: questions answered during the unattended run

*Started 2026-11-13. Plan: [`plot-lookup.md`](plot-lookup.md). Tasks: [`plot-lookup-tasks.md`](plot-lookup-tasks.md).*

**Purpose.** The owner was away while plan 3 ran. Each question the run would have asked them was
asked here instead, answered with the option that is safest and easiest to undo, and left for the
owner to review. Any answer can be overruled; each says what changing it would take.

**Summary.** One entry per question, numbered in the order they came up. Each names its task, the
options, the one selected and why. A question with *None selected: blocked* stopped its task.

## Q1. Task 2: what happens to a plot given as a point inside an uploaded file?

EU plot files may give a small plot (under 4 hectares) as a single point instead of an outline.
The plan says a file becomes outlines, but does not say what to do with a point in a file.

- **Leave it out of the list, and say so when a file has nothing else** *(Recommended)*. A file
  with only points is refused with a sentence pointing to the circle lookup. A file with outlines
  and points lists only the outlines.
- **Turn each point into a circle of a fixed size.** The size would be a guess S3 makes for the
  person, which is a judgement the plan does not ask for.
- **Refuse the whole file.** Safe, but a file with good outlines would become useless because of
  one point.

**Selected: leave it out.** It does what the plan says and nothing past it, invents no size, and
the person can still look a point up with a circle they size themselves. The EU file check in plan
4 is where points in a file get their own treatment. To change it, `parseGeoJson` in
`src/lib/geometry.ts` is the one place.

## Q2. Task 9: do Hansen's country figures' terms allow S3 to show them?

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

`CLAUDE.md` forbids S3 showing a verdict or a risk label such as "low risk". The plan asks the
country lookup to return the EU's class, which uses the words "low", "standard" and "high" risk.

- **Say it as what the regulation lists, in a sentence that names it** *(Recommended)*: "Commission
  Implementing Regulation (EU) 2025/1093 lists Ghana as a low-risk country." No badge, colour or
  grade, and labelled background for the country.
- **Leave the class out.** Safe for the rule, but drops what the plan asks for.

**Selected: say it as the regulation's listing.** It quotes a named public source, as every other
line does, and S3 adds no judgement of its own. The wording is `riskSentence` in
`src/lib/wording.ts`.
