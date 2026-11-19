-- ====================================================================================================
-- PURPOSE
--
--   The database accounts the running app and the nightly job use, so a bug can only ever reach one
--   signed-in person's own rows, and never the sign-in data. The owner runs this once per branch
--   tree, by hand, with a new password for each. No password is ever written in the repo.
--
-- SUMMARY
--
--   - app_user: the app itself. Row-level security limits it to the asking person's rows.
--   - auth_service: Better Auth only. It reaches the sign-in tables and nothing else.
--   - account_eraser: the nightly erasure only. Migration 0008 lets it delete accounts unused for
--     12 months, and nothing else.
--   - None of them can bypass row-level security, create roles or create databases.
--
-- THE DETAIL, FOR DEVELOPERS
--
--   Made in SQL, never in Neon's console, CLI or API
--     Neon gives roles made those ways neon_superuser membership, which carries BYPASSRLS and would
--     switch row-level security off without a sound (https://neon.com/docs/manage/roles).
--   The passwords
--     Neon needs at least 60 bits of entropy. Use 20 or more random characters from a password
--     manager. Replace each placeholder in the SQL Editor only; never save the filled-in copy.
--   Where
--     Run on eudr-plot-dev's main branch before its first migration (plan 4, task 4), then on
--     eudr-plot-prod's production branch at launch (task 21). Child branches made or reset later
--     copy the roles with their passwords. account_eraser came later (task 21, step 4a): a branch
--     made before it needs that statement alone, before migration 0008 runs there.
--   Grants
--     None here. Each migration grants rights to these roles by name.
--
-- → ../scripts/rls.mjs
-- → ../docs/plans/4-finish/finish-tasks.md
-- ====================================================================================================

create role app_user with login password 'REPLACE_WITH_APP_USER_PASSWORD'
  nosuperuser nocreatedb nocreaterole nobypassrls;

create role auth_service with login password 'REPLACE_WITH_AUTH_SERVICE_PASSWORD'
  nosuperuser nocreatedb nocreaterole nobypassrls;

create role account_eraser with login password 'REPLACE_WITH_ACCOUNT_ERASER_PASSWORD'
  nosuperuser nocreatedb nocreaterole nobypassrls;

-- The check: three rows, rolbypassrls false.
select rolname, rolbypassrls from pg_roles where rolname in ('app_user', 'auth_service', 'account_eraser');
