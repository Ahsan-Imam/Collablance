-- Trust pack: in-app notifications, user reports, trust badges, account deletion.
-- Additive. Safe to re-run.

-- ─────────────────────────────────────────────────────────────
-- 1. In-app notifications. Written only by the server (lib/notify.js, service
--    role); a user can read their own and mark them read, nothing else.
-- ─────────────────────────────────────────────────────────────
create table if not exists notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  title      text not null,
  body       text,
  link       text,
  read_at    timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_recent on notifications (user_id, created_at desc);
alter table notifications enable row level security;

drop policy if exists "notifications: own read" on notifications;
create policy "notifications: own read"
  on notifications for select to authenticated using (user_id = auth.uid());

drop policy if exists "notifications: own mark read" on notifications;
create policy "notifications: own mark read"
  on notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Only read_at can change
revoke insert, update, delete on notifications from anon, authenticated;
grant update (read_at) on notifications to authenticated;

-- ─────────────────────────────────────────────────────────────
-- 2. Reports of a user, team or project. Users can file; only admins
--    (service role, /admin/reports) can read or resolve.
-- ─────────────────────────────────────────────────────────────
create table if not exists reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('user', 'team', 'project')),
  target_id   uuid not null,
  reason      text not null check (reason in ('spam', 'scam', 'harassment', 'inappropriate', 'fake', 'other')),
  details     text check (char_length(details) <= 1000),
  status      text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  resolved_by uuid references auth.users(id),
  resolved_at timestamptz,
  created_at  timestamptz not null default now()
);
-- One open report per person per target, so a button can't be spammed
create unique index if not exists reports_one_open on reports (reporter_id, target_type, target_id) where status = 'open';
alter table reports enable row level security;

drop policy if exists "reports: file own" on reports;
create policy "reports: file own"
  on reports for insert to authenticated
  with check (reporter_id = auth.uid() and status = 'open' and resolved_by is null and resolved_at is null);

-- ─────────────────────────────────────────────────────────────
-- 3. Trust badges. Booleans only: never exposes emails or account ids.
--    payment_verified = has funded at least one milestone (like Upwork's badge).
-- ─────────────────────────────────────────────────────────────
create or replace function trust_badges(ids uuid[])
returns table (user_id uuid, email_verified boolean, payouts_ready boolean, payment_verified boolean)
language sql stable security definer set search_path = public as $$
  select u.id,
         u.email_confirmed_at is not null,
         exists (select 1 from payout_accounts pa where pa.user_id = u.id),
         exists (select 1 from milestone_payments mp where mp.payer_id = u.id and mp.status in ('paid', 'released'))
  from auth.users u
  where u.id = any(ids) and u.deleted_at is null and cardinality(ids) <= 100
$$;
revoke execute on function trust_badges(uuid[]) from public;
grant execute on function trust_badges(uuid[]) to anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- 4. Account deletion. The account is soft-deleted in Supabase Auth and the
--    profile anonymised, so shared records (projects, contracts, payments)
--    stay intact for the other side and the retention period. Set by the
--    server only (/api/account).
-- ─────────────────────────────────────────────────────────────
alter table profiles add column if not exists deleted_at timestamptz;

create or replace function guard_profile_deletion()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if new.deleted_at is distinct from old.deleted_at then
    raise exception 'Use account settings to delete your account';
  end if;
  return new;
end $$;
revoke execute on function guard_profile_deletion() from public, anon, authenticated;

drop trigger if exists profiles_deletion_guard on profiles;
create trigger profiles_deletion_guard
  before update on profiles
  for each row execute function guard_profile_deletion();

notify pgrst, 'reload schema';
