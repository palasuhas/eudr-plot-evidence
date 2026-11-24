# Cocoa shipment preview contract

**Purpose.** A desktop client can review each item in a shipment and ask about the selected farm even when another attachment cannot be read.

**Summary.** On 2026-11-20 the owner chose signed-in access, access that ends 24 hours after upload with the bytes normally erased within 6 hours more on production (owner, 2026-11-20; a late or dropped scheduled run can add to that, and the preview eraser, set to hourly, first ran on 2026-11-21), and GeoJSON, CSV, paste and plain text for preview. Sorting and chat share the existing daily allowance of 20 model calls per account across helpers. Only fixed descriptors and opaque IDs may reach the model. Production release remains a separate decision.

## Walk through the shipment

Submit the four synthetic inputs in the cocoa folder as one batch. The paste file represents text typed into the homepage. The PDF is a deliberately truncated sample of an unsupported type. Its review reason is determined before attempting extraction. The public client keys are filenames for this fixture only. In production the client generates distinct keys even for two files with identical names.

| Proposed operation | Observable behavior |
| --- | --- |
| POST /api/intake/batches | A signed-in same-origin request supplies an idempotency key. Return 201 with batch ID and expiry 24 hours from creation. An identical retry returns the same batch. |
| POST /api/intake/batches/{id}/items | Accept one file or paste and client key. Return its receipt. A reused key with different content returns 409. Process siblings independently. |
| GET /api/intake/batches/{id} | Return the [mixed review response](cocoa/review.json). Row numbers include the header. Paragraphs start at one. |
| POST /api/intake/batches/{id}/selections | Accept a candidate and the reviewed revision. Confirm before dispatching a lookup. Return 409 on stale revision so the client can refresh. |
| POST /api/intake/batches/{id}/turns | Use the selected visit and the conversation to answer the [follow-up](cocoa/follow-up.json). Citations refer to sentences in order starting at zero. |
| GET /api/intake/batches/{id}/fragments/{fragment} | Resolve a citation to its original source location within the caller's batch. An expired, missing or other user's record returns 404. |

Each turn carries a client-generated key scoped to the conversation. An identical retry returns the existing turn, including its pending state when processing is underway. Reusing the key with a changed question or selection returns 409. Replays do not consume additional calls.

## Desktop request format

Create a batch with a UUID in the `Idempotency-Key` header. Upload each item to its batch as raw bytes, with `Idempotency-Key` identifying the item, `X-Item-Kind` set to `file` or `paste`, and `X-Item-Name` holding the percent-encoded display name. Send paste as UTF-8. Keep item keys stable across retries. The preview accepts five active batches per account, twelve items per batch, 4 MiB per item and 20 MiB stored per account across its batches; growth beyond that is refused with `account_storage_limit` on uploads, extraction, corrections, evidence and chat writes (owner, 2026-11-20, review PR29-S2; remediation SEC-1, 2026-11-24). A refused extraction leaves its raw item pending; refused evidence or chat completion leaves its prior reservation to expire.

Poll the batch to get its latest revision, receipts, fragment locations and candidate summaries. Fetch a fragment by ID for its full text. A pending receipt after an interrupted request can resume by resending the same upload. Reads never start extraction.

To confirm a suggestion, POST JSON containing `candidateId` and the latest `revision`. Add `correction` to change the place. A correction contains `kind` and its validated place fields, either latitude and longitude, an ISO alpha-3 country code such as `GHA`, or polygon geometry. For a row with no suggestion, send `fragmentId` with the correction instead. The response includes the confirmed candidate ID and new revision. On 409 reload the batch before applying the user's choice. Map lookup is a separate operation.

All operations require a session. Reads stop at expiry even if storage cleanup is still running. Failed extraction and quota exhaustion leave previously collected evidence readable. A follow-up about Orchard B can cite its visit row and supplier note. Orchard A's boundary cannot fill that gap. These files are examples of the API to implement in later tasks.

## Look up a confirmed place

POST to `/api/intake/batches/{id}/lookups` with `candidateId` and `selectionRevision`. Use the revision returned when confirming that candidate, also available as `selectionRevision` in batch review. Older confirmed candidates without this field use zero. An unrelated change elsewhere in the batch leaves the confirmed place usable. A change to this candidate requires its new revision.

The response includes the evidence ID, candidate ID, confirmation revision, status and manual lookup body. An outline carries its JRC and Hansen lines, a visit carries a single JRC point read, and a country carries labelled country background. Repeating a completed request returns the stored outcome, including a map failure. To try the maps afresh after an outage, confirm the candidate again and use the new revision. A stale in-flight read returns 409 and stays in the history of its original confirmation.

Use the shipment queue for multiple selections. It shares the manual queue's 100-place cap, two-second gap and single retry on a timeout or 429. Across the signed-in account the server also enforces a two-second gap and one active read. Map requests have a 30-second deadline. An abandoned reservation can be reclaimed after 60 seconds.

## Retrieve and open sources

POST JSON to `/api/intake/batches/{id}/retrieve`. These four database reads run inside the signed-in account. A question about a place should carry its `candidateId` and `selectionRevision` throughout. A shipment-wide search can find additional supplier statements. Each hit is labelled source context because one passage may discuss several places.

| Operation | Request fields | Result |
| --- | --- | --- |
| `search` | `query` containing a literal phrase of up to 160 characters | Case-insensitive fragment matches with source name, locator, excerpt and citation. Selecting a place restricts search to its originating fragment. |
| `list` | Optional place selection | Confirmed places with confirmation revisions and citations. |
| `read` | `recordId`, optionally a place selection | A source passage, confirmed place or completed lookup. A place-scoped request can read its original fragment and its own current records. |
| `evidence` | Place selection | The current lookup and its map-line citations, or the explicit state `pending` or `not_looked_up`. A completed failure remains a recorded lookup outcome. |

Every response with records includes the current batch revision. Pass `revision` to keep subsequent reads on that batch version. Search and list return up to twelve records. To continue, repeat the request with `nextCursor` as `cursor` and the returned revision. A 409 requires a fresh review.

Open the server-issued `citation.href` with GET. A fragment opens the full text and its original feature, row or paragraph. A confirmed place opens its reviewed values. For a map claim, use the line's own citation, which identifies the lookup, selection revision and source line. Reconfirming the place invalidates the old map citation. A missing, expired or inaccessible record returns 404.

## Ask a shipment question

Send JSON to `POST /api/intake/batches/{id}/turns` with a client-generated UUID in `conversationId`, a stable `clientTurnKey`, the current batch `revision` and a `question`. On the first question about a place, include `selectedCandidateId` and its `selectionRevision`. A follow-up in the same conversation uses the last successfully answered place. The client can explicitly change the selection. The optional `model` uses the existing model menu.

Try “What's missing for this visit?”, “What do the maps show?” or “Show the source”. Other question forms can return a clarification. The model chooses from fixed read operations using only the question category, place kind, previous operation's categorical outcome and allowed operations. The app assembles the answer from retrieved records. A cited shipment passage provides context. A confirmed candidate or a map citation supplies place-specific evidence.

An answered turn returns the model label, answer, claim-indexed citations, gaps and the completed retrieval steps. `lookupState` reports a pending or absent map lookup when applicable. Each model attempt uses one of the account's shared 20 daily calls. Preview allows up to two calls per turn, a 24-second planning window and 64 turns per batch.

An identical retry returns the completed response or HTTP 202 while the original request runs. Reusing a key with changed content, sending a different turn concurrently in the same conversation, or using an outdated revision returns 409. An interrupted reservation older than 90 seconds reports an interruption. Starting a fresh attempt takes a new key. Failed turns leave the shipment review and citation endpoints available.
