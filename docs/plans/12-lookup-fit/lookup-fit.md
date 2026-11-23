# Plan 12: a lookup that fits

*Written 2026-11-23. Tasks: [lookup-fit-tasks.md](lookup-fit-tasks.md). Nothing here is repeated there. Built on 2026-11-23 after the owner's go, all ten tasks and an eleventh the owner added (the start page nearer the middle); reviewed, and **shipped**: merged into `main` through PR #55 on 2026-11-24. Answers given while it was built are in the task list's notes.*

**Purpose.** After plan 11, the owner used the lookup and found it still asks too much of a person:
the start page's help line runs wider than the box it explains, Swap does nothing, the map's
buttons glare white in dark mode or fade when pointed at, the input row beside a result is cramped,
and the result needs scrolling before anything has been asked of it. A person should see the whole
result at once on a laptop, with its actions in one row, and only scroll to what they asked for.

**Summary.**

- Thirteen points from the owner on 2026-11-23, with seven screenshots, become ten tasks: three on
  the start page and the input row, two on the map, four on the result, and one to review and
  deliver.
- The result fits a 1366×768 window without a scroll bar until Satellite pictures or Summarise is
  pressed; then the page scrolls itself to what appeared (owner, P12D-3).
- One row of result actions: Satellite pictures (the main button) and Summarise with icon and word,
  Print and Save as icons. The chat appears only after a summary (owner, P12D-2), which reverses
  the PR #50 review's M2.
- Every window's title sits on the same line as its corner buttons, as the chat's already does.

## The owner's points

The owner's words, shortened; the screenshots are in the chat of 2026-11-23, not in the repo.

| ID | Point | Where it lands |
| --- | --- | --- |
| P12-1 | The help line under the method switch should be wider than the switch but narrower than the box, wrapped to fit | Task 1 |
| P12-2 | Swap does not work | Task 2 |
| P12-3 | The JRC forest cover button turns see-through | Task 3 |
| P12-4 | The zoom buttons and zoom bar are not made for dark mode | Task 3 |
| P12-5 | Beside a result, the coordinates box is too small: wider, two lines high, the radius on its right, Swap and Look up under the radius; the same for the file box | Task 5 |
| P12-6 | The map credit's i button belongs in the corner, and the credit's size should leave room for the map's other controls | Task 3 |
| P12-7 | No scroll bar on the result by default; scrolling comes only with Satellite pictures or Summarise | Task 8 |
| P12-8 | Scroll to the pictures or the summary when their button is pressed | Task 9 |
| P12-9 | Drop the outer panel of the drawing bar | Task 4 |
| P12-10 | Check every i button and explanation on the result and cut what is said twice | Task 8 |
| P12-11 | Satellite pictures, Print, Save and the chat in one row, with icons and fewer words | Task 7 |
| P12-12 | The result's title "Plot evidence" on the same line as its corner buttons, and the same in every other window | Task 6 |
| P12-13 | The map credit's i button made for dark mode too | Task 3 |

## What the owner decided

Asked in the question panel on 2026-11-23. Where an answer went beyond the options offered, its
words are kept.

| ID | Decision |
| --- | --- |
| P12D-1 | The drawing bar loses its outer panel. Outline and Circle keep their own small box; Undo, Clear and the i each need a backing of their own to stay readable over the map. |
| P12D-2 | "Satellite images, Summarize both should have icons, no need of chat more by default, chat more should only come after summarize is clicked, save and print should only have icons. All these buttons should be secondary button style while satellite images button should be primary button style." |
| P12D-3 | The result fits without a scroll bar from a 1366×768 window up. Smaller windows scroll as now. |
| P12D-4 | Asked whether a signed-out person, or one out of AI allowance, may still reach the chat: "summarize should work only after sign in". Read here as: the chat waits for a summary, so a signed-out person has none. What happens when the allowance is used up or a summary fails was not answered (open question 1). |

## The shape

The work is mostly where things sit and what colour they are; little logic changes. The two pieces
with behaviour are Swap, which is broken and has to be found before it is fixed, and the action row,
whose chat button moves behind Summarise.

### The start page and the input row

The help line (`.help` in `LookupWorkspace.module.css`) already balances its lines but has no width
limit, so it spans the page. It gets a maximum width between the switch's and the box's, and stays
centred.

Swap's code reads correctly on paper: `readPlace(text, radius, swap)` in `read-place.ts` turns the
pairs when `swap` is set, and `PlotLookup.tsx` passes it through to the lookup. So the fault is
somewhere the code does not show, such as the press not reaching the button, the state not
surviving a render, or the map not showing the swapped place. Task 2 reproduces it in a browser
check first and fixes it at the cause, wherever every caller passes through.

Beside a result the form is one row today (`form.area-strip`, `flex-wrap: nowrap`), so the
coordinates box shrinks to a line. It becomes two columns: the box, two lines high and taking the
spare width; on its right, the radius on top and Swap and Look up under it. For a file there is no
radius, so Choose file and Look up sit in the right column at the box's bottom edge, matching where
the coordinates' buttons sit. The start page's card is not changed.

### The map's controls

Three faults share a cause: MapLibre's own stylesheet loads after the app's and wins.

- **The forest button fades on hover.** It sits inside a `maplibregl-ctrl` box, and MapLibre's
  `.maplibregl-ctrl button:not(:disabled):hover` sets a 5% black background over the button's own
  `bg-surface`. The locate button sits in the same box. Likely, not yet seen in a browser.
- **The zoom buttons, the zoom bar and the credit are white in dark mode.** `.maplibregl-ctrl-group`
  and the compact credit are hard-coded white, and the plus, minus and i are black pictures drawn
  as backgrounds, so they do not follow the palette.
- **The credit's i moves.** Opened, the credit grows across the map's width and the i rides with
  it; over the drawing bar it is pushed up 4.5rem (`LookupWorkspace.module.css`, near the end).

The fix is one set of rules in `globals.css` that gives MapLibre's controls the app's surface,
edge, hover and ink colours in every palette and mode, and draws their icons in the ink colour, so
any later MapLibre control follows too. The credit's i stays in the bottom-right corner; the opened
credit grows leftwards from it and stops short of the drawing bar and the zoom column, wrapping
onto more lines instead.

The drawing bar loses its outer panel (P12D-1). Without it, Undo, Clear and the i would sit on bare
map, so each gets a small backing of the same surface as the Outline and Circle box. The bar's
click-through guard, which stops a press on it from placing a corner, has to stay on each piece.

### The result

The result card has a row of corner buttons (`PaneBody` in `Workspace.tsx`), then a scrolling
body, then a footer with Summarise, the chat and Save. Satellite pictures and Print are inside the
scrolling body, at the bottom. Its title, "Plot evidence", is in the body under the buttons
(`summaryStrip` in `PlotLookup.tsx`), and the plot's size is said twice: in the title strip and in
the line under it.

- **Titles in the corner row.** `PaneBody` takes a title and draws it at the row's left, as the
  chat's header already does. Every window that uses it follows: the plot result, the spot result,
  a saved plot, and the phone sheets. The minimised card's title already sits there and becomes
  the same element.
- **One action row.** Satellite pictures and Print move out of the body into the footer.
  Satellite pictures is the main (filled) button with its icon and word; Summarise is a second
  button with an icon and its word; Print and Save are icons with a tooltip. The chat button goes
  until a summary exists, when Summarise turns into Chat more, as it does today (P12D-2). Print
  loses the gradient it wears on a desktop.
- **Fits without scrolling.** With the title and actions out of the body, what is left is the
  plot's name and size, two figure boxes and the yearly loss table. Task 8 measures the result at
  1366×768 and lists every sentence and i button with what it repeats, for the owner to approve
  before anything is cut: each map's explanation, for instance, is in its sentence and again in
  its i. The wording is careful (loss is not deforestation; no legal conclusion), so a cut is the
  owner's, not the session's.
- **Scroll to what appeared.** When the pictures or the summary arrive, the result's body scrolls
  them into view; under reduced motion it jumps. Focus stays on the pressed button.

## The order

Tasks 1 to 6 touch separate parts and can run in any order, side by side, each in its own worktree.
Tasks 3 and 4 both edit `LookupWorkspace.module.css` near the drawing bar, so they run one after
the other. Task 7 builds on task 6's header. Task 8 measures the result only once tasks 6 and 7
have taken the title and the buttons out of its body; measuring earlier would cut text that did
not need cutting. Task 9 scrolls to what task 7's buttons show. Task 10 reviews it all together.

## Deliberately not in this plan

- **The start page's card.** The owner's point 5 is about the row beside a result.
- **Phones.** The phone sheet keeps its layout; the new header and row apply there, but nothing is
  designed for a phone, and fitting without scrolling is for 1366×768 and larger.
- **New wording for the maps.** Task 8 removes repeats; it does not rewrite what a map says.
- **The country result page.** It is a page, not a window with corner buttons.
- **A new icon set or dependency.** The icons come from `icons.tsx`; a missing one is drawn there.

## Open questions

1. **When Summarise cannot run.** The chat now waits for a summary (P12D-2, P12D-4). If the day's AI
   allowance is used up, or the summary fails, a signed-in person cannot reach the chat, although
   the chat itself uses no AI. Today a failed summary offers to try again. Unsettled.
2. **The file box's right column.** P12-5 says "same for choose file mode". Choose file and Look up
   at the box's bottom edge is this plan's reading, to be shown to the owner in task 5.
3. **Which repeats go.** Task 8 brings the list; the owner chooses.
4. **Swap's cause.** Unknown until task 2 reproduces it.
