-- ====================================================================================================
-- PURPOSE
--
--   Gives Deforest Lens accounts: the tables Better Auth keeps people, their sign-ins and its rate-limit counts
--   in, reachable only by the sign-in service's own database role. Every saved plot, result and
--   AI-call count now belongs to a real account, and goes when that account is deleted.
--
-- SUMMARY
--
--   - Better Auth's five tables, in the auth schema, with row-level security forced like every
--     other table; only auth_service may use them.
--   - auth_service looks in the auth schema first, so Better Auth finds its tables by name.
--   - plots, results and ai_calls point at the account that owns them; deleting the account
--     deletes them (plan 4, task 7, for "delete my data" in task 9).
--
-- THE DETAIL, FOR DEVELOPERS
--
--   The table definitions
--     Better Auth 1.7.19's own generator (getMigrations' compileMigrations, with email and password
--     on and rate limits stored in the database), run read-only against eudr-plot-dev's local
--     branch on 2026-11-17; copied unchanged apart from the auth. prefix. Column names are Better
--     Auth's, in camelCase, so they are quoted.
--   A policy for auth_service on every row
--     Better Auth reads any person's row while signing them in, so the row rule cannot narrow by
--     person. Forcing row-level security still matters: app_user, or any role added later, sees
--     nothing without a policy of its own.
--   alter role auth_service set search_path
--     Better Auth, given a pg pool, names its tables without a schema. Neon's pooler does not pass
--     a search_path from the connection string, so the role carries it.
--   on delete cascade into app
--     app_user holds no delete right on app.ai_calls (0003), so the cascade is how an erased account
--     takes its AI-call counts with it. The cascade runs as the tables' owner.
--   Rows made before this file
--     Adding the foreign keys fails if app holds a row whose user_id names no account; the whole
--     file then rolls back. scripts/row-rules-check.mjs cleans up after itself, so none should.
--
-- → ../../scripts/sign-in-check.mjs
-- → ../../scripts/row-rules-check.mjs
-- → ../../docs/plans/4-finish/finish-tasks.md
-- ====================================================================================================

create table auth."user" ("id" text not null primary key, "name" text not null, "email" text not null unique, "emailVerified" boolean not null, "image" text, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz default CURRENT_TIMESTAMP not null);

create table auth."session" ("id" text not null primary key, "expiresAt" timestamptz not null, "token" text not null unique, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz not null, "ipAddress" text, "userAgent" text, "userId" text not null references auth."user" ("id") on delete cascade);

create table auth."account" ("id" text not null primary key, "accountId" text not null, "providerId" text not null, "userId" text not null references auth."user" ("id") on delete cascade, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz, "scope" text, "password" text, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz not null);

create table auth."verification" ("id" text not null primary key, "identifier" text not null, "value" text not null, "expiresAt" timestamptz not null, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz default CURRENT_TIMESTAMP not null);

create table auth."rateLimit" ("id" text not null primary key, "key" text not null unique, "count" integer not null, "lastRequest" bigint not null);

create index "session_userId_idx" on auth."session" ("userId");
create index "account_userId_idx" on auth."account" ("userId");
create index "verification_identifier_idx" on auth."verification" ("identifier");

alter table auth."user" enable row level security;
alter table auth."user" force row level security;
alter table auth."session" enable row level security;
alter table auth."session" force row level security;
alter table auth."account" enable row level security;
alter table auth."account" force row level security;
alter table auth."verification" enable row level security;
alter table auth."verification" force row level security;
alter table auth."rateLimit" enable row level security;
alter table auth."rateLimit" force row level security;

create policy auth_service_all on auth."user" for all to auth_service using (true) with check (true);
create policy auth_service_all on auth."session" for all to auth_service using (true) with check (true);
create policy auth_service_all on auth."account" for all to auth_service using (true) with check (true);
create policy auth_service_all on auth."verification" for all to auth_service using (true) with check (true);
create policy auth_service_all on auth."rateLimit" for all to auth_service using (true) with check (true);

grant select, insert, update, delete
  on auth."user", auth."session", auth."account", auth."verification", auth."rateLimit"
  to auth_service;

alter role auth_service set search_path = auth;

alter table app.plots add constraint plots_user foreign key (user_id) references auth."user" ("id") on delete cascade;
alter table app.results add constraint results_user foreign key (user_id) references auth."user" ("id") on delete cascade;
alter table app.ai_calls add constraint ai_calls_user foreign key (user_id) references auth."user" ("id") on delete cascade;
