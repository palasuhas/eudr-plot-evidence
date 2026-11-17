-- ====================================================================================================
-- PURPOSE
--
--   Closes a gap in 0001: a row saved with an empty owner would be visible to any request that forgot
--   to say who is asking. After this, no row can be saved without a real owner, so a forgetful request
--   sees nothing at all.
--
-- SUMMARY
--
--   - plots, results and ai_calls refuse an empty user_id.
--   - The row rules in 0001 are unchanged.
--
-- THE DETAIL, FOR DEVELOPERS
--
--   Why
--     0001's header says an unset app.user_id reads as null. That holds only on a fresh session:
--     once any transaction on a connection has set it with set_config(..., true) or SET LOCAL, later
--     transactions on that connection read ''. Neon's pooler reuses connections, so '' is the normal
--     "unset" value. Seen on eudr-plot-dev main, 2026-11-17 (review finding T4-R1).
--   Why a check and not nullif() in the policies
--     With no row holding '', a policy comparing with '' matches nothing, and an insert of '' fails
--     here. One rule per table instead of rewriting three policies.
--
-- → ../../scripts/rls.mjs
-- → ../../docs/plans/4-finish/finish-tasks.md
-- ====================================================================================================

alter table app.plots add constraint plots_user_id_set check (user_id <> '');
alter table app.results add constraint results_user_id_set check (user_id <> '');
alter table app.ai_calls add constraint ai_calls_user_id_set check (user_id <> '');
