-- ====================================================================================================
-- PURPOSE
--
--   Keeps the daily limit on AI calls honest: the running app can add to a person's count for the
--   day but never lower it or wipe it, so a bug cannot hand anyone a fresh allowance.
--
-- SUMMARY
--
--   - app_user loses the right to delete from app.ai_calls.
--   - Any update that lowers a count, or moves it to another day, is refused.
--   - Erasing an account still erases its counts (see below).
--
-- THE DETAIL, FOR DEVELOPERS
--
--   Why (review finding T4-R8, owner 2026-11-17)
--     0001 granted app_user full rights here, so the 20-a-day cap rested on app code alone.
--   How counts are still erased
--     Task 7's migration links ai_calls.user_id to Better Auth's user table with on delete cascade.
--     Postgres runs a cascade with the referencing table owner's rights, not app_user's, so "delete my
--     data" (task 9) removes the counts without app_user holding delete. The nightly 12-month erasure
--     (task 10) runs as the owner.
--   Why a trigger
--     A row rule cannot compare a row's old and new values; a trigger can.
--
-- → ../../docs/plans/4-finish/finish-tasks.md
-- ====================================================================================================

revoke delete on app.ai_calls from app_user;

create function app.ai_calls_count_up() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.calls < old.calls or new.day <> old.day then
    raise exception 'an AI-call count can only go up, on its own day';
  end if;
  return new;
end
$$;

create trigger ai_calls_count_up before update on app.ai_calls
  for each row execute function app.ai_calls_count_up();
