# Plan 11: a quieter lookup and organised settings, tasks

*Written 2026-11-23. Plan: [lookup-polish.md](lookup-polish.md). The argument for every choice below is there.*

**Purpose.** Turn the owner's lookup and Settings requests into independently checkable changes without losing drafts, drawing edits or evidence state.

**Summary.** Implementation requested by the owner on 2026-11-23. All 24 request points are mapped below. Task progress and verification gaps are recorded here.

**Branches.** Planning worktree: a temporary worktree, branch `plan/lookup-polish`, based on `origin/main` at `b915be0`. Each implementation task gets its own worktree and `task/lookup-polish/<n>-<slug>` branch from the committed plan branch, following the project's branch convention. Refresh the plan branch from main before a task. No task starts from uncommitted files. Install dependencies in each new worktree; give each preview a separate port. Coordinate shared docs and this progress table before editing them.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Baseline and state contract | done on plan/lookup-polish | auth covered by task 3 |
| 2 | Compact inputs, copy, type and Tab | done on plan/lookup-polish | real touch device |
| 3 | Look up with AI fallback and sign-in | done on plan/lookup-polish | real provider smoke |
| 4 | Upload menu and plot sample | done on plan/lookup-polish | physical picker cancellation |
| 5 | Automatic drawing modes and toolbar | done on plan/lookup-polish | physical touch device |
| 6 | Layer icon and Zoom to plot | done on plan/lookup-polish | real failed raster load |
| 7 | Unified results and AI actions | done on plan/lookup-polish | real provider smoke |
| 8 | Save naming dialog | done on plan/lookup-polish | account deletion return, separate |
| 9 | Three resize handles | done on plan/lookup-polish | physical touch and screen reader |
| 10 | Hide palette choice | done on plan/lookup-polish | none in this scope |
| 11 | Settings button organisation | done on plan/lookup-polish | screen-reader review |
| 12 | Integrated review and delivery | merged, [PR #50](https://github.com/palasuhas/eudr-plot-evidence/pull/50) at `8633c15` | gaps in verification.md; real AI |

## Progress notes

Planning was done by Codex on 2026-11-23 against `b915be0`; Odyss references and owner decisions are in the plan. Dependencies were installed in the planning worktree. Only planning documentation is intended for its diff. Record each future task's author, exact commit/build, checks, landing date and remaining gaps here before merging that task.

### Task 1: Baseline and state contract

Codex, 2026-11-23. Baseline source b915be0, planning merge 8287d84. The production build, lint, type generation and TypeScript passed; all 338 automated tests passed outside the sandbox (the sandbox prevented the local port probe). Stable 1440x900 start/result/chat/drawing and guest Settings screenshots are in baseline/. The state and route contract is in [implementation.md](implementation.md). A read-only reviewer identified auth success/cancel ambiguity and the need for selectable neutral drawing mode; both are recorded. Real sign-in refresh and signed-in Settings are not verified by this baseline. Shared main status/index publication is deferred until review to avoid a deployment during implementation.

### Task 2: Compact inputs and keyboard intent

Codex, 2026-11-23. Code commits ebc3623, 21c41ff and db58a4e. All 338 automated checks passed, lint/type/build passed. lookup-box-browser passed on 21c41ff, including pointer/Tab, keyboard-only focus, mobile text-size equality and all palette edges. The final db58a4e production build passed a separate browser assertion for the start-card action right inset. A reviewer found drawing errors hidden by the typed form and insufficient mobile font specificity; both were fixed. Chrome touch emulation was checked, not a physical phone. Screenshots remain in this task worktree under shots/task-2 (ignored generated evidence).

### Task 3: Code-first extraction and auth return

Codex, 2026-11-23. Build df6486b passed production build, lint and TypeScript. lookup-intake-browser passed against the verified local development auth branch: code-only lookup, modal cancellation, real sign-in preserving the draft and resuming once, confirmation before maps, and stale extraction after editing. The temporary account was deleted. Review found unsupported upload types and ASCII-only prose classification; both were fixed. The 339-test run passed 338 and flagged the new auth browser script missing from the explicit secret-reader list; that list was updated and all five secret-isolation checks then passed. No real AI provider call was made; existing validator tests cover provider response refusal.

### Task 4: Upload and sample menu

Codex, 2026-11-23. Source/build 057a0b4. Odyss PasteBox was reread at its pinned commit. The native menu offers upload and a named bundled demonstration through the same file reader. Revision guards prevent slow reads replacing edits; unsupported files block submission and preserve the draft. Lint/type/build passed, all 340 tests passed before the final focus/adjacency fixes, and all 18 parser/sample tests passed after them. plot-file-browser passed menu arrows/Escape focus, sample/upload equivalence, no automatic requests, repeated selection, unsupported files and late reads. Review corrected the sample test to check parsePlace’s returned result and moved Choose file after Swap. Browser checks normalize Windows newlines. Physical OS picker cancellation was inspected in code, not driven by the browser.

### Task 10: Hide palette selection

Codex, 2026-11-23. Source/build 719ce3a. Only the Settings palette chooser is hidden; theme controls and appearance restoration remain. Lint/type/build and all 340 tests passed. palettes-browser passed all stored palette/display-mode combinations, system mode, unknown values and disabled storage. Its selected-navigation contrast check was corrected to read the existing logo gradient stops rather than the transparent background underneath. Read-only review found no issue. Screenshots are in shots/task-10.

### Task 5: Drawing toolbar and automatic editing

Codex, 2026-11-23. Build 2fd2b89 passed drawing-tools-browser, map-browser, rail-return-browser and circle-browser: 320px touch toolbar containment, neutral tool toggle, polygon edits/undo/cancel, panning/zoom, finished and unfinished circle clear, restored-circle ring resize and touch drawing. Lint/type/build passed; all 340 automated tests passed before the final neutral/spacing review fixes. Reviewer findings led to explicit neutral-mode exit and a wider narrow-screen toolbar. Screenshot review found expanded attribution behind the toolbar; CSS commit c9cde17 moved it above, and a fresh build passed the narrow-toolbar check again. The independent palette task was merged in afterwards. No physical touch device was tested. Screenshots are in shots/task-5.

### Task 11: Organised Settings

Codex, 2026-11-23. Builds 0f44c29 and 212bc43. Settings uses one bounded action column with narrow-screen stacking, a separate account-deletion section, and consistent password controls. Signed-in profile details use the full row. Lint/type/build and 340 tests passed; settings-layout-browser passed on the final build for guest/account, modal/full-page, 390px layout, password error preserving values and successful retry. Auth used a guarded local development account, deleted afterwards; password responses were deterministic fixtures. Visual screenshots were inspected. Review found no code regression. Screen-reader review was not performed.

### Task 6: Compact layer and plot focus

Codex, 2026-11-23. Builds 91da0ab and d23299f. The forest icon opens an operable native popover; its initial display folds after three seconds or a map drag, while intentional interaction keeps it open. Zoom to plot fits the active draft or changed input ahead of an older result, including date-line bounds. Reviewer identified and fixed draft/preview precedence. Lint/type/build passed; 342 tests passed before the final precedence fix. The final browser check passed empty-state disabling, partial-draft enablement, initial folding, layer toggling, explicit fit preserving the layer choice, and zero geolocation requests. Bounds unit cases cover points, rings, multipart geometry and the date line. A real failed raster load was not simulated.

### Task 7: Unified results and AI actions

Codex, 2026-11-23. Builds fc2141c and 054c2e0 passed lint, type checking and production build. All 340 automated tests passed on fc2141c. result-actions-browser passed on 054c2e0: sign-in cancellation, summary failure/retry, interrupted summary returning from navigation, shared model, summary-to-chat sequence, responsive conversation retention, no focus stealing on return, satellite/print ordering and new-evidence reset. Review findings for Activity cleanup, utility ordering, focus and dark KPI contrast were fixed. No real AI provider call was made. Save dialog follows in task 8.

### Task 8: Save naming dialog

Codex, 2026-11-23. Source/build 5ae0b22. The Odyss naming dialog was reread at its pinned commit. Icon, sign-in return, retained name, error/retry, duplicate guard, Escape/cancel focus, pending native close policy, responsive modal stacking and saved evidence revision passed save-dialog-browser. Reviewer findings for modal ordering and repeated focus were fixed. Lint/type/build passed and all 342 automated checks passed before the final native-close change. The development storage journey saved, reopened, signed back in to retrieve the same result, looked up again and deleted the test plot. Its final account-deletion wait used visible text hidden by a collapsed sidebar; the account was removed, and the assertion now uses the accessible link. That final assertion awaits the integrated rerun. Screenshots are in shots/task-8.

### Task 9: Three resize handles

Codex, 2026-11-23. Source/build 1ad8e74 passed lint/type/build and all 344 automated checks. Odyss Splitter was reread at its pinned commit. splitters-browser passed keyboard limits/reset, pointer resizing, lost-capture cleanup, Expand/Shrink and minimise/restore, retained height preference, composer containment and no horizontal overflow at 320, 390, 768, 1024, 1280, 1440 and 1920 widths. An initial pointer assertion read before React rendered; it now waits for the visible size update and passed twice. Source review found no issue. Screenshots in shots/task-9 were inspected. No physical touch device or screen reader was used.

### Task 12: Integrated verification and review

Codex, 2026-11-23. Final application build 0917c9c passed lint, TypeScript, production build, the 344 automated checks, combined reflow/print checks and the save-dialog regression. The integrated browser journeys, exact earlier build, reviewed screenshots, read-only review findings and documentation sweep are in [verification.md](verification.md). All 24 requested outcomes are implemented; physical-device, screen-reader, live-provider and other verification gaps remain explicit. The full legacy saved-plots runner passed save/reopen but found account deletion remaining busy after the account was removed; its shortened account-only journey passed. That separate issue is unresolved and is included in the PR review scope. The main folder was not edited and the plan is not merged into main. Delivery is [draft PR #50](https://github.com/palasuhas/eudr-plot-evidence/pull/50), kept draft because the separate account-deletion issue remains unresolved. Task worktrees are retained and accounted for in the verification record.

### Review of PR #50 and merge

Claude, 2026-11-23. A diff review, `/code-review`, the Next.js and Vercel security scans and a sign-in check against Better Auth's docs, then fixes on `plan/lookup-polish` (`4b581d8` to `36bc645`) with the owner's answers, and a squash-merge into `main` as `8633c15`. The full list of findings, fixes and owner choices is in [`status.md`](../../status.md). Two owner changes to this plan: the chat also opens from an "Ask about this plot" icon with no summary or account (P11D-3 widened, M2), and a line under the box says before Look up that text code cannot read will go to the AI (H1). The review restored `chat-button-browser.mjs`, which found the action row took the result under half beside the chat; the result card now starts at 62% (about 55/45), and the owner accepted at least 45% on a phone or a very short window. Checked: 344 automated checks, lint, type check and build on `36bc645`, and the ten plan 11 browser checks plus the restored chat check, each green on a production build. Not verified: a real AI provider, real devices and other browsers, and `saved-plots-browser`'s new signed-out step (the check stops first at the account-deletion hang). Left open: that hang, and nine older browser checks still aimed at controls this plan removed, both in [`status.md`](../../status.md#open).

## Request coverage

This table keeps every original point traceable, including both additions. The task sections below own acceptance criteria.

| Point | Requested outcome | Task |
| --- | --- | --- |
| 1 | No separate Read with AI or input model menu; extraction inside Look up; model selector below results | 3, 7 |
| 2 | Remove hand/pointer buttons; remaining row floats bottom-centre inside map with blur | 5 |
| 3 | Red eraser | 5 |
| 4 | Corner count and drawing instructions behind i | 5 |
| 5 | First example-accepting Tab has no thick outline; subsequent navigation does | 2 |
| 6 | Remove pre-lookup plot-description sentence | 2 |
| 7 | Swap left of Look up; no extra map paragraph | 2 |
| 8 | Bounded input fields and satellite/print buttons | 2, 7 |
| 9 | Logo-gradient KPI blocks | 7 |
| 10 | Remove save re-lookup explanation | 8 |
| 11 | AI and save actions together at the old chat-button position | 7, 8 |
| 12 | Save trigger is icon-only | 8 |
| 13 | Summarize, then Chat more about this plot | 7 |
| 14 | Odyss-style save popup | 8 |
| 15 | Compact JRC layer icon with automatic folding | 6 |
| 16 | GPS-shaped Zoom to plot control | 6 |
| 17 | Navigation width, map/results width and result/chat height handles | 9 |
| 18 | Equal ordinary paragraph and toggle-label sizes | 2 |
| 19 | Placeholder, entered and Tab-filled text share a size | 2 |
| 20 | Guidance above coordinate/file input; no routine text below | 2 |
| 21 | Choose file immediately left of Look up | 4 |
| 22 | Choose file menu has upload and sample choices, matching Odyss | 4 |
| 23 | Hide palette selector; preserve light/dark/system switcher | 10 |
| 24 | Harmonise Settings buttons and layout | 11 |

## Tasks

Each task finishes with observable behaviour and targeted checks. Extend existing checks where they exercise the same behaviour; avoid tests that only assert a class name or repeat the implementation.

### 1. Capture baseline and establish the shared state contract

**Blocked by** nothing.

Read the current installed Next.js guides before implementation, especially client state, route interception and dialogs/sign-in return. Read current project instructions and status in the task worktree. Record the relevant start, drawing, results, chat and Settings screens on the exact production build under test. Define who owns the input snapshot, pending action, evidence revision, model choice, summary state and pane sizes so the following tasks do not invent competing state.

**Done when** baseline screenshots carry their build/viewport, the plan's decisions are reflected in a short implementation contract, and the current sign-in refresh and save-result replacement paths are understood. Shared plan-index/status ownership has been coordinated; add this plan to the index and current status in that coordinated docs change. No earlier plan is rewritten. No other session's files are staged.

### 2. Compact input layout, copy, typography and Tab behaviour

**Blocked by** 1.

Primary files: `PlotLookup.tsx`, `Workspace.tsx`, `LookupWorkspace.module.css`, the scoped keyboard-modality handling and wording constants. Use one action group for Swap and Look up. Remove routine reading text below both input modes and the extra workspace explanation; retain visible actionable errors in the input card. Keep information available through labels/instructions above it.

**Done when** desktop coordinate/radius fields have bounded widths; long content stays editable; the row wraps without clipping; paragraphs, toggle labels and the placeholder/entered/Tab-filled input meet the agreed sizing rule. Pointer → empty textarea → Tab fills once with no thick card ring; the next Tab navigates with a ring. Keyboard-only entry, Shift+Tab, existing text, clearing/refilling, radio keys and other fields retain normal focus behaviour. No global focus suppression is introduced.

**Verification:** extend `scripts/lookup-box-browser.mjs` and the lookup-start/responsive checks. Compare computed text size and focus state before/after Tab, and test both Coordinates and File upload at desktop and touch breakpoints.

### 3. Put code-first AI extraction behind Look up

**Blocked by** 2.

Primary files: `PlotLookup.tsx`, `read-place.ts`, existing AI route/validator, account/modal return state. Introduce machine-readable parse outcomes for fallback eligibility. Reuse existing extraction code; separate the extraction request from `AiText`'s button rendering without disrupting its other jobs.

**Done when** valid code-readable inputs query maps without AI or sign-in. Eligible free text enables Look up, triggers at most one extraction per press, uses existing default-model/auth/allowance protections and opens compact confirmation after strict validation. Confirmation alone leads to the map request. The extraction button and input model picker are absent.

Signed-out fallback opens the sign-in dialog with method, text, file contents/name, radius and swap state intact. Successful sign-in continues the still-current request once; cancellation, failed sign-in and editing/replacing input do not lose data or submit stale data. Retry is explicit. Invalid structured input, unsupported files and over-limit input do not spend an AI call. No prompt or draft appears in URLs/logs. Error feedback stays local and plain.

**Verification:** paired success/refusal tests for classification and extracted numbers/signs/directions; request-count tests for no-AI success and one-call fallback; stale reply/edit/cancel tests. Browser checks must exercise actual intercepted sign-in and refresh against development auth, plus controlled provider responses. A real provider smoke check, if run, is recorded separately from deterministic fixtures and within the existing allowance.

### 4. Add Odyss's upload/sample menu

**Blocked by** 3.

Primary files: `PlotLookup.tsx`, existing popover primitives or a small file-menu component, a bundled sample GeoJSON. Read the pinned Odyss `PasteBox.tsx` FileMenu and its keyboard handling before adapting it.

**Done when** Choose file sits immediately left of Look up and opens exactly the upload/sample choices. Both paths use the same parser and validation; choosing the sample loads labelled demonstration input but makes no lookup, AI or save request. Cancel preserves the old draft; reselecting the same file works; drop and paste remain supported. A late sample/file read cannot replace a newer input. The menu supports keyboard, touch, Escape and outside dismissal with focus returned appropriately.

**Verification:** parse the real bundled sample, then use the browser menu to load it and separately upload that same file; confirm equivalent parsed geometry and no request before Look up. Cover unreadable/unsupported files and cancelled/repeated selection.

### 5. Preserve drawing behaviour with fewer visible tools

**Blocked by** 1.

Primary files: `PlotLookup.tsx`, `PlotMap.tsx`, `DrawGuide.tsx`, lookup stylesheet. Define neutral/drawing/editing transitions before removing the hand/pointer UI. Move remaining tools into the bottom-centred map toolbar, style the eraser red and place verbose help/counts behind i.

**Done when** dragging empty space pans in every relevant mode; finished outlines/circles can be selected, moved and resized; empty-space clicks can deselect without starting a shape; Outline/Circle explicitly start drawing; finish, cancel, undo and clear work from mouse, keyboard and touch. Toolbar clicks never add corners. The toolbar is blurred only behind its surface, has a readable fallback and does not overlap finish/cancel, guides, labels or credit. The separate below-map Finish boundary/Look up action stays reachable. Screen readers retain live drawing state without persistent visible instructions.

**Verification:** extend `scripts/map-browser.mjs` and run `scripts/circle-browser.mjs` and the existing rail-return/drawing checks. Include half-finished circle Clear, restored-circle ring resize, polygon undo/reopen, switching methods and real pointer/touch review where available. Preserve PRs 48–49 behaviour.

### 6. Add compact layer controls and Zoom to plot

**Blocked by** 5.

Primary file: `PlotMap.tsx`, icon/tooltip primitives and map-control styles.

**Done when** JRC uses a compact icon with readable visibility state and an operable popover; automatic initial expansion folds after the agreed interval/drag, but explicit keyboard/touch use is not interrupted. Toggle state and loading/unavailable/zoom status remain visible on demand. Attribution behaviour is unchanged.

Zoom to plot fits the active displayed geometry after zoom-out/pan, including a point, circle, polygon and multipolygon. It respects map size, controls, maximum zoom and reduced motion, requests no geolocation permission, and is disabled with no geometry. It does not restore a cleared outline or overwrite map layer preferences.

**Verification:** bounded fitting assertions and browser views for each geometry type, at world scale and after resizing; verify no geolocation call. Test JRC open/close with pointer and keyboard and a simulated failed layer load.

### 7. Consolidate result actions, summary/chat and KPI styling

**Blocked by** 1.

Primary files: `PlotLookup.tsx`/`PlotResult`, `Workspace.tsx` footer hosts, `AiText.tsx`, `PlotChat.tsx`, lookup/chat styles, shared wording. Put summary status and shared model choice with the result's evidence revision rather than in separate uncontrolled menus.

**Done when** there is one results action row containing model, Summarize-or-Chat and the save slot; no competing opener or chat model menu. A successful summary changes the button to Chat more about this plot. Pending prevents duplicates, failed allows retry, closing/reopening preserves conversation, a new result resets it, and changing the selected model only affects later requests. Signed-out/allowance/provider failures leave evidence available and do not unlock a fake completed-summary state. Actual model labels and existing evidence-grounded chat safeguards remain.

KPI blocks use the logo gradient with readable text/source controls in all stored palettes and both modes. Satellite/print actions size to content with consistent alignment. The action row works in desktop panes and the phone sheet, and the print output remains legible and free of interactive controls.

**Verification:** extend `scripts/chat-button-browser.mjs`, relevant AI state checks, contrast checks and result/print browser checks. Cover missing/partial map data and long model names, summary failure/retry, result changes while pending and minimised panes.

### 8. Save a named plot from an icon and dialog

**Blocked by** 3, 7.

Primary file: `SavePlot.tsx`, shared dialog primitives and result-state integration. Adapt Odyss's name dialog with this app's async save state; retain existing storage semantics and name limits.

**Done when** Save appears only as an accessible labelled icon in the result row. It opens a naming dialog, prefilled where appropriate. Cancel saves nothing; Save submits once; pending/error/success are clear; errors retain the name and dialog; successful save updates the evidence to the server-returned result and provides My plots access. The internal server re-lookup explanation is absent. A revised evidence response invalidates old summary/chat without losing the saved confirmation. Signed-out Save preserves result/draft through sign-in and opens the naming dialog afterward. No folders or migration are added.

**Verification:** modal focus, Escape, cancellation, duplicate submission, over-limit/empty name, network error/retry and saved revision tests. Verify a saved plot can be reopened from My plots using development/test storage. No production database writes.

### 9. Make all three workspace dividers draggable

**Blocked by** 5, 7, 8.

Primary files: `Rail.tsx`, `Workspace.tsx`, their layout styles and one shared splitter primitive. Adapt Odyss `Splitter.tsx` for container-relative width and height measurements.

**Done when** all three handles work with pointer and keyboard, expose correct orientation/limits/value and clamp to usable pane sizes. Pointer cancellation releases dragging state; no transition trails the drag; the map resizes. Current-visit sizes survive pane close/reopen and temporary Expand/Shrink, while Minimise restores prior proportions. Closed chat has no handle. Phone layouts retain the sheet and no invisible focusable handles. Window shrink, tall content and browser zoom cannot trap the chat composer or make another pane disappear. Reset restores defaults.

**Verification:** interaction tests for each divider including keyboard bounds/reset and lost capture; browser layout checks after drag, minimise, close/reopen, satellite expansion, sidebar folding and crossing responsive breakpoints. Test short laptop height and long chat.

### 10. Hide colour-palette choices without losing theme switching

**Blocked by** 1.

Primary files: `Settings.tsx`, `PaletteChoices.tsx` entry points and the small visibility switch, if needed. Keep `ThemeToggle`, `ThemeChoices` and palette restoration operational.

**Done when** palette selection is absent from visible and keyboard-accessible UI, with no empty placeholder; light/dark/system switching still works on the page and in Settings. Existing palette preferences survive refresh and navigation. No stored preference is cleared and no palette CSS is deleted. The temporary hiding has one obvious reversible control.

**Verification:** inspect direct/intercepted Settings, assert palette UI absence and verify light/dark/system switching with a previously stored non-default palette. Reuse appearance browser checks; no elaborate new test suite for the visibility flag itself.

### 11. Organise the Settings action rows

**Blocked by** 10.

Primary files: `Settings.tsx`, `ChangePassword.tsx`, `AccountFrame.module.css` and shared button variants. Preserve account operations and their existing confirmations.

**Done when** ordinary actions have consistent type, height, padding and bounded width in an aligned action column. Password submit/cancel form a clear group, danger actions have a separate visual treatment, and narrow layouts stack consistently. Guest, signed-in, unreachable, long-email, password-open/busy/error states fit the dialog and direct page. Close remains in the header and keyboard order follows the visible order. Buttons do not stretch across the entire dialog unless required by the narrow layout.

**Verification:** rendered comparison at desktop and phone widths and enlarged text; keyboard operation of theme choices, password form and close. Existing account functional checks still pass. No live password change, sign-out or deletion is performed merely for visual review.

### 12. Review the complete journey and deliver the change

**Blocked by** 2, 3, 4, 5, 6, 7, 8, 9, 10, 11.

Run the repository's lint, type generation/type check, relevant automated suite and production build in the task worktree. Use the project's sealed headless browser workflow, with the exact build commit recorded; no shared/main-folder server or user browser is commandeered. Reuse fixtures for deterministic UI checks and distinguish them from development-auth/storage/live-provider evidence.

**Done when** all 24 points have observed acceptance evidence, or any remaining gap is explicitly listed for the owner rather than called complete. At minimum review 390×844, 768×1024, 1024×768, 1280×720, 1440×900 and 1920×1080; include 320px width and 200% zoom/reflow. Exercise light/dark and stored palettes, touch, keyboard-only, reduced motion, long input and long chat. Verify complete journeys: normal coordinates, file/sample, draw/circle restoration, AI fallback → sign-in → confirmation → results, summary → chat, Save → reopen, resize → expand/shrink, and Settings.

Screenshots and test records live beside this plan or in the task's approved screenshot folder, linked by exact build. Review the substantial code diff and stop at its PR unless the owner separately authorises landing. Before handoff, account for every staged, unstaged and untracked file with its branch/PR; preserve other sessions' changes and remove no worktree until its contents are accounted for. Shared documentation updates require coordination before editing.
