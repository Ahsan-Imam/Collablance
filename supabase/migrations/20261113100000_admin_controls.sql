-- Admin controls: removing a project, and keeping platform admins out of team
-- invites. Blocking a user needs no schema: it uses Supabase Auth's ban.
-- Additive. Safe to re-run.

-- ─────────────────────────────────────────────────────────────
-- 1. Removing a project hides it instead of erasing it, so the full record
--    (milestones, payments, chat, disputes) stays as the backup and for the
--    3-year retention in the privacy policy. Only the server (service role,
--    from /api/admin) sets these columns.
-- ─────────────────────────────────────────────────────────────
alter table projects add column if not exists removed_at timestamptz;
alter table projects add column if not exists removed_by uuid references auth.users(id);
alter table projects add column if not exists removed_reason text;

create or replace function guard_project_removal()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    new.removed_at := null;
    new.removed_by := null;
    new.removed_reason := null;
  elsif (new.removed_at, new.removed_by, new.removed_reason)
        is distinct from (old.removed_at, old.removed_by, old.removed_reason) then
    raise exception 'Only a platform admin can remove or restore a project';
  end if;
  return new;
end $$;
revoke execute on function guard_project_removal() from public, anon, authenticated;

drop trigger if exists projects_removal_guard on projects;
create trigger projects_removal_guard
  before insert or update on projects
  for each row execute function guard_project_removal();

-- A removed project is invisible to everyone but the server. Milestones, chat,
-- contracts and the rest check access through projects, so they vanish with it.
drop policy if exists "projects: public read" on projects;
create policy "projects: public read"
  on projects for select using (removed_at is null);

-- ─────────────────────────────────────────────────────────────
-- 2. A platform admin account can't be invited to a team. The message doesn't
--    say why, so it doesn't reveal who is an admin.
-- ─────────────────────────────────────────────────────────────
create or replace function guard_invite_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from platform_admins pa where pa.user_id = new.invited_user_id) then
    raise exception 'This person can''t be invited';
  end if;
  return new;
end $$;
revoke execute on function guard_invite_insert() from public, anon, authenticated;

drop trigger if exists team_invites_guard on team_invites;
create trigger team_invites_guard
  before insert on team_invites
  for each row execute function guard_invite_insert();

notify pgrst, 'reload schema';
