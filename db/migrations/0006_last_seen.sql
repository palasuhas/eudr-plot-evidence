-- ====================================================================================================
-- PURPOSE
--
--   Deforest Lens erases an account nobody has used for 12 months (the owner's rule, plan 4). To do that it
--   has to know when each account was last used. This records it on the account itself, every time
--   its owner signs in or their sign-in is renewed.
--
-- SUMMARY
--
--   - Each account gains "lastSeenAt": when it last signed in or used a session.
--   - Set by the database whenever a session is made or renewed, so no app code can forget it.
--   - Existing accounts start from when they were made.
--
-- THE DETAIL, FOR DEVELOPERS
--
--   Why not read auth."session"
--     Signing out deletes the session row, and expired ones are cleared, so sessions cannot say
--     when someone last signed in. The account row outlives them.
--   Insert or update
--     Better Auth renews a session in place (its expiresAt moves on) while someone keeps using Deforest Lens,
--     without a new sign-in. Counting renewals too means an account in steady use is never
--     erased; the privacy page can say "not used for 12 months".
--   The trigger runs as the role writing the session, auth_service, which may update auth."user"
--     (0005). security invoker (the default) and an empty search_path, as 0003's trigger.
--   Better Auth and the extra column
--     Better Auth names the columns it reads and writes, so it neither reads nor clears this one.
--
-- → ../jobs/erase-inactive.sql
-- → ../../scripts/erase-inactive-check.mjs
-- → ../../docs/plans/4-finish/finish-tasks.md
-- ====================================================================================================

alter table auth."user" add column "lastSeenAt" timestamptz;
update auth."user" set "lastSeenAt" = "createdAt";
alter table auth."user" alter column "lastSeenAt" set default now();
alter table auth."user" alter column "lastSeenAt" set not null;

create function auth.session_seen() returns trigger
language plpgsql set search_path = '' as $$
begin
  update auth."user" set "lastSeenAt" = now() where id = new."userId";
  return new;
end
$$;

create trigger session_seen after insert or update on auth."session"
  for each row execute function auth.session_seen();
