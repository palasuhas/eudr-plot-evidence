-- ====================================================================================================
-- PURPOSE
--
--   Gives the nightly erasure a login of its own that can do that one job and nothing else: delete
--   accounts nobody has used for 12 months. Until now the job held the owner's login, which can
--   read every saved plot; a leak of this one could not.
--
-- SUMMARY
--
--   - account_eraser may see only an account's id and the date it was last used, and only for
--     accounts unused for 12 months; it may delete only those accounts.
--   - Deleting an account still takes its sessions, sign-in record, plots, results and AI-call
--     counts with it, through 0005's foreign keys.
--   - It is granted nothing on the app's own tables, so it cannot read a plot.
--
-- THE DETAIL, FOR DEVELOPERS
--
--   The role
--     Made by the owner in SQL, like db/roles.sql's two (plan 4, task 21, step 4a; Q24). This
--     migration fails on any branch where account_eraser does not exist yet, so the owner creates
--     it there before running migrations.
--   Column grant
--     select (id, "lastSeenAt"): the job's where clause and its returning id. No name or email.
--   Two policies, select and delete
--     A delete that reads columns must pass a select policy as well as a delete policy. Both carry
--     the same 12 months as db/jobs/erase-inactive.sql, so even a wrong statement sent with this
--     login cannot delete an account in use.
--   The cascade
--     Postgres runs foreign-key actions as the table's owner and outside row-level security, so the
--     cascade into app.* needs no grant to account_eraser (proven by scripts/erase-inactive-check.mjs).
--
-- → ../jobs/erase-inactive.sql, ../jobs/erase-inactive.mjs
-- → ../../scripts/erase-inactive-check.mjs
-- → ../../docs/plans/4-finish/finish-tasks.md
-- ====================================================================================================

grant usage on schema auth to account_eraser;
grant select (id, "lastSeenAt"), delete on auth."user" to account_eraser;

create policy account_eraser_idle on auth."user" for select to account_eraser
  using ("lastSeenAt" < now() - interval '12 months');
create policy account_eraser_delete on auth."user" for delete to account_eraser
  using ("lastSeenAt" < now() - interval '12 months');
