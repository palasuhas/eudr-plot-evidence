-- ====================================================================================================
-- PURPOSE
--
--   The first shape of Deforest Lens's database: a place for a signed-in person's saved plots, their dated
--   results and their daily count of AI calls, and a label that says which environment a page is
--   talking to. Every table lets a person reach only their own rows, enforced by the database itself.
--
-- SUMMARY
--
--   - Two schemas: app for Deforest Lens's own tables, auth for Better Auth's sign-in tables (added in task 7).
--   - Four tables: setup_check, plots, results and ai_calls.
--   - Row-level security is switched on and forced on every table, so even the table's owner obeys it
--     unless it holds BYPASSRLS.
--
-- THE DETAIL, FOR DEVELOPERS
--
--   app.user_id
--     A per-transaction setting the app's one database helper sets (task 5). Each policy compares
--     it with the row's user_id. With no setting, current_setting(..., true) is null, so no row
--     matches: a query that skips the helper sees nothing.
--   user_id is text, with no foreign key yet
--     Better Auth's user table and its text ids arrive in task 7, whose migration adds the keys.
--   results (plot_id, user_id) references plots (id, user_id)
--     A foreign key check is not filtered by row-level security, so without the pair a person could
--     attach a result to someone else's plot id. The pair makes the plot's owner and the result's
--     owner the same person.
--   setup_check
--     One label per environment, read by task 6's page. Every app_user may read it; nobody but the
--     migration owner writes it.
--   auth
--     Empty for now. Only auth_service gets in; app_user is never granted it.
--   Not here
--     The original file of a saved result (task 26) and Better Auth's tables (task 7) come with
--     their own migrations.
--
-- → ../../scripts/rls.mjs
-- → ../../docs/plans/4-finish/finish.md
-- ====================================================================================================

-- app may exist already: scripts/migrate.mjs makes it to hold its ledger, app.migrations.
create schema if not exists app;
create schema auth;

create table app.setup_check (
  label text primary key
);

create table app.plots (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  name text not null,
  outline jsonb not null,
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create table app.results (
  id uuid primary key default gen_random_uuid(),
  plot_id uuid not null,
  user_id text not null,
  looked_up_at timestamptz not null,
  lines jsonb not null,
  ran_on_commit text not null,
  foreign key (plot_id, user_id) references app.plots (id, user_id) on delete cascade
);

create index results_plot on app.results (plot_id);

create table app.ai_calls (
  user_id text not null,
  day date not null,
  calls integer not null default 0 check (calls >= 0),
  primary key (user_id, day)
);

alter table app.setup_check enable row level security;
alter table app.setup_check force row level security;
alter table app.plots enable row level security;
alter table app.plots force row level security;
alter table app.results enable row level security;
alter table app.results force row level security;
alter table app.ai_calls enable row level security;
alter table app.ai_calls force row level security;

create policy setup_check_read on app.setup_check for select to app_user using (true);

create policy own_plots on app.plots for all to app_user
  using (user_id = current_setting('app.user_id', true))
  with check (user_id = current_setting('app.user_id', true));

create policy own_results on app.results for all to app_user
  using (user_id = current_setting('app.user_id', true))
  with check (user_id = current_setting('app.user_id', true));

create policy own_ai_calls on app.ai_calls for all to app_user
  using (user_id = current_setting('app.user_id', true))
  with check (user_id = current_setting('app.user_id', true));

grant usage on schema app to app_user;
grant select on app.setup_check to app_user;
grant select, insert, update, delete on app.plots, app.results, app.ai_calls to app_user;

grant usage on schema auth to auth_service;
