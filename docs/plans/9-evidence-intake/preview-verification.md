# Shipment backend preview verification

**Purpose.** Record what a desktop client could do against the deployed backend and what still gates real supplier uploads.

**Summary.** On 2026-11-20 a sealed Chromium desktop client completed the shipment flow twice against Vercel Preview in Frankfurt. Both runs used real sign-in, the database labelled `preview`, live model calls and disposable synthetic accounts. The production switch remains off by default. [Protected preview](https://eudr-plot-evidence-1fy80o19h-suhas-1596.vercel.app) · [Deployment inspection](https://vercel.com/suhas-1596/eudr-plot-evidence/2dND3sDGqEt4PVHXVYk3SAKADmS4)

## What ran

Deployment `dpl_2dND3sDGqEt4PVHXVYk3SAKADmS4` used the application files from commit `8e5b596`, with `EVIDENCE_INTAKE_ENABLED=1` set on this deployment. The [browser check](../../../scripts/intake-preview-browser.mjs) drives drop and paste events in a test client. The deployed homepage still uses the existing interface.

| Check | Observed result |
| --- | --- |
| Sign-in and intake | Signed-out create returned 401. Each signed-in run accepted a GeoJSON boundary, CSV visit, pasted supplier note and unsupported PDF. Review returned three candidates and one unsupported-format receipt. Plain text files were also accepted in the hosted limit check. |
| Lookups | The selected Ghana lookup matched manual country lookup on country code and published risk classification. Manual point lookup returned JRC evidence for the requested coordinates. Polygon comparison and unavailable-map cases have offline coverage. |
| Retrieval | Both runs returned the expected record IDs on all four labelled questions covering shipment text, map evidence, the two together and a missing boundary. This is a fixture score. Quality on real shipment wording remains unmeasured. |
| Live chat | Gemma 4 answered both missing-boundary turns. The client opened every returned citation and replayed each completed turn with the same ID. Each original turn used one provider call. The two-step search and open-note exchange is separately verified with the recorded provider. |
| Existing AI helpers | Explain, column suggestion and summary each returned HTTP 200 in the first run. |
| Limits and erasure | The thirteenth item and sixth active batch returned 429. Both desktop accounts were deleted via the signed-in route. In a separate account a new batch was readable, its expiry was advanced on that synthetic row, and its next signed-in read returned 404. The account was then deleted and its absence verified. |
| Disable and logging | All nine shipment routes on the local production build returned private 404 responses with the switch off. The wrapper failure test logged a fixed error. A sample of three Vercel runtime log entries contained none of eight synthetic content markers. Platform request metadata can still contain opaque IDs. |

## Timing and usage

Measurements are individual browser requests on this preview. They include network time. They do not establish a performance percentile or forecast a monthly bill.

| Operation | First hosted run |
| --- | --- |
| Batch creation | 218 ms |
| Three concurrent file receipts | 238–309 ms each |
| Pasted note receipt | 835 ms |
| Batch review | 181 ms |
| Country evidence lookup | 191 ms |
| Chat turn / replay | 764 ms / 152 ms |
| Open a chat citation | 155–231 ms |

Intake and review use deterministic readers. The two chat turns reported USD 0.00000726 and USD 0.00000886, one call per turn. Those costs exclude the three legacy helper calls made in each run. The 245 project checks passed with two test workers. An earlier parallel run exceeded the timing window in the database timeout test. Lint and the production build passed.

## Rollout gate

Migration 0010 was applied to the labelled development `local` and `preview` databases. Hosted access expiry is verified. Scheduled physical deletion is still pending. On 2026-11-21 the expiry workflow was on the default branch, the owner added the repository secret `PREVIEW_INTAKE_ERASER_URL` (the `preview` branch's direct `account_eraser` address), and a manual run passed with `DELETE 0` (run 44884560908): the eraser's login and the runner's `psql` both work against the hosted database. Its scheduled runs before that failed for want of the secret. The preview migration owner cannot assume the restricted application or eraser role, so the full rollback-only multi-role test remains verified on disposable PostgreSQL. Hosted retention of database recovery copies also needs owner confirmation.

Keep the preview to synthetic shipments until the owner verifies that a successful sweep physically removes an expired test batch and its children. A production migration, deployment and any firewall changes remain separate owner decisions.
