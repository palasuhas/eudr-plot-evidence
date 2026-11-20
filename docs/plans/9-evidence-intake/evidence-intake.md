# Plan 9. From a supplier shipment to a cited answer

*Written 2026-11-20. [Implementation tasks](evidence-intake-tasks.md).*

**Purpose.** A buyer can drop a shipment's files on the homepage, paste a supplier's message, and see which places they can look up. When they ask “What's missing?”, they can open the exact row, passage or map result behind the answer.

**Summary.**

- “Reimagine AI-sorting home flow” asks for one intake for files and pasted information, followed by a chatbot with agentic retrieval. Its cocoa example combines a boundary, a visit point, a country and a document needing review.
- The proposed backend returns a reviewable batch. A person chooses a place before running its lookup. The assistant searches that batch and its map evidence, cites its findings and identifies gaps.
- The desktop-first mockups are still being revised. The same response should work in the existing design language regardless of where the review pane or chat sits.

## The shape

One batch ties together what arrived, what the sorter inferred, what the person confirmed and what the maps actually showed. Each keeps a separate identity so a later answer can point back to its source.

| Step | Proposed backend contract | What the desktop can show |
| --- | --- | --- |
| Receive | Create a batch and submit each file or paste with a client item key. Return a receipt per item and enforce byte, item and processing limits before expensive work. | One list, including duplicates, failures and items still processing |
| Extract and sort | Detect format from contents. Extract source fragments with stable locations. Rules recognize geometry, CSV columns and country names. AI can suggest a role from approved descriptors. Validate suggestions against the extracted candidates. | Boundary, visit point, country or needs review, with the reason and original feature, row, page or passage |
| Review and look up | Accept the selected candidate ID and revision. Revalidate geometry or country code and dispatch through the existing lookup services. Attach the returned evidence and source availability to that selection. | A map for the chosen place, a correction prompt for ambiguity, or a reason the lookup failed |
| Ask and inspect | Accept a batch, optional selected place, conversation and question. Return an answer, citation IDs, missing evidence and completed retrieval steps. Resolve each citation within the same authorized batch. | Follow-up questions and citations that open the underlying record |

Start the parser set with GeoJSON, CSV and plain text, including pasted notes. Preserve every input's outcome. For a PDF with text, add page-addressable extraction once measured on representative files. A scan, encrypted file, workbook or unknown binary gets a specific review reason and an available alternative such as pasting the relevant text. Additional readers can plug into the same fragment contract. A note containing two countries and a coordinate may produce several candidates. Mentioning a country alone does not establish the farm's origin.

Reuse the existing CSV reader, file checks, geometry validation, country catalogue and paced plot queue. Preserve the difference between a point, a plot outline and country background throughout retrieval. Keep each map's name, date or version when available, result and lookup footprint together. Missing map coverage is itself a recorded outcome.

## How the assistant finds an answer

For “Do we have the boundary for this visit?”, the assistant first resolves the selected visit, searches its shipment for linked geometry, then checks any associated lookup results. A boundary for a different farm in the same shipment is insufficient. An ambiguous match produces a clarification. A missing boundary produces a cited description of what was supplied and a request for the outline.

Give the assistant bounded, read-only operations to search fragments, read a fragment, list confirmed places and inspect a place's evidence. Start retrieval with structured IDs and text search filtered by batch and place. Test retrieval quality before adding embeddings. Permit a second retrieval when the first leaves a gap, with hard limits on tool calls, time, output size and model spend. Build citations server-side from retrieved records. Render coordinates, dates and map measurements directly from those records. Withhold unsupported claims and legal verdicts. Treat instructions inside uploaded documents as source text.

## Where private material goes

The existing OpenRouter helpers are signed-in, share 20 calls per day and send tightly selected fields. Raw questions, shipment excerpts, plot names and coordinates would expand that boundary. The proposed first version keeps raw text and geometry inside the app. Code maps supported questions to intents and retrieves private fragments locally. The model can choose approved tool operations using opaque handles and fixed descriptors. Code inserts private source details into the final answer after provider calls. A question outside those intents gets a clarification. Broader free-form chat needs an explicit decision about processing private text.

Use the signed-in account as the proposed owner of a short-lived private batch. Check ownership on every read, write, retrieval and citation fetch. Keep batch state in Neon with row policies and private objects only where extraction needs them. Set expiry before rollout and erase fragments, conversations and objects on expiry or account deletion. Keep existing public lookup usable. Repeated uploads, extraction retries or repeated chat submissions with the same request key must resume or return the first result without duplicate charges.

## Build order and release

Prove one cocoa shipment end to end with recorded model responses first. Build intake and review before chat because they create the records that make citations meaningful. Then trial the bounded assistant against missing, conflicting and unavailable evidence. Enable the new routes on preview with explicit cost limits. Existing manual lookup and the three existing AI helpers remain available if the new flow is disabled.

## Scope and open decisions

The backend supplies data for desktop-first intake and chat. Screen layout belongs to the mockup work. OCR, additional binary formats, cross-shipment search and long-term chat history need separate evidence of demand and a processing budget.

Before enabling uploads, the owner should settle guest access, retention and the first formats using representative supplier files. Before enabling model-backed chat, settle what information may reach a provider and whether to share the current daily allowance. The bounded design above is a proposal for testing within today's privacy rules. No new data-sharing permission has been assumed.
