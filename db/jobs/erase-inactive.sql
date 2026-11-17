-- ====================================================================================================
-- PURPOSE
--
--   Erases every account nobody has signed into or used for 12 months, with all it saved: its
--   plots, their results and its AI-call counts. The privacy page promises this limit (owner,
--   2026-11-15); no warning is sent, because S3 sends no email.
--
-- SUMMARY
--
--   - One statement, run nightly by .github/workflows/backup.yml after the backup is made.
--   - Prints one number: how many accounts it erased. Nothing about who.
--
-- THE DETAIL, FOR DEVELOPERS
--
--   "lastSeenAt"
--     Set by migration 0006 whenever a session is made or renewed.
--   interval '12 months'
--     Calendar months, so an account last seen on 17 November 2025 goes on 18 November 2026.
--   The cascade
--     Deleting from auth."user" deletes its sessions and sign-in record (0005's Better Auth
--     tables) and its rows in app.plots, app.results and app.ai_calls (0005's foreign keys). The
--     job runs as the owner role, the only one that may delete accounts outside Better Auth.
--   Files (task 26)
--     Not yet: once results keep their files, this job must delete them too, explicitly.
--
-- → ../migrations/0006_last_seen.sql
-- → ../../scripts/erase-inactive-check.mjs
-- → ../../.github/workflows/backup.yml
-- ====================================================================================================

with erased as (
  delete from auth."user" where "lastSeenAt" < now() - interval '12 months' returning 1
)
select count(*) as erased from erased;
