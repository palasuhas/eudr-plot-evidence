# The EU's example plot files

**Purpose.** Deforest Lens's file check has to find no fault in the EU's own example files, and exactly the
faults planted in broken copies of them. These are those examples, kept exactly as the EU publishes
them, so the check is measured against the EU's files and not against files Deforest Lens made up.

**Summary.**

- All four come from one page: the
  [EUDR GeoJSON File Description](https://eudr.webcloud.ec.europa.eu/tracesnt/help/eudr-documentation/operator/geojson-description.html),
  updated 17 August 2026, copied on 16 November 2026.
- Each file is the page's example text, byte for byte, plus a closing newline.
- The single-point example breaks the page's own rule for a Point, so the check is expected to
  find one fault in it. The other three are expected to show none.

## The files

Each file is named for what it shows. The page section it was copied from is given beside it.

| File | What it is | Section of the page |
|---|---|---|
| `single-point.geojson` | One Feature holding a Point | Definitions, *Feature* |
| `point-and-outline.geojson` | A FeatureCollection with a Point and a Polygon | Definitions, *FeatureCollection* |
| `one-producer.geojson` | Two farms of one producer in Brazil (Type I) | Examples, *Type I – geocoordinates list - single producer* |
| `many-producers.geojson` | Four cocoa farms in Angola and Cameroon (Type II) | Examples, *Type II – geocoordinates list - multiple producers* |

## The EU's own slip

The page's Feature example writes the Point's coordinates as `[[-105.029865, 40.622831]]`, a list
holding a pair, where its own Definitions say a Point is one pair of numbers and RFC 7946 agrees. It
is kept as published. The check reports it as `position-not-numbers`, and that is the expected
result, not a fault in Deforest Lens.
