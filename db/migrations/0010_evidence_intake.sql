-- PURPOSE
-- Keep a shipment and every citation private to one account for 24 hours.
-- SUMMARY
-- Bounded upload bytes live beside extraction state. A rollback, expired batch
-- or erased account therefore leaves no files in a separate object store.

create table app.intake_batches (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references auth."user"(id) on delete cascade,
  client_key uuid not null,
  created_at timestamptz not null default statement_timestamp(),
  expires_at timestamptz not null default statement_timestamp() + interval '24 hours',
  revision integer not null default 1 check (revision > 0),
  unique (user_id, client_key)
);
create index intake_expiry on app.intake_batches(expires_at);
alter table app.intake_batches enable row level security;
alter table app.intake_batches force row level security;
create policy intake_owner on app.intake_batches to app_user
  using (user_id = nullif(current_setting('app.user_id', true), '') and expires_at > statement_timestamp())
  with check (user_id = nullif(current_setting('app.user_id', true), '') and expires_at > statement_timestamp());
grant select, insert (user_id, client_key), update (revision) on app.intake_batches to app_user;

create table app.intake_sources (
  batch_id uuid not null references app.intake_batches(id) on delete cascade,
  id uuid not null default gen_random_uuid(),
  client_key text not null,
  name text not null,
  input_kind text not null check (input_kind in ('file', 'paste')),
  digest text not null,
  content bytea check (octet_length(content) <= 4194304),
  state text not null default 'pending' check (state in ('pending','ready','needs_review')),
  reason text,
  primary key (batch_id, id),
  unique (batch_id, client_key),
  check (state <> 'pending' or content is not null)
);
alter table app.intake_sources enable row level security;
alter table app.intake_sources force row level security;
create policy intake_source_owner on app.intake_sources to app_user
  using (exists (select 1 from app.intake_batches b where b.id = batch_id))
  with check (exists (select 1 from app.intake_batches b where b.id = batch_id));
grant select, insert, update (content, state, reason) on app.intake_sources to app_user;

-- A source fragment carries its locator. Candidate, evidence and turn payloads
-- evolve independently, but every lookup of one must include its batch.
create table app.intake_records (
  batch_id uuid not null references app.intake_batches(id) on delete cascade,
  id uuid not null default gen_random_uuid(),
  kind text not null check (kind in ('fragment','candidate','evidence','conversation','turn')),
  source_id uuid,
  parent_id uuid,
  client_key text,
  payload jsonb not null,
  primary key (batch_id,id),
  foreign key (batch_id,source_id) references app.intake_sources(batch_id,id) on delete cascade,
  foreign key (batch_id,parent_id) references app.intake_records(batch_id,id) on delete cascade,
  check (kind <> 'fragment' or source_id is not null),
  check (kind <> 'turn' or (parent_id is not null and client_key is not null)),
  unique (batch_id,parent_id,client_key)
);
alter table app.intake_records enable row level security;
alter table app.intake_records force row level security;
create policy intake_record_owner on app.intake_records to app_user
  using (exists (select 1 from app.intake_batches b where b.id = batch_id))
  with check (exists (select 1 from app.intake_batches b where b.id = batch_id));
grant select, insert, update (payload) on app.intake_records to app_user;

-- The cleanup login can identify and delete expired roots only.
grant usage on schema app to account_eraser;
grant select (expires_at), delete on app.intake_batches to account_eraser;
create policy intake_expired_read on app.intake_batches for select to account_eraser
  using (expires_at <= statement_timestamp());
create policy intake_expired_delete on app.intake_batches for delete to account_eraser
  using (expires_at <= statement_timestamp());
