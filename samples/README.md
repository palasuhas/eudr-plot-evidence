# Sample files to try the app with

**Purpose.** These are ready-made files you can upload to try Deforest Lens by hand, so a person checking
the app doesn't have to draw or write a plot file first. Each file is made to show one thing on
screen: a clean result, every fault the file check knows, a refusal, or a spreadsheet with bad rows.

**Summary.**

- `clean-plots.geojson` should show no fault. Use it to try the whole-file lookup.
- `broken-plots.geojson` holds one plot for each rule the file check applies. Each plot is named
  after the fault it should show.
- `farms.csv` is a spreadsheet with six good rows and four bad ones.
- These are made-up farms, not real ones. The EU's own example files, kept byte for byte, are in
  [`scripts/fixtures/eu/`](../scripts/fixtures/eu/README.md). The automated checks use those, not
  these.

## What each file should show

Every line below was checked on 2026-11-17 by running each file through the app's own file check,
spreadsheet and lookup code, without a browser.

| File | Where to use it | What you should see |
|---|---|---|
| `clean-plots.geojson` | **Check a plot file** | No faults in any of the 5 plots. "Look up every plot" is offered. |
| `clean-plots.geojson` | **Look up a plot**, GeoJSON file | A list of 4 outlines to pick from, each about 14.5 ha. The fifth plot, a point, isn't in the list. |
| `one-plot.geojson` | **Look up a plot**, GeoJSON file | One outline of about 14.5 ha in Pará, Brazil, looked up directly with no list. |
| `broken-plots.geojson` | **Check a plot file** | 22 plots. Each plot's name says which fault it should show. The first and last plots show none. |
| `not-json.geojson` | **Check a plot file** | The whole file is refused as not readable JSON. |
| `farms.csv` | **Check a plot file** | A column picker. Choose farm, latitude, longitude and area_ha. That builds 6 point plots with no faults, and lists rows 8 to 11 as not used. |

## Notes on the files

- **The clean plots sit in real forest-frontier areas:** Pará and Rondônia in Brazil, Soubré in
  Côte d'Ivoire, Riau in Indonesia, and a point near Mbalmayo in Cameroon. A lookup should therefore
  show real map readings, including some tree-cover loss. The farm and producer names are invented.
- **In `broken-plots.geojson`, the "overlapping sides" plot shows two faults.** A fold's tip lies
  on the side it ran back along, so it also counts as crossing itself. The app's own test expects
  this too.
- **The last plot in `broken-plots.geojson` has no ProducerCountry.** The file check counts it in a
  note instead of listing it as a fault, because a single-producer file may leave it out.
- **In `farms.csv`, the column picker's hints are thrown off by the bad rows.** The latitude column
  holds a 120, so it is suggested only as a longitude. Pick the columns by their headings. The four
  bad rows are blank (8), latitude out of range (9), area written as text (10) and longitude out of
  range (11).
- **Looking up real plots spends a little of the Copernicus allowance** when satellite pictures are
  asked for. The map readings themselves are free.

**Not verified:** none of these files has been uploaded in a browser. The results above come from
calling the app's code directly. Live map readings weren't run, so it isn't known which plots will
show tree-cover loss.
