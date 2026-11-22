# Plan 10: research notes

*Written 2026-11-22 from two research briefings run for [plan 10](lookup-layout.md).*

**Purpose.** The owner asked for research on how mouse controls work when drawing on a map, and on
how apps guide a person with see-through animations when they hesitate. This page keeps what was
found and where, so the plan's choices can be traced to their sources.

**Summary.**

- Map, CAD and design tools mostly agree: a click adds a corner, a drag moves the view, a shape is
  finished by clicking its first corner, a double-click or Enter, and Backspace or Ctrl+Z removes a
  corner. The owner chose to move the outline onto Terra Draw (P10D-7).
- Help shown only when someone hesitates beats an up-front tour; motion that starts by itself must
  stop within 5 seconds. The owner chose a ghost cursor (P10D-9).
- What the briefings could not confirm is listed at the end of each section.

## Mouse controls

How each tool family draws, as the briefing found it.

| Tools | Add a corner | Finish | Undo and edit |
| --- | --- | --- | --- |
| QGIS | Left-click; pan and zoom work without leaving the tool | Right-click | Backspace or Delete removes the last corner; a midpoint inserts one; snapping by the S key |
| ArcGIS JS Sketch | Click; Space and drag pans while drawing | Double-click, the first corner, or Enter | Z undo, R redo; right-click deletes a corner; Ctrl toggles snapping |
| Azure Maps | Click, freehand or hybrid | Double-click the last corner, the first corner, or C; Esc cancels | Delete or Backspace removes a shape |
| Google My Maps | Click; hold and drag pans | Double-click, or close the shape | Not documented |
| Mapbox GL Draw, geojson.io | Click | Double-click the last corner, or Enter | A midpoint inserts a corner; Backspace or Delete removes one |
| Felt | Click | Enter, or the first corner | Shift snaps a side to 45° steps |
| Leaflet-Geoman | Click | Set by `finishOn`, or the first corner | Right-click removes a corner |
| SolidWorks sketch | Click-click draws a chain; press-drag-release one line | Double-click, or right-click then End chain; Esc drops the tool | — |
| Fusion 360 | Click-click chain | Double-click the end point; Esc, Enter or the tick | Middle mouse pans |
| Illustrator Pen | Click a corner, drag a curve; Shift fixes the angle | Hover the first point shows "click to close"; Space pans for a moment | + and − cursors add and delete points |
| Figma Pen | Click a point, drag a curve | Double-click or Enter opens point editing | — |

What the installed Terra Draw 1.39 offers, read from its type files and bundled code: a line to the
cursor, styled closing points, Escape to cancel and Enter to finish by default, `undo()` and
`redo()` as methods with no key bound, snapping to coordinates, lines, features and angles,
`editable` corners while drawing, and a circle mode with `click-move`, `click-drag` or both.

**Not confirmed:** double-click on today's map (thought to add two corners and zoom in, not tried);
Terra Draw closing on its last corner; Figma's close keys, Illustrator's Shift steps, Mapbox GL
Draw's Escape, Felt's undo, SolidWorks' inference lines and pan keys, QGIS 3's pan keys; Miro was
not researched.

## Guidance when a person hesitates

| Finding | What it means here |
| --- | --- |
| Games flash a suggested move after "a couple of seconds" idle; no vendor publishes a number | The waits are Deforest Lens's own, and easy to tune |
| Microsoft's hand coach waits, plays a set number of times, fades in 0.5 seconds, and waits again | The guide plays, fades, and comes back only after another full wait |
| Up-front tutorials did not raise success (91% with, 94% without) and made apps feel harder (Nielsen Norman Group) | No tour; help only on hesitation |
| Coach-mark overlays block the screen and are near an anti-pattern | The guide lets every click through |
| Driver.js, Shepherd and Intro.js highlight page elements; none handles a point on a map | No new dependency |
| Map tools (Google My Maps, ArcGIS, Strava, Azure Maps) show fixed text; ArcGIS's cursor tooltip is off by default | An animated guide goes beyond them |
| Apple's AR coaching overlay appears when someone is stuck and hides once the goal is met | The nearest model |
| WCAG 2.2.2: motion that starts by itself and lasts over 5 seconds needs a way to stop it | Each play ends within 5 seconds |
| `prefers-reduced-motion` is widely supported; the site already shortens every animation under it | Under reduced motion the guide is a still picture, designed as one |
| People pan to find their farm before drawing (read from the code, not a source) | Moving the map restarts the wait |

**Not confirmed:** any published idle threshold; the hint wording of Google Maps, Felt, Figma,
Canva, Procreate, Apple Maps and geojson.io; the Nielsen Norman Group article on coach marks, which
could not be opened; Shepherd's and Intro.js's licences, on which sources disagree.

## Sources

Mouse controls:

- https://help.solidworks.com/2017/English/SolidWorks/sldworks/c_Sketch_Modes.htm
- https://help.autodesk.com/cloudhelp/ENU/Fusion-Sketch/files/SKT-CREATE-LINES.htm
- https://www.autodesk.com/shortcuts/fusion-360
- https://forum.onshape.com/discussion/2215/can-i-escape-the-current-line-without-escaping-the-entire-line-function
- https://docs.qgis.org/latest/en/docs/user_manual/working_with_vector/editing_geometry_attributes.html
- https://developers.arcgis.com/javascript/latest/references/core/widgets/Sketch/
- https://learn.microsoft.com/en-us/azure/azure-maps/drawing-tools-interactions-keyboard-shortcuts
- https://support.google.com/mymaps/answer/3433053
- https://github.com/mapbox/gl-draw
- https://help.felt.com/annotations/draw-on-the-map.md
- https://help.felt.com/getting-started/keyboard-shortcuts
- https://github.com/geoman-io/leaflet-geoman
- https://github.com/JamesLMilner/terra-draw/blob/main/guides/4.MODES.md
- https://helpx.adobe.com/illustrator/desktop/draw-shapes-and-paths/draw-shapes/preview-paths-drawn.html
- https://help.figma.com/hc/en-us/articles/360040450213

Guidance:

- https://www.gameskinny.com/?p=5491
- https://microsoft.github.io/MixedRealityToolkit-Unity/version/releases/2.3.0/Assets/MixedRealityToolkit.SDK/Experimental/HandCoach/README_HandCoach.html
- https://www.nngroup.com/articles/mobile-tutorials/
- https://www.nngroup.com/articles/onboarding-tutorials/
- https://ui-patterns.com/patterns/coachmarks
- https://developer.apple.com/documentation/arkit/arcoachingoverlayview
- https://developers.arcgis.com/javascript/latest/references/core/views/interactive/sketch/SketchTooltipOptions/
- https://support.strava.com/hc/en-us/articles/216918387
- https://maplibre.org/maplibre-gl-js/docs/examples/draw-geometries-with-terra-draw/
- https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide
- https://web.dev/prefers-reduced-motion
