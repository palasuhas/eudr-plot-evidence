# Plan 9. Evidence intake and assistant tasks

*Written 2026-11-20. [Plan and design choices](evidence-intake.md).*

**Purpose.** These steps take a mixed shipment from upload to a reviewed lookup and a chat answer whose sources a person can inspect.

**Summary.** All eight backend tasks reached synthetic preview verification on 2026-11-20. Scheduled physical deletion and the production rollout remain open. [Hosted verification record](preview-verification.md).

**Branches.** Use `plan/evidence-intake` off `main` and `task/evidence-intake/<n>-<slug>` for each task. Merge each verified task into the plan branch.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Contracts and shipment fixture | Verified on preview | Real supplier samples |
| 2 | Private batch lifecycle | Verified access expiry on preview | Scheduled physical deletion |
| 3 | Readers and sorting | Implemented on plan branch | Real supplier samples |
| 4 | Intake and review API | Verified on preview | Product homepage integration |
| 5 | Lookup handoff | Verified country and point reads | Hosted polygon lookup |
| 6 | Retrieval and citations | Implemented on plan branch | Real shipment coverage |
| 7 | Agentic chat | Verified live cited turns | Real shipment coverage |
| 8 | Preview and release | Synthetic preview verified | Production rollout |
| 9 | Find common country names (PR29-C1) | Open | — |
| 10 | Intake lookups use the map-layout cache (PR29-C7) | Open | — |
| 11 | Production eraser schedule (PR29-S3) | Open, blocks a production release | — |

**Merged switched off (owner, 2026-11-20).** The plan merged into `main` as `3a475a4` ([PR #29](https://github.com/palasuhas/eudr-plot-evidence/pull/29)). Every intake route answers `unavailable` unless `EVIDENCE_INTAKE_ENABLED` is `1`; nobody has checked that Vercel's production settings leave it unset. Migration `0010_evidence_intake.sql` is not on production; the owner applies it when switching the feature on, after task 11.

- **Task 9:** match supplier text against `src/lib/countries.ts`'s own names and aliases, so "Ivory Coast", "Cote d'Ivoire" and "DR Congo" are found, and drop `src/lib/intake-country-codes.json`.
- **Task 10:** key the GFC2020 and Hansen file-layout cache on the file address, so intake lookups reuse it.
- **Task 11:** a scheduled job erases expired shipments on production, as `preview-intake-expiry.yml` does on preview. Without it, expired files stay in the database after the 24 hours the app promises.

## Progress notes

### Task 1. Contracts and shipment fixture

On 2026-11-20 Codex prepared the [preview contract and fixture](preview-contract.md) on `task/evidence-intake/1-contract` from `8af8d52`. The owner selected preview access, expiry, supported formats, provider fields and shared quota. Fixture checks cover source locations, mixed results and citation scope. Live parsing, authentication, expiry and model behavior belong to the following tasks.

### Task 2. Private batch lifecycle

On 2026-11-20 Codex exercised migrations 0001–0010 on disposable embedded PostgreSQL. The [lifecycle check](../../../scripts/intake-lifecycle-check.sql) used two synthetic accounts, rolled back an interrupted extraction, checked invisible expired rows, repeated cleanup and checked account deletion. Bounded source bytes (4 MiB per input) live in the private receipt until extraction finishes. This keeps deletion atomic with the other shipment records. Routine R2 dumps exclude shipment rows.

Access ends 24 hours from creation. Physical deletion runs at the next successful sweep. Before accepting hosted preview uploads, apply the migration on the development branch, configure the preview eraser connection as `PREVIEW_INTAKE_ERASER_URL`, and verify deletion by the scheduled workflow on the default branch. The hosted database, its recovery retention and the scheduler have not been verified. No production migration or release is part of this task.

### Task 3. Readers and sorting

On 2026-11-20 Codex exercised the [shipment readers](../../../src/lib/intake-readers.ts) against the cocoa fixture and malformed inputs. A fragment keeps its row, feature or paragraph, and candidate records link to it in the extraction transaction. Ambiguous columns, unlabeled coordinates and multiple country mentions produce review reasons. A recorded model reply can select an existing suggestion. Live model calls and hosted intake are still pending.

Preview reader limits are 200 features, rows or passages, 64 Ki characters per note, and a polygon work budget of eight million squared ring lengths across the file. Country recognition covers English region names. The tests use synthetic supplier data.

### Task 4. Intake and review API

On 2026-11-20 Codex implemented batch creation, item receipts, batch polling, citation inspection and selection on `task/evidence-intake/4-review-api`. The [wire contract](preview-contract.md#desktop-request-format) specifies the request fields, limits and retry behavior. A user can supply a place for an unresolved fragment or correct a candidate while preserving the original source.

The [integration check](../../../scripts/intake-api.test.mjs) runs real migrations and transactions on disposable PostgreSQL with simulated account sessions. It exercises the mixed cocoa batch, interrupted extraction, replay, conflicting keys, stale edits, scoped reads and upload limits. The production sign-in cookie, hosted request limits and a real desktop client remain to be checked in preview.

### Task 5. Run the chosen lookup

On 2026-11-20 Codex added a [lookup operation](preview-contract.md#look-up-a-confirmed-place) for confirmed intake candidates on `task/evidence-intake/5-lookup`. It records the original footprint, candidate, confirmation revision, map result and timestamps together. The database integration check changes a point during its map read and checks that its historical failure stays with the earlier coordinates. Country replay, signed-in isolation, and the [manual lookup comparison and queue checks](../../../scripts/intake-lookup.test.mjs) use disposable PostgreSQL or recorded offline reads. Hosted map access, firewall settings and the real desktop client remain preview checks.

### Task 6. Retrieve and open shipment evidence

On 2026-11-20 Codex added four [retrieval operations and citation links](preview-contract.md#retrieve-and-open-sources) on `task/evidence-intake/6-retrieval`. The [labelled cocoa questions](../../../scripts/intake-retrieval.test.mjs) check expected IDs for shipment text, a map, both together and missing evidence against disposable PostgreSQL. The checks open returned citations and cover a similarly named farm, a shared passage, country map lines, changed confirmations, pagination, deleted sources, expiry and account isolation. Hosted sessions and retrieval quality on real supplier wording remain unverified.

### Task 7. Answer a follow-up within the AI rules

On 2026-11-20 Codex implemented the [chat turn contract](preview-contract.md#ask-a-shipment-question) on `task/evidence-intake/7-chat`. The [recorded exchange](../../../scripts/intake-chat-check.mjs) runs real database transactions, inspects outbound provider messages, opens the citations and checks concurrent replay, clarification, map lines, invalid choices, timeout and shared quota exhaustion. Provider responses are recorded stand-ins. Live tool selection, hosted sign-in, latency and actual cost remain preview checks.

### Task 8. Verify the desktop contract and release controls

Codex ran the sealed desktop contract client against the owner's authorized Vercel Preview on 2026-11-20. The [verification record](preview-verification.md) identifies the tested build, two hosted runs, operating limits, source checks, latency, model usage and remaining rollout gates.

### Review fixes on PR #29, 2026-11-20

A Claude session reviewed the PR and fixed these on the plan branch, with the owner's choices:

- **PR29-S1:** a pasted note with a long run of spaces after `lat:` held the server for minutes. The pattern now reads it in milliseconds, and `scripts/intake-readers.test.mjs` fails on the old pattern.
- **PR29-S2:** each account stores at most 20 MiB across its shipments (owner's choice). Past that, an upload is refused with `account_storage_limit`. The test fails with the cap lifted, and another account still uploads.
- **PR29-C3:** PGlite 0.5.15 is a dev dependency (owner's choice, [decision](../../decisions/code.md#the-shipment-checks-run-on-pglite-an-in-memory-postgres)), so the API, retrieval and chat checks run in `npm test` and in CI.
- **PR29-C2, C6:** the EU's class is quoted as Regulation (EU) 2025/1093's and labelled background, and a missing value reads "Not available".
- **PR29-C4, C8, C10, S5:** every file has the full header and the database-facing files are server-only. The unused `suggestedCandidate` is removed. The public lookup logs the error's kind again, never its message. The preview eraser runs hourly.

**Not verified:** the preview was not run again. Left open: PR29-C1 (country names such as "Ivory Coast" are not found), PR29-C7 (intake lookups skip the map-layout cache), and PR29-S3 (no production eraser, which blocks a production release). The chat label "AI-assisted" was kept: code writes the answer text, and the model only picks which records to read.

### 1. Agree the contracts against one shipment

**Blocked by** nothing.

**Done when** a synthetic cocoa batch pairs GeoJSON, CSV, a pasted supplier note and an unreadable document with expected candidates, source locations and review reasons. Example API responses cover a mixed result and a cited follow-up. Record owner decisions on access, retention, parser coverage, provider fields and quotas, distinguishing preview defaults from release approvals.

### 2. Give every batch an owner and an expiry

**Blocked by** 1.

**Done when** a dev migration and private object lifecycle support batches, sources, fragments, candidates, evidence and turns. Two test accounts cannot read or mutate each other's records or objects, including by guessed citation ID. A retry after interrupted extraction resumes safely. Expiry and account erasure remove associated data, including orphaned objects, under a tested retry policy.

### 3. Extract material and suggest places

**Blocked by** 1.

**Done when** fixtures exercise GeoJSON features, CSV row references, pasted countries and coordinates, a corrupt file and an unknown format. Each source has an outcome. PDF support, if selected, distinguishes text pages from scans. Validate sizes and parser budgets before decoding. A swapped coordinate pair, uncertain column or conflicting place name goes to review. A recorded model reply can suggest a category but cannot introduce geometry or source text.

### 4. Return a reviewable batch

**Blocked by** 2, 3.

**Done when** the desktop can submit files and paste in one batch, poll per-item results, inspect sources and confirm or correct candidates. Enforce same-origin writes, account limits and bounded uploads. Duplicate submission keys, a stale correction and a timeout during one file all have reproducible outcomes. Successful siblings remain available and polling never repeats model work.

### 5. Run the chosen lookup

**Blocked by** 4.

**Done when** a selected outline, visit point and country each reach their existing lookup path with the expected footprint and source labels. A multi-plot selection respects existing queue limits. An unavailable map or a changed selection retains its own outcome and cannot inherit evidence from another place. Compare fixture results with the manual lookup path.

### 6. Retrieve shipment and map evidence

**Blocked by** 5.

**Done when** the assistant's search, read, list and evidence operations return authorized, versioned records. A question set with expected source IDs covers questions about the shipment, the map, both together and missing evidence. Every returned citation opens its exact source location. Deleted records and evidence for a similarly named farm cannot support an answer.

### 7. Answer a follow-up within the AI rules

**Blocked by** 6.

**Done when** a recorded exchange shows the assistant choosing a search, using its result to request a second source and answering “What's missing?” about the selected visit. Verify the outbound payload for each model call against the approved field list. Validate model and tool choices, citation support and answer wording before display. Exercise concurrent retries, daily quota, tool budget, timeout, unsupported question and an instruction embedded in a supplier note. On failure the person can still read available evidence.

### 8. Verify the desktop contract and release controls

**Blocked by** 7.

**Done when** a preview client completes drop and paste, review, lookup, chat and citation inspection against the real routes. Record supported formats, extraction failures, retrieval accuracy on the labelled questions, latency and model calls per batch and turn. Check all three existing AI jobs and manual lookup. Verify content-free operational logs, route limits and disabling the new entry points. Record unresolved gaps before requesting rollout.

**Owner step.** Apply approved production migrations and provider or firewall settings only after the preview checks and retention decision are recorded.
