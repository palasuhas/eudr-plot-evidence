# Deforest Lens competing tools, tried by hand

**Purpose.** Deforest Lens should only be built where it gives a farm-plot owner something the free tools do
not. This record says what three free EUDR tools actually did when they were tried on 2026-11-13
with made-up plots, so the owner can decide where Deforest Lens must match them and where it stands apart.

**Summary.**

- **The plot-file check is crowded.** Polygon One and EUDR Tools both check and repair plot files
  well, for free. Deforest Lens keeps its own full check anyway (decision d09), so it has to match them.
- **Forest evidence is where Deforest Lens still stands apart.** WHISP and EUDR Tools both check plots against
  forest maps, but both give a verdict or a risk label. Neither shows before-and-after pictures, and
  EUDR Tools names no map at all.
- **Two of the three send plots to a server.** Only Polygon One checks the file in the browser.
- Every test used made-up points, never the owner's or a supplier's real plots.

## The three tools side by side

Each tool was tried hands-on in a browser. The table is the short version. The sections below hold
what each test found and what was not checked.

| Tool | Cost and account | File check | Forest evidence | Where plots go | Gives a verdict? |
|---|---|---|---|---|---|
| Polygon One GeoJSON checker | Free, no account. The paid platform starts at €4,000 a year | Yes, thorough | Not in the free checker | Stays in the browser, per its page | No |
| WHISP (FAO) | Free, no account | No | Yes: about 200 columns from about 30 named maps | Its server (Google Earth Engine); each result kept at its own web address | Yes, a risk label per crop type |
| EUDR Tools (Net Zero Compare) | Free, no account; an optional account saves work | Yes, thorough, with one-click repairs | Yes: a "Forest check (satellite)" | Its server; the page says "processed in memory and never stored" | Yes, "Satellite verdict" and an "IN SCOPE" badge |

## Polygon One

Polygon One is a paid EUDR platform from Düsseldorf with a free GeoJSON checker beside it. The
checker is the standard Deforest Lens's plot-file check (feature s06) has to match.

- Address: https://polygon-one.com/en/eudr. It runs in the browser and its page says nothing is
  uploaded.
- Its own "Example with errors" gave 5 errors, 3 warnings and 2 notes: an outline not closed, a
  self-crossing outline, a point over 4 ha, an area written as text, a 3-letter country code, too
  few decimals, an area in acres and a misspelled field name. Each finding said how to fix it and
  which EU document the rule comes from.
- A made-up file of 3 Brazil plots: a polygon with a hole (error), swapped latitude and longitude
  (warning), and a point inside another plot (note). It worked out the polygon's area at about
  123 ha.
- It converts Excel, CSV and KML to GeoJSON, and asks before changing any coordinate.
- Rules its page states, useful for s06: coordinates need at least six decimals; a plot over 4 ha
  needs an outline, except for cattle; country risk comes from Implementing Regulation (EU)
  2025/1093.
- **Not verified:** that nothing reaches its servers; the spreadsheet converter; its rules against
  the EU's own documents.

## WHISP (FAO)

WHISP is the closest rival to Deforest Lens's forest evidence. It reads the same maps Deforest Lens plans to use, and more,
but answers with risk labels and raw codes.

- Three made-up points were sent: Amazon, Sahara and the Côte d'Ivoire cocoa belt.
- Each came back with about 200 columns from about 30 maps, including JRC 2020, tropical moist
  forest, Hansen loss and alerts, with codes such as `TMF_DEF_2023`.
- Risk labels: the Amazon point got "More info needed" for crops and "Low" for timber; the other two
  got "Low".
- No pictures and no plain explanation.
- Its map list is a useful reference for which public maps matter for each crop.
- **Not verified:** downloading results, its "Risk overview" view, how long it keeps results.

## EUDR Tools (Net Zero Compare)

EUDR Tools is the strongest rival found: it does both a file check and a forest check, and more than
its listings say.

- Address: https://eudrtools.com. The Net Zero Compare link (https://netzerocompare.com/go/VgQ49Y)
  hit a Cloudflare bot check in the app's built-in browser. In the owner's Chrome it showed a "You're
  leaving Net Zero Compare" page instead, and led on to the site.
- **Account:** "No account is required; an optional free account keeps your work available across
  devices."
- **Where files go:** "Conversion, reprojection, geometry repair, and land checks run server-side;
  drawing and quick validation respond instantly in the browser." The Map Studio says outlines are
  "processed in memory and never stored."
- **File check (GeoLab / Map Studio):** imports GeoJSON, KML, KMZ, Shapefile, GPX, GML, WKT, CSV and
  Excel; exports Commission GeoJSON v1.5. It checks area, the 4 ha rule, declared against calculated
  area, overlaps and duplicates, and packages plots by supplier, producer or shipment. With the same
  made-up Brazil file it caught all three faults: the hole and the swapped point as blocking errors
  (the swapped point "does not touch any land"), the overlap as a warning.
- **Forest check (satellite):** for the made-up Amazon point it showed "Satellite verdict: forest
  2020", 0.00 ha tree-cover loss after 2020, 1.47 ha mapped forest in 2020, and no protected areas.
  It named no map or source and showed no pictures.
- **Product scope (HS Scope Checker):** code 1801, cocoa beans, showed an "IN SCOPE" badge and
  "Verdict: Likely in scope", based on "Regulation (EU) 2023/1115 Annex I and CN 2026 index". It
  lists the evidence to request, and a "What the code cannot tell you" list of yes/no questions that
  can change the answer, each with its legal source. That list is a good pattern for Deforest Lens.
- **Country risk:** the official EU risk class for each production country, with its obligations.
- It does not submit to TRACES and offers no bulk API. The footer names one person as its operator,
  so it may change fast.
- **Not verified:** which map the forest check uses; the forest check on the Sahara and Côte d'Ivoire
  points; the Country Risk tool; its privacy policy; parts of the FAQ and data-sources pages, whose
  text came back cut off.

## What this means for Deforest Lens

These are the conclusions the three tests support. The decisions they point to are the owner's.

- **Keep the no-verdict rule.** It is what separates Deforest Lens from both WHISP and EUDR Tools.
- **Name every map and show the pictures.** No tool tried does both. This is Deforest Lens's main difference.
- **Match Polygon One and EUDR Tools on the file check.** The owner chose a full, code-only check
  (d09), and AI may explain the code's findings (s11).
- **Send as little as possible to outside services.** Supplier plot locations are commercially
  sensitive, which is also why Deforest Lens v1 stores nothing.

Not yet tried: TradeAware Lite (LiveEO) and Tracer, both listed in task t06. The results above are
also in task t06's notes in the atlas tracker.
