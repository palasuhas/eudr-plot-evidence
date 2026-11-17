-- ====================================================================================================
-- PURPOSE
--
--   Each saved result now keeps the plot file it was looked up from, in the private storage bucket.
--   This records where that file is, on the result itself, so the database's own row rules decide
--   who may ask for it.
--
-- SUMMARY
--
--   - app.results gains file_key: the file's name in the bucket, or null for a result saved before
--     files were kept.
--   - A key must start with the result's own user id and a slash, so no row can point at another
--     person's file.
--
-- THE DETAIL, FOR DEVELOPERS
--
--   Why on the result and not the plot
--     "Look up again" sends the saved outline, a different body from the first save, so each result
--     keeps the exact request that produced it (plan 4, task 26).
--   The check
--     starts_with(file_key, user_id || '/'). The storage module names every key
--     <user id>/<plot id>/<result id>.json; the check holds even if a bug named it otherwise.
--   Not an update right
--     app_user still cannot update a result (0004): the key is written in the same insert.
--
-- → ../../src/lib/storage.ts
-- → ../../scripts/result-file-check.mjs
-- → ../../docs/plans/4-finish/finish-tasks.md
-- ====================================================================================================

alter table app.results add column file_key text;
alter table app.results add constraint results_file_key_own
  check (file_key is null or starts_with(file_key, user_id || '/'));
