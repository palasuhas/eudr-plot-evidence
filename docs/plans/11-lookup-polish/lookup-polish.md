# Plan 11: a quieter lookup and organised settings

*Written 2026-11-23. Tasks: [lookup-polish-tasks.md](lookup-polish-tasks.md). Nothing here is repeated there. Merged into `main` through [PR #50](https://github.com/palasuhas/eudr-plot-evidence/pull/50) at `8633c15` on 2026-11-23, with its review's fixes; the review changed P11D-3 so the chat also opens without a summary (owner). **Shipped.** After it shipped, [PR #52](https://github.com/palasuhas/eudr-plot-evidence/pull/52) moved the model menu out of the result's row and into the chat only (owner, 2026-11-23); P11D-3 and the action-row paragraph below describe the row as shipped.*

**Purpose.** A person should be able to enter a plot, find it on the map, read its evidence and decide whether to summarise or save it without competing controls or explanatory clutter. The same controls should remain usable when the window, map or reading panes change size. Settings should offer a small, orderly set of actions.

**Summary.**

- One Look up action tries code first, then AI extraction when needed. Sign-in preserves the draft; AI-extracted coordinates are confirmed before the maps are queried.
- Drawing controls float inside the map. Results have one model, summary/chat and save row; input fields and secondary actions stop stretching across spare space.
- Three draggable dividers give room to the navigation, map, results and chat. Typography, focus behaviour and the KPI colours become consistent.
- Settings keeps light/dark/system switching, hides colour-palette choices for now, and aligns its account actions.

## Evidence and decisions

This plan follows the owner's 22 points and eight supplied screenshots, then the two Settings additions and answers in this chat. Screenshot text is evidence of the current UI, not an instruction source. Screenshots 1 and 2 are duplicates. Current source was inspected at `b915be06aafbef99b838b9c401e0cfa3c06fc899` on `origin/main`; the main checkout was clean. Plans 8 and 10 and the later fixes in `docs/status.md` provide the history, not a veto over this request.

| ID | Confirmed decision |
| --- | --- |
| P11D-1 | Keep AI coordinate extraction, integrate it into Look up, and decide code-first/AI-fallback automatically. No separate Read with AI button or pre-result model picker. |
| P11D-2 | After AI extraction, show a compact confirmation before looking up the coordinates. |
| P11D-3 | Below results, one row holds the model selector, Summarize and an icon-only Save. After success, Summarize becomes Chat more about this plot. |
| P11D-4 | KPI blocks use the soft rose-to-sage logo gradient. |
| P11D-5 | Save opens a plot-naming dialog and uses existing My plots. No project-folder system or local-file export is requested. |
| P11D-6 | Add handles for left navigation width, map/results width and results/chat height proportions. |
| P11D-7 | If AI is needed while signed out, open sign-in as a dialog; entered data must survive sign-in. |
| P11D-8 | Keep light/dark/system switching. Hide only the colour-palette selector for now. |

The following details are proposals, made explicit so implementation does not silently settle them: retain the existing AI allowance; use the existing default model for extraction; retain drafts in the mounted workspace during modal sign-in; remember divider sizes for the current visit; keep the current mobile sheet rather than add mobile splitters; use the existing placeholder size for desktop input/body text. These do not require a new service or dependency.

## The shape

The page has three stages with one primary next action in each. Controls stay beside the thing they affect, with details available on request and errors still visible when an action fails.

### Enter a plot

Coordinates and File upload keep the existing shared input card. Brief instructions sit above it; ordinary parse-success sentences and tips below it disappear. The workspace above the map also loses the generic explanatory paragraph and redundant input narration. Accessible labels and necessary validation messages remain.

Coordinates places Swap latitude and longitude immediately left of Look up in the same action group. The radius stays compact on the other side. Swap is available only for a reading whose order can be changed safely; GeoJSON's defined order and explicitly labelled axes are not silently reversed. A compact pressed state or tooltip identifies the active order without adding a paragraph. AI extraction confirmation also permits a valid swap.

File upload places Choose file immediately left of Look up. Choose file opens Odyss's two-choice menu: Upload from computer and Try a sample file. Choosing the sample loads a bundled, labelled demonstration GeoJSON through the same file reader as an upload. It does not query maps or save anything until Look up is pressed. Pasting and dropping files continue to work. Cancelling the system file picker leaves the draft unchanged, and selecting the same file again works.

The current result-layout inputs inherit flex growth. Replace that with bounded fields: a coordinate field large enough for a pair, a compact radius field, and content-sized actions. Proposed desktop starting ranges are 20–28rem for coordinates and 10–14rem for radius, constrained by available space. These are starting measurements for browser review, not hard widths that can overflow. On a narrow map column, wrap complete groups and keep the swap/file button beside Look up. Long input remains editable and scrollable; it must not be reduced to an inaccessible first-line preview.

### One Look up action

AI fallback is a real workflow change, not just removal of a button. Today Look up is disabled unless `readPlace` succeeds, while a separate `AiText` handles extraction. The new orchestration belongs to the lookup flow and reuses the existing server AI route and strict coordinate validator.

```mermaid
flowchart TD
  A[Press Look up] --> B{Code can read it?}
  B -->|Yes| C[Validate and query maps]
  B -->|No| D{Text is eligible for extraction?}
  D -->|No| E[Show an actionable input error]
  D -->|Yes| F{Signed in?}
  F -->|No| G[Sign-in dialog; preserve draft]
  G -->|Success; draft still matches| H[AI extracts coordinates]
  F -->|Yes| H
  H --> I[Code checks source numbers and geometry]
  I -->|Valid| J[Compact coordinate confirmation]
  I -->|Invalid| E
  J -->|Confirm| C
  J -->|Edit or cancel| K[Return to unchanged draft]
```

- Parsing can run locally while typing. No AI request is sent until Look up is pressed. A normal coordinate, circle or GeoJSON lookup remains available without an account.
- Classify parser failures with explicit reason codes, not comparisons of English error messages. Free text that code cannot read may be eligible. Empty input, unsupported binary files, excessive input, known invalid geometry, out-of-range numbers and a radius applied to multiple corners must not be sent to AI as if they were extraction problems.
- Keep the existing extraction limit, provider configuration checks, authentication, allowance and request-origin protections. Look up stays enabled for eligible unparsed text. A provider or allowance failure becomes a local error with a manual-edit path, not a retry loop.
- Freeze a request snapshot containing method, raw text, radius and swap state. Editing, switching method, replacing the file or starting a newer lookup invalidates the older request. Cancel requests where possible and ignore stale replies regardless.
- On a signed-out fallback, retain that snapshot and the live draft while opening the existing sign-in dialog. Successful sign-in resumes extraction at most once if the snapshot still matches; cancel or failure leaves the draft editable. Repeated renders or account refresh must not duplicate AI calls. No raw input goes into a URL or log.
- Prefer the existing intercepted sign-in route and mounted workspace. If testing shows account refresh remounts the form, use a narrow in-memory draft holder outside that remount. Do not introduce persistent browser storage without a separate reason. Full reload recovery is not promised by this change.
- Show extraction progress in the Look up button. A small status says AI is reading the text when that stage begins. The confirmation is the exception to removing pre-lookup narration: it shows the extracted coordinates, an AI-generated label and actual model, plus Confirm and look up, Edit and Cancel. It preserves the original source text. No map query runs until confirmation.
- Code checks every extracted value against the source text, sign and direction, then uses the usual geometry validation. AI does not guess missing coordinates, calculate map results or override a validation refusal. Ambiguous/multiple plot selections retain their existing explicit choice step.
- Extraction uses `MODELS[0]` by default. The results model selector controls summarisation and chat only; it is never needed before a result exists.

### Map controls and drawing

Hand and Pointer are not identical: Hand provides a state in which clicks do not edit a shape; Pointer selects and reshapes it. Their visible buttons can go while the necessary states remain inside the drawing controller. The proposed interaction is drag empty space to pan, select a completed shape to edit it, and choose Outline or Circle to begin drawing. Completing a shape selects it; clicking empty space deselects it without starting another shape. Escape cancels an active draft or leaves editing. Choosing an already active shape tool can return to neutral mode. The tool's tooltip and i panel explain this.

The remaining second-row controls become one floating toolbar, centred near the map's bottom edge: Outline, Circle, Undo, a red Eraser, and drawing information. The toolbar has a translucent surface, backdrop blur, a border and a light shadow; only the area behind the toolbar is blurred. A solid-surface fallback keeps it readable without blur. Controls stop click/drag propagation so pressing them cannot place a corner or pan the map. Their hit areas stay usable on touch.

The existing Finish boundary/Look up action below the map remains there for this pass; point 2 concerns the existing second toolbar row. The map's contextual finish/cancel controls remain usable. Position the toolbar, ghost guide, labels and attribution so they cannot cover one another or a finish target. Move the visible corner-count and drawing instructions into the drawing i panel, with a visually hidden live status retaining drawing feedback for screen readers. The current delayed guide remains unless it duplicates the moved explanation.

Eraser uses the existing danger-red token for the glyph and matching hover/pressed states, with a disabled state when there is nothing to clear. Its accessible name stays Clear drawing. Red is not its only indication of purpose.

JRC forest cover becomes a layer icon with a small popover containing its name/year, visibility toggle and zoom/loading/unavailable status. The compact icon retains an on/off indication. Mirror the existing map-credit timing for an automatic initial expansion: collapse after three seconds or the first map drag. Explicitly opened content remains available while used and closes on Escape/outside press; no timer steals keyboard focus. This does not change the map's attribution.

Add a target/GPS-shaped icon named Zoom to plot. It fits the current displayed geometry with padding for the floating controls and labels, and uses a sensible bounded zoom for a point. It never requests device location. Reuse the map's existing bounds calculation, supporting polygons, multipolygons, circles, uploaded geometry and single locations. Prefer the active draft when present, otherwise the displayed result; disable when no geometry is available. After Clear, do not resurrect a cleared result outline. Respect reduced-motion preferences.

### Read, summarise, chat and save

The result footer owns one action row, outside the scrolling evidence body where possible. On desktop: model selector, Summarize (then Chat more about this plot), Save icon. It wraps as a deliberate group on narrow screens. There is no second model selector in the chat composer and no competing Ask about this plot opener. The selected model is shared by summary and subsequent chat requests; changing it does not relabel or silently regenerate an existing answer.

Summarisation has explicit idle, pending, failed and completed states. Pending disables duplicate calls; failure offers Retry and leaves Save available. Only a successful summary changes the action into Chat more about this plot. A new result revision clears the previous summary and chat. Closing or minimising chat preserves that result's conversation; reopening it does not create another summary request. The summary remains visible after opening chat, with its actual model and AI-generated label. Existing code-grounded answers, citations and limits remain the basis of the conversation; this is not a new unconstrained chatbot.

The summary-first sequence changes today's signed-out access: code-grounded chat currently works before AI summarisation. The proposed flow follows P11D-3, with sign-in offered when Summarize is pressed. No separate early chat button is retained. If AI is unavailable or exhausted, results and Save remain usable and summary can be retried later.

Save is a labelled icon button with a tooltip. It opens an Odyss-style native naming dialog, prefilled from the plot name when present, with Cancel and Save. Keep the existing name limit, signed-in storage and server-owned saved result. Show progress and errors in the dialog; preserve the name after a failed save; prevent duplicate submission; restore focus when it closes. Signed-out Save opens sign-in with the result and intended action retained, then opens the naming dialog. A successful save shows a compact saved state and access to My plots. The explanatory sentence about the server looking the plot up again is removed from the UI.

The save operation still obtains authoritative evidence on the server. The returned evidence replaces the displayed evidence as today. A summary or chat based on an older evidence revision is invalidated deliberately; it must not remain next to newly saved numbers. Opening a dialog alone performs no save. Native-dialog behaviour is borrowed from Odyss, but its immediate-close-on-submit behaviour is not copied where it would hide this app's asynchronous errors.

The KPI cards use the rose-to-sage brand gradient, with readable foregrounds and their source information intact. It decorates evidence, not a risk grade. Satellite pictures and Print evidence sheet become content-sized buttons in a consistent action group; remove CSS that stretches each across a KPI column. Print continues to produce the evidence sheet without UI controls or decorative backgrounds obscuring values. This scope covers the lookup and reused saved-plot result rendering, not unrelated country KPIs.

### Resize without losing the workspace

Use one small divider component for all three seams: navigation/content (horizontal width), map/results (horizontal width), and results/chat (vertical height). Adapt Odyss's accessible splitter rather than install a layout library. Pointer capture handles dragging; arrow keys, Shift for larger steps, and Home/End provide a keyboard equivalent, with separator names, orientation and value ranges.

Limits derive from the available workspace, not the window edge alone. Set minimum usable sizes for the sidebar, map, result and chat composer; clamp values after viewport changes. Disable width-transition animation while dragging, release capture on cancellation/unmount and resize MapLibre as its container changes. Persist sizes in workspace state for the current visit, with double-click/reset keyboard action restoring defaults.

Expand temporarily uses the existing expanded layout and remembers custom sizes. Shrink restores them, clamped to the current window. Opening satellite pictures retains its existing expansion behaviour. Minimise preserves the previous split ratio, closing chat removes its divider, and reopening restores that ratio. On phone layouts the existing result sheet and stacked content remain; splitters are hidden and leave the tab order. At tablet/short-window sizes where minimum panes cannot fit, use the existing responsive layout rather than permit zero-sized panels or horizontal overflow.

### Typography and the first Tab

The inspected CSS uses 13px for the placeholder and 15px for entered start-page text. Use the placeholder's size as the desktop baseline for entered/pasted/Tab-filled input, method-toggle labels and ordinary explanatory paragraphs on the lookup page. Keep headings and KPI figures in their existing hierarchy. Use one shared size token for these surfaces rather than duplicate overrides. Preserve the phone's larger form text where needed; placeholder and filled text must still match at that breakpoint. Colour can distinguish an example, not font size.

The focus exception is narrow: after a pointer enters an empty coordinate/file box, the first unmodified Tab inserts the example and keeps the caret there without adding the thick outer card outline. The next Tab leaves normally and shows keyboard focus immediately. A user who arrived through keyboard navigation keeps visible focus even when accepting the example. Shift+Tab, modified keys, an already filled field and other controls follow ordinary navigation. This is event intent, not a timer or a guess based on how quickly someone presses Tab.

The existing global keyboard-modality listener runs in capture phase, before the textarea's handler. Implement an explicit local example-acceptance signal or equivalent scoped rule so that listener can distinguish this consumed Tab without disabling focus styles globally. Test keyboard-only entry as well as pointer-then-Tab. Remove the displayed Tab hint beneath the box; if needed, include the shortcut once in the instructions above and keep the accessible description attached.

### Settings

The correction is explicit: keep the page's theme icon and Settings' light/dark/system controls. Hide only `PaletteChoices` and any other colour-palette entry points, using one reversible presentation switch. Do not remove palette definitions, reset stored choices or break their restoration. Test the current palettes because existing users may still have any of them selected.

Settings uses aligned rows: explanatory text on the left, one action column on the right; on a phone each row stacks consistently. Ordinary actions (Sign in, My plots, Privacy, Change password and Sign out) share a secondary button style, height, text size, padding and bounded width. The open password form has one primary submit action and a quiet Cancel placed together. Keep Review deletion visually separate in the danger section with appropriate red emphasis; it still navigates to the existing confirmation flow. Do not turn ordinary buttons into icon-only controls. Keep the close button in its existing header position. Empty sections disappear when their content is hidden.

Use the same composition for intercepted Settings dialogs and direct `/settings`, including signed-out, signed-in, account-unreachable and password busy/error states. Long email addresses and enlarged text must not push buttons outside the dialog.

## Source map and Odyss references

These are the source locations inspected for the plan. Paths identify likely change boundaries; they do not prescribe copying whole components or changing unrelated callers.

| Concern | Current source |
| --- | --- |
| Input, parser fallback, drawing toolbar, result actions | `src/components/PlotLookup.tsx`; `src/lib/read-place.ts`; `src/lib/ai.ts` |
| Result/chat layout and footer hosts | `src/components/Workspace.tsx`; `src/components/LookupWorkspace.module.css` |
| Drawing state, JRC controls, bounds fitting | `src/components/PlotMap.tsx`; `src/components/DrawGuide.tsx` |
| Summary, chat, model selection | `src/components/AiText.tsx`; `src/components/PlotChat.tsx`; `src/lib/ai-models.ts` |
| Save and account return | `src/components/SavePlot.tsx`; `src/components/AccountForm.tsx`; `src/components/AccountFrame.tsx`; sign-in routes |
| Navigation and resizes | `src/components/Rail.tsx`; Workspace and its stylesheet; existing shared sidebar state |
| Focus and sizes | `src/app/layout.tsx` keyboard listener; `src/app/globals.css`; lookup stylesheet; `src/components/ui.ts` |
| Settings and appearance | `src/components/Settings.tsx`; `src/components/ChangePassword.tsx`; `src/components/AccountFrame.module.css`; `src/components/PaletteChoices.tsx`; `src/components/ThemeToggle.tsx` |

Odyss was read on GitHub at commit `35f4695c788aa94c3f226e4db0bb65e6204595e1`, using the authenticated CLI after the connector returned no source access:

- `NameProject.tsx` (Odyss's private repository, commit 35f4695): native dialog, name field, Cancel/Save and optional project/lookup choices. Borrow the naming interaction, omit folders per P11D-5.
- `PasteBox.tsx` (Odyss's private repository, commit 35f4695): Choose a file popover with Upload from computer and Try a sample file; menu closes before the selected action; keyboard menu navigation.
- `Upload.tsx` (Odyss's private repository, commit 35f4695): sample and uploaded files share the reading path. Deforest Lens supplies its own plot sample, not shipment data.
- `Splitter.tsx` (Odyss's private repository, commit 35f4695): captured pointer, accessible separator, 16px arrow steps and 64px with Shift, limits and transition suspension. Extend the concept for a horizontal results/chat seam and container-relative geometry.

## The order

The lowest-risk visual changes can be reviewed before the interaction changes. The shared input and result files still need a single writing session at a time, so the work is sequenced rather than split between simultaneous editors.

Start with the visual and state contract, then compact inputs and typography. Add the single-button extraction flow and the sample menu on that structure. Next move the drawing controls and add the two map utilities. Consolidate the result footer before implementing the save dialog and summary-to-chat state. Add resizing after those panes have stable contents. Finish with palette visibility and Settings organisation, then run integrated regression and visual review.

This follows plan 10 and PRs 46–49 already on main. In particular, removal of the Pointer button must preserve the circle's ring-based resize and restored-circle behaviour fixed in PRs 48–49. It supersedes plan 10's visible hand/pointer toggle, fixed result/chat split and original chat opener, and the later smaller-placeholder/larger-input styling. Earlier plans stay as historical records.

The presentation is recorded for 24 November, but this request does not authorise silently dropping scope to meet it. If time becomes a constraint, present a verified subset and identify the unfinished tasks; do not treat visual polish as proof that AI/sign-in or drawing interactions work.

## Deliberately not in this plan

The requested experience fits the existing lookup, accounts and saved plots. Larger product changes would obscure its verification.

- No project-folder system, new database schema or new file export. Save uses My plots.
- No new model/provider, anonymous AI allowance, automatic retry chain or changes to evidence calculations.
- No automatic lookup on sample selection, typing or file drop; only the explicit Look up action begins processing.
- No device geolocation permission: Zoom to plot fits existing geometry.
- No removal of theme modes or palette infrastructure. Only the palette chooser is temporarily hidden.
- No new map engine, full-app restyling, persistent cross-device layout preferences, or implementation in this planning session.

## Open questions and review limits

The owner has resolved the product questions above. The remaining items are implementation proposals and measurements to check, not unanswered approval gates.

- The exact bounded field widths, toolbar inset, divider minima and Settings action width need rendered review at the widths in the task list. Do not choose them from the attachment's screenshot pixel dimensions, which may include scaling.
- Proposed typography uses 13px on desktop and a larger matching placeholder/input size on touch screens. If the owner wants the smaller size on phones too, discuss it during visual review rather than silently overriding the existing mobile treatment.
- The plan retains the existing daily AI allowance; sign-in behaviour was confirmed, a new allowance policy was not requested.
- The summary-first flow deliberately removes immediate access to code-only chat before summarisation. This follows the confirmed sequence but should be demonstrated in the review, including AI-unavailable behaviour.
- Resuming extraction after modal sign-in and restoring focus must be proven against actual account refresh and routing. Draft preservation is not established by a mocked signed-in label.
- This session inspected source and wrote a plan. It did not run the app, exercise live AI, save a plot, or visually verify new layouts. Shared plan-index/status edits must be coordinated with other writing sessions before this draft is integrated.
