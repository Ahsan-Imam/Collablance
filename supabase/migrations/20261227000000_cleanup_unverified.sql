-- Daily cleanup of unverified accounts, as the privacy policy promises:
-- "Unverified accounts are automatically deleted after 30 days".
-- Runs inside the database with pg_cron (no endpoint or secret needed).

create extension if not exists pg_cron;

-- Deletes accounts that never confirmed their email (or phone), never signed
-- in, are over 30 days old, aren't platform admins and have no activity.
-- The activity checks are a safety net: such an account can't normally act,
-- and a hard delete would cascade into anything it owned.
-- One account at a time, so a single failure is logged and skipped.
create or replace function cleanup_unverified_accounts()
returns integer language plpgsql security definer set search_path = public, auth as $$
declare
  r record;
  n integer := 0;
begin
  for r in
    select u.id from auth.users u
    where u.email_confirmed_at is null and u.phone_confirmed_at is null
      and u.last_sign_in_at is null
      and u.deleted_at is null
      and u.created_at < now() - interval '30 days'
      and not exists (select 1 from platform_admins x where x.user_id = u.id)
      and not exists (select 1 from projects x where x.owner_id = u.id)
      and not exists (select 1 from collectives x where x.owner_id = u.id)
      and not exists (select 1 from collective_members x where x.user_id = u.id)
      and not exists (select 1 from project_applications x where x.applied_by = u.id)
      and not exists (select 1 from project_messages x where x.user_id = u.id)
      and not exists (select 1 from milestone_payments x where x.payer_id = u.id)
    limit 500
  loop
    begin
      delete from auth.users where id = r.id;
      n := n + 1;
    exception when others then
      raise warning 'cleanup_unverified_accounts skipped %: %', r.id, sqlerrm;
    end;
  end loop;
  return n;
end $$;
revoke execute on function cleanup_unverified_accounts() from public, anon, authenticated;

-- Every day at 03:30 UTC (09:00 IST). Re-running this migration replaces the job.
select cron.unschedule(jobid) from cron.job where jobname = 'cleanup-unverified-accounts';
select cron.schedule('cleanup-unverified-accounts', '30 3 * * *', 'select public.cleanup_unverified_accounts()');
