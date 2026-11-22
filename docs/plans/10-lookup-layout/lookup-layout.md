# Plan 10: the lookup's panes, drawing and guide

*Written 2026-11-22 from the owner's nine points and answers in the question panel. Approved by the
owner on 2026-11-22, in asking for it to be run unattended. Merged into `main` through PR #42 at
`ac59871` on 2026-11-23, after its review ([`review/review-pr42.md`](review/review-pr42.md)).
**Shipped.** Tasks: [`lookup-layout-tasks.md`](lookup-layout-tasks.md). Nothing here is repeated there.*

**Purpose.** The lookup is where a person draws or gives a plot and reads what the maps say about it.
Today the result, the map and the chat compete for the same room: the chat is always open under the
map, the result pane's close button and scroll bar crowd its content, the satellite pictures are
squeezed, and the drawing tools mix "what the mouse does" with "what shape to draw". A person drawing
for the first time also gets no help on the map itself when they hesitate. This plan gives each part
its own place: the map in the middle, the result on the right, the chat behind a button and stacked
under the result, a half-screen result when more room is wanted, a drawing tool that works the way
map and CAD tools do, and a quiet guide that shows on the map only when someone is stuck.

**Summary.**

- **One layout** (owner, P10D-3): the map in the middle, the result in a pane on the right. The
  Wide map layout and its switch go.
- **The chat starts closed** behind an **"Ask about this plot"** button (owner, P10D-2). Opened, it
  stacks under the result, about 60/40 (P10D-6), on the phone inside the result's sheet (P10D-12).
- **Expand** in the pane's header, or pressing Satellite pictures, widens the result to half the
  screen and folds the sidebar; shrinking opens the sidebar again (P10D-5, P10D-13).
- **Drawing moves onto Terra Draw**, the library that already draws circles (owner, P10D-7): a
  line to the cursor, a highlight when a click would close the shape, double-click or Enter to
  finish, Backspace or Ctrl+Z to undo a corner, snapping to the shape's own corners.
- **Two toggles**: [Hand | Pointer] and [Outline | Circle]; a finished shape goes to Pointer (P10D-8).
- **A ghost cursor** shows the next step on the map after 6 to 8 seconds without a click, and stops
  for a tool once one shape is finished with it (P10D-9, P10D-10).
- **Small fixes**: the footer's i button goes, the map's credit folds itself after 3 seconds
  (P10D-11), and the result pane's layout faults are fixed.
- **Two circle faults** the owner reported the same day: drawing a circle does not work on a phone,
  and on a desktop a circle stays on the map after Clear. Fixed first in the drawing track, so the
  fix ships even if the move onto Terra Draw does not.
- **All before the presentation** on 24 November (owner, P10D-1). That is the plan's main risk:
  see *The order*.

## What the owner decided

The nine points were asked for in chat on 2026-11-22, and the two circle faults reported there the
same day, with Odyss's results page as the picture of
the chat button and its panel. The owner's four screenshots of it are kept in [`odyss/`](odyss/):
[the closed chat and its button](odyss/1-chat-closed-button.webp),
[the empty chat with "Try asking"](odyss/2-chat-empty.webp),
[an answer with its source buttons](odyss/3-chat-answer.webp) and
[a source opened from an answer](odyss/4-chat-source-popup.webp). The answers below were given in the question panel the same day,
after two research briefings (summarised under *Why these choices*). Everything else in the plan is
a proposal.

| Id | Question | The owner's choice |
| --- | --- | --- |
| P10D-1 | When is this built? | All nine points before the presentation. |
| P10D-2 | What is the chat's button called? | "Ask about this plot". Most replies come from code, so the name does not say AI; an AI answer keeps its AI-generated label. |
| P10D-3 | What happens to the Wide map layout? | Dropped. One layout, and the layout switch goes. |
| P10D-4 | How much of Odyss's chat panel is copied? | The button, a header with a close button, an empty screen with one or two "Try asking" questions, and the typing box. No history, new chat or usage bar. |
| P10D-5 | After Expand is undone, what does the sidebar do? | It opens again, unless the person had folded it before. |
| P10D-6 | How do the result and the chat share the right column? | About 60/40, the result on top, each scrolling on its own; the typing box stays in view. |
| P10D-7 | Which mouse-controls option? | B: the outline tool moves onto Terra Draw, with option A's polish. |
| P10D-8 | Which tool does a finished shape switch to? | Pointer, so it can be reshaped at once. |
| P10D-9 | Which guidance option? | B: a see-through ghost cursor on the map for each step. |
| P10D-10 | When does the guide show and stop? | After 6 seconds without a click before the first corner, 8 between corners; moving or zooming the map restarts the wait. It stops for a tool once one shape is finished with it, for the rest of the visit. |
| P10D-11 | How long is the map's credit open? | 3 seconds after the map loads, or until the first drag. |
| P10D-12 | Does the phone change? | The chat starts closed there too, behind the same button, inside the result's sheet. Expand is desktop only. |
| P10D-13 | Where is Expand? | A glyph beside the result's close button. Pressing Satellite pictures expands the pane too. |

## The shape

The page becomes three columns on a desktop: the sidebar, the map, and a right column that holds
the result and, below it when opened, the chat. Every other change hangs off that.

- **The right column.** `Workspace.tsx`'s grid keeps one desktop arrangement: `map` in the middle,
  `pane` on the right, and `chat` under `pane` in the same column. The Wide map rows,
  `data-lookup-view`, `VIEWS` and its switch go from `Workspace.tsx` and `LookupWorkspace.module.css`.
- **The chat.** `PlotChat.tsx` renders nothing but a button until it is opened. The button sits at
  the foot of the result pane, as Odyss's "Chat with Odyss" sits beside its download and save. The
  open panel has a header (title, close), the empty screen with suggestions, the conversation and
  the typing box. Closing it keeps the conversation while the plot stays open, as today.
- **Expand.** A state in `Workspace.tsx`, `expanded`, set by the pane's Expand glyph and by
  Satellite pictures. Expanded, the right column takes half the page's width. The sidebar's fold
  state lives in `Rail.tsx` today, out of reach; it moves to a small shared store, so Expand can
  fold it and shrinking can put back whatever it was before.
- **Drawing.** `PlotMap.tsx`'s own click handler and its `draft` layers give way to Terra Draw's
  polygon mode. The corner count, Finish boundary, Undo and the reopen after finishing read from
  Terra Draw instead of `PlotLookup.tsx`'s own corner list, so outline, circle and reshape run
  through one engine (one way to do each thing). The map's double-click zoom is off while an
  outline is open, so a double-click finishes rather than zooming in.
- **The toolbar.** Two switches in the strip: [Hand | Pointer] for what the mouse does to the map
  and what is on it, and [Outline | Circle] for what the next click draws. One tool is chosen across
  both; picking a shape clears the first switch, and finishing a shape chooses Pointer. Undo and
  Clear stay after them.
- **The guide.** One small overlay over the map, `aria-hidden` and letting every click through,
  placed with the map's own projection. It plays one step under 5 seconds, fades, and leaves a line
  of text; the same words go once to the page's hidden status line for screen readers. Under
  reduced motion it is a still picture. Its waits reuse the elapsed-time pattern in `Waiting.tsx`.
- **The circle faults.** Their causes are not known yet. On a phone the circle tool is Terra
  Draw's `click-move` circle, which grows with the pointer's movement between two clicks, and a
  finger sends no movement between two taps; that is a guess to test, not a finding. Clear calls
  Terra Draw's `clear()`; why a circle survives it is not looked at.
- **The small fixes.** `AppFooter.tsx` loses its `Note`. `PlotMap.tsx` folds the attribution 3
  seconds after load, unless the person opened it again themselves. The result pane's faults are
  listed with pictures in task 1 before any is fixed.

## Why these choices

Two research briefings were run on 2026-11-22 and their claims about the code were checked against
the source before the owner was asked.

- **Mouse controls.** Map tools (QGIS, ArcGIS, Google My Maps, Felt, Mapbox GL Draw, Leaflet-Geoman)
  and CAD and design tools (SolidWorks, Fusion 360, Illustrator, Figma) agree on most of it: a click
  adds a corner, a drag moves the map, a shape is finished by clicking its first corner, a
  double-click or Enter, and Backspace or Ctrl+Z removes the last corner. Right-click to finish is
  QGIS and SolidWorks only, and does not exist on a touch screen, so it is left out. A drag already
  pans while drawing here, so the hand tool's real job is a rest state where a click starts nothing.
  Terra Draw 1.39, already installed, draws the line to the cursor, highlights the closing corner,
  takes Escape and Enter, offers snapping and undo as methods, and needs no new package.
- **Guidance.** Up-front tutorials did not raise success and made apps feel harder (Nielsen Norman
  Group), and coach-mark overlays that block the screen are near an anti-pattern. Map tools mostly
  show fixed text. Apple's AR coaching overlay is the nearest model: an animation that appears when
  someone is stuck and leaves once the goal is met. WCAG 2.2.2 asks that motion starting by itself
  stop within 5 seconds, which sets the length of each play. No tour library fits a point on a map,
  so the guide is a few lines of SVG and CSS.

The sources are listed in the [research notes](research.md).

## The order

Two tracks that touch different files, with the small fixes first, and the checks last.

1. **The small fixes and the record** (tasks 1 to 3): the footer, the credit, and pictures of the
   pane's faults. Quick, and the pictures are what task 11 is checked against.
2. **The drawing track** (tasks 4 to 7): the two circle faults first, as a fix of their own; then
   Terra Draw, because the toggles and the guide both read its state; then the toggles; then the
   guide.
3. **The panes track** (tasks 8 to 11): one layout first, because the chat, Expand and the pane's
   fixes all sit in it; then the chat; then Expand; then the pane's faults, last, since the three
   before it move the pane.
4. **Checks, reviews and the pull request** (task 12).

The two tracks can run in separate sessions on their own task branches. The risk is time: moving the
outline onto Terra Draw rewrites the lookup's drawing state two days before the presentation, and
the browser checks that draw (`map-browser`, `shell-browser`, `rail-return-browser`,
`lookup-views-browser`) need redoing. If the drawing track is not checked by the morning of the
presentation, it stays on its branch and the panes track ships alone.

## Deliberately not in this plan

- **Chat history, a new-chat button and a usage bar** (P10D-4). The chat lasts while the plot is
  open, and code's replies spend no allowance.
- **A draggable line between the result and the chat** (P10D-6).
- **Option C's precision aids**: Shift for 90° or 45° sides, snapping to a pasted file's corners, a
  live side length and area beside the cursor. The live area would have to match the server's
  figure, and code computes every number.
- **Guidance option C**, a replay of a made-up plot. A fake plot on a real place could be taken for
  real data, and it covers the spot the person is looking for.
- **A tour library** (Driver.js, Shepherd, Intro.js). They highlight page elements, not a point on a
  map, and would be a new dependency.
- **Right-click to finish an outline.** Unfamiliar outside QGIS and SolidWorks, absent on touch
  screens, and the browser's own menu fights it.
- **Expand on a phone** (P10D-12). There is no sidebar to fold, and the sheet already takes the
  screen.
- **The unused `.hint` style** in `LookupWorkspace.module.css`. Named, not removed here.

## Open questions

- **OpenStreetMap's credit rule.** The question put to the owner said OpenStreetMap asks for its
  credit to be visible when the map first shows. That was said from memory and not checked against
  the OSM Foundation's attribution guidelines; task 3 checks it before folding after 3 seconds.
- **The chat button's colours.** Odyss's is a blue-to-orange gradient. Whether Deforest Lens's uses
  the logo's rose-to-sage wash, the main button's aubergine and berry, or something else in each
  palette is not asked. Task 8 asks it in chat with pictures.
- **The chat beside an expanded result.** Whether the open chat widens with the result or closes
  while it is expanded was not asked.
- **What snapping snaps to.** The plan assumes the shape's own corners only. Not asked.
- **Whether the guide points at "Look up" once a shape is finished.** Not asked; the plan's guide
  stops at finishing.
- **The hand tool when no shape exists.** It stays, as the owner's toggle asks, though a drag
  already pans under every tool.
