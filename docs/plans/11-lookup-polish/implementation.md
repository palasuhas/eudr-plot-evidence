# Lookup polish implementation contract

**Purpose.** Keep the entered plot, the evidence and the next action consistent as dialogs and panes open or close.

**Summary.** The owner requested implementation on 2026-11-23. Each task has its own branch/worktree. The existing mounted lookup owns drafts; result revisions own AI conversations; layout owns pane dimensions.

## State ownership

One owner per state prevents a late response or a second control from changing the wrong plot.

| State | Owner | Invalidation |
| --- | --- | --- |
| Coordinate/file text, radius, swap | PlotLookup | Explicit user editing only; sign-in must not clear it |
| Extraction request and confirmation | Lookup intake controller | Input/method revision changes, cancel, newer submission |
| Pending sign-in action | Initiating component | Cancel, changed draft/result, successful one-time resume |
| Map drawing and selection | PlotMap/Terra Draw | Clear or explicit replacement; keep circle metadata on restoration |
| Result revision | PlotLookup result number and server answer timestamp | New lookup or authoritative saved answer |
| Summary, chosen model and chat | Result conversation component | Result revision; preserve on chat close/minimise |
| Pane dimensions | Workspace/sidebar state | Clamp to available dimensions; reset only on request |

## Existing behaviour to preserve

Next's installed intercepting/parallel-route guides confirm that soft navigation can show sign-in over the current page. AccountForm already returns through router.back and refreshes on popstate, so the account provider updates while the mounted lookup retains its state. Resume must be gated by both the new account and the current request identity; a successful cookie response alone is not the trigger. An explicit successful-auth signal before Back distinguishes success from cancellation while the account refresh is pending. A cancelled or disconnected form must not emit that signal.

SavePlot calls the existing lookup endpoint with the save name and receives a newly authoritative result. It replaces the displayed answer without incrementing the lookup number. Therefore conversation identity must include the answer timestamp, not just the lookup number. Save status belongs outside that conversation identity so a successful save is not forgotten when the conversation resets.

The global keyboard-modality listener runs in capture phase. The example Tab exception must be recognised there before it activates keyboard mode; the textarea still owns inserting the example. Keyboard-only users retain their existing visible focus.

Neutral drawing mode must use Terra Draw select without automatically selecting a feature; today's pan/static mode cannot select a shape by clicking it. Coordinates/File upload retain static mode. Standalone saved results and the plot queue also render PlotResult without footer hosts, so the new conversation must provide an inline fallback there.

## Review record

Baseline application source is origin/main b915be0; planning-only merge is 8287d84. Build and browser evidence is recorded in the task list. Live AI and database writes are not part of a visual baseline. Shared status/index changes will be published with the reviewed plan rather than trigger a production deployment during implementation.
