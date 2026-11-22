# Review of PR #42: the lookup's panes, drawing and guide

*Reviewed 2026-11-23 by a fresh Claude session, on `plan/lookup-layout` from `ce4cb7a`. Ids R42- for
this review's own findings; PR42- for the diff reviewer's, kept where they are quoted.*

**Purpose.** Plan 10 changed how the lookup page is laid out and how a plot is drawn, two days
before the presentation. This review checks that what the owner asked for works in a real browser,
looks for what nobody asked about but a person would trip on, and records what was fixed, what the
owner decided and what nobody has checked.

**Summary.**

- The owner's nine points work as the plan describes at 1440 pixels wide, tested by mouse, keyboard
  and an emulated touch phone. The security scans found nothing in scope.
- One real fault was found three ways (code reading, the diff reviewer and the browser): a sidebar
  left folded after a late answer (R42-1). Fixed, with a check. Four smaller faults were fixed too.
- During the review the owner asked for eight layout changes from the pictures (R42-8 to R42-15) and
  chose the tools' names (R42-7). All are built on the PR's branch.
- Two of this review's own findings were wrong (R42-2, R42-3) and are kept below as wrong.

## Findings

Every finding is listed, its verdict included. The pictures are in this folder; the technical detail
is under the table.

| Id | What's wrong | What to do |
| --- | --- | --- |
| R42-1 (sidebar left folded) | Pressing Expand while a lookup is on its way left the sidebar folded once the answer was refused or was a spot, with nothing expanded beside it. | Fixed: the fold now follows the result's state as it is, not as it was when the lookup started. |
| R42-2 (map credit reopening) | Wrong. The credit looked open after a lookup, but only because the map had loaded under 3 seconds before. A check showed MapLibre does not reopen it. | No change. The code added for it was taken out. |
| R42-3 (map cursor) | Wrong. The map does not keep a crosshair under Coordinates: the browser reads no cursor there. | No change. |
| R42-4 (old warning returns) | After drawing a crossing outline and leaving the page, the "Undo a corner" warning came back over an empty map. | Fixed: the warning is cleared with the map. |
| R42-5 (pane stuck sliding) | A result replaced mid-slide could leave the page marked as sliding, so the next result trailed window resizes. | Fixed: a pane that goes away ends its slide. Not reproduced in a browser. |
| R42-6 (Explain stuck) | Older than plan 10 (PR-8): an AI Explain cut off by leaving the page stayed "Asking…" for good, and no other Explain could start. | Fixed: the cut-off turn goes back to its Explain button. Not seen in a browser; it needs a signed-in account. |
| R42-7 (two names per tool) | The hint said Hand, Pointer, Outline and Circle; the tooltips and spoken names said Pan map, Move or reshape, Draw an outline and Drop a circle. | Owner chose the short names: done everywhere. |
| R42-8 (room above the result) | Beside a result, the space above the result's card stayed empty. | Owner's ask: the result's column now starts at the way switch's row. |
| R42-9 (chat inside the result) | The opened chat sat inside the result's card. | Owner's ask: the chat opens as a card of its own under the result's. The button stays at the result's foot. |
| R42-10 (actions stacked) | Show satellite pictures and Print evidence sheet stood one above the other at most widths. | Owner's ask: side by side wherever both keep one line; stacked only in the tablet's narrow result. |
| R42-11 (hint crowding the map) | On a narrow map the four-line drawing hint pushed the map down. | Owner's ask: on a narrow map it folds into "How to draw"; the corner count stays. |
| R42-12 (tablet sidebar) | On a tablet the sidebar took room the map and result needed. | Owner's ask: on a tablet a result folds the sidebar; closing it gives it back. |
| R42-13 (tablet title) | On a tablet the title and sentence took a third of the screen's top. | Owner's ask: beside a result on a tablet the title is one smaller line, the sentence hidden. |
| R42-14 (tools out of line) | The drawing tools wrapped onto two rows and sat out of line with the way switch. | Owner's ask: the tools have a row of their own under the switch, starting at its left edge, with a gap. |
| R42-15 (map that cannot load) | Older than plan 10: when the background map cannot be reached, the map is a blank box with no message, and clicks draw nothing. | Follow-up after the presentation: say the map could not load and offer a retry. |

- **R42-1:** `src/components/Workspace.tsx`. `setExpanded` compared against the `expanded` of the
  render a lookup started in, through `claim` → `setOwner` and `PlotLookup.tsx`'s refusal path, and
  returned before `giveRoomBack()`. Now one effect folds or gives back when `expanded || (tablet &&
  owner)` changes. Seen in the browser before the fix ([picture](r42-1-sidebar-left-folded.webp));
  `scripts/expand-browser.mjs` gained the step. Also found by the diff reviewer as PR42-1.
- **R42-2:** `scripts/credit-browser.mjs` with a lookup step waited 5 seconds for MapLibre to reopen
  the credit and it never did. MapLibre 6.16's `_updateCompact` shows the credit only when the
  control first becomes compact.
- **R42-3:** the canvas's `style.cursor` read `""` under Coordinates after Outline had been chosen.
- **R42-4:** `PlotMap.tsx`, `setRefused(false)` in the map's clean-up (diff reviewer's PR42-2). No
  browser check.
- **R42-5:** `Workspace.tsx`, `if (!slide) setSliding(false)` (PR42-5). No browser check.
- **R42-6:** `PlotChat.tsx`, the `signal.aborted` branch now clears `request.current` and `pending`.
- **R42-7:** `src/lib/wording.ts` `DRAW_OUTLINE`, `DRAW_CIRCLE`, `EDIT_SHAPE`, new `PAN_MAP`; seven
  browser checks updated.
- **R42-8, R42-14:** `LookupWorkspace.module.css`, the desktop grid from 768 up is
  `"head head" "ways pane" "strip pane" "status pane" "map pane"`. The Q22 rule that ran the strip
  over an expanded result's column went, since that column now starts higher.
  [Before at 1280](before-1280-draw-credit-open.webp), [after at 1280](after-1280-draw-chat.webp).
- **R42-9:** `Workspace.tsx` `ResultPane` wraps the result in `.resultCard` and offers `beside`, a
  place under it; `PlotChat.tsx` opens there, and in the phone's sheet foot where there is none.
  `chat-button-browser.mjs` checks the two cards. [Before](before-1440-chat-inside-result.webp).
- **R42-10:** the stacking container query moved from 26rem to 22rem, and the side-by-side rules
  apply from 768.
- **R42-11:** a `drawmap` container on the map; under 30rem from 768 up the long hint is hidden.
- **R42-12, R42-13:** `Workspace.tsx` `TABLET`; the head rules under `(width < 64rem)`.
  [Before at 768](before-768-draw.webp), [after at 768](after-768-draw-chat.webp),
  [after at 1024](after-1024-draw-chat.webp).
- **R42-15:** [picture](map-unreachable.webp), basemap requests blocked in the browser.

## Checked, no action

These were looked at and need nothing now, each with its reason.

- **Security:** the Next.js and Vercel scans found nothing in scope: no route, action, secret,
  header or outside host is added, and nothing breaks the Content-Security-Policy.
- **PR42-4 (double-click timer):** left. The diff reviewer judged it unused; `outline-browser`'s
  double-click step passes with it, and removing it before the presentation buys nothing.
- **PR42-6 (`aria-controls` on the closed chat button):** left, as decided in T9R.
- **PR42-8, PR42-9:** optional, low value; noted for later.
- **PR-9 (phone sheet and sign-in):** the sign-in opens as a window over the result's sheet, which
  is still there when it closes. That reads as intended ([picture](phone-sign-in-over-sheet.webp)).
- **The chat on a phone** opens inside the sheet, as P10D-12 says ([picture](phone-chat-in-sheet.webp)).
- **Palettes and dark mode:** all four palettes in light and dark, with a result and the chat open,
  looked consistent. One Pine and stone dark shot showed a blank map; a recheck with a longer wait
  showed it fine.
- **Keyboard:** Tab reaches every control in order, each with a ring; a mouse press leaves none;
  the map cannot be drawn on by keyboard, as before (Coordinates is the way in for that).
- **The build session's claims:** on `ce4cb7a`, 25 browser checks pass; `palettes` fails at "moss
  light selected link" and `lookup-head` at "drawing tools off centre", as it said.
- **The checks after this review's changes:** `npm test` (332), lint, the type check, the build and
  25 browser checks pass on a local production build of the review's commit. In one long run
  `credit`, `focus-ring` and `icon-align` timed out waiting for the map to appear; each passed when
  run again alone. `palettes` and `lookup-head` still fail as on `main`; `lookup-head` also still
  expects the tools centred.

## Not verified

- A real phone, tablet or mouse, Safari, Firefox and a screen reader: every browser here was
  headless Chrome driven by scripts.
- Anything signed in, so R42-6 and the chat's Explain were never seen.
- That `palettes` and `lookup-head` fail the same way on `main`: taken from the build session.
- R42-4 and R42-5 have no browser check; both are one line.
- The two-row layout's cost to the map's height at 1440 and 1920 for Coordinates and File upload,
  where the form used to share the switch's row: measured (the map is about 45 pixels shorter), not
  shown to the owner.
