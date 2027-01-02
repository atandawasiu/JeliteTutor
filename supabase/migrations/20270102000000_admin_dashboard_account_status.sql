-- Admin dashboard support: learner account status + admin policies.
-- Apply once in the Supabase SQL editor (or `supabase db push`).
-- Every statement is idempotent, so it is safe to re-run.

alter table public.profiles
  add column if not exists account_status text not null default 'active',
  add column if not exists suspended_at timestamptz,
  add column if not exists suspended_reason text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_account_status_check'
  ) then
    alter table public.profiles
      add constraint profiles_account_status_check
      check (account_status in ('active', 'suspended'));
  end if;
end $$;

create index if not exists profiles_account_status_idx on public.profiles (account_status);

-- Administrators (rows in user_roles with role 'admin') can update any profile.
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles'
      and policyname = 'Admins can update any profile'
  ) then
    create policy "Admins can update any profile"
      on public.profiles for update
      to authenticated
      using (public.has_role(auth.uid(), 'admin'))
      with check (public.has_role(auth.uid(), 'admin'));
  end if;
end $$;

-- Administrators manage role assignments from the dashboard.
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'user_roles'
      and policyname = 'Admins manage user roles'
  ) then
    create policy "Admins manage user roles"
      on public.user_roles for all
      to authenticated
      using (public.has_role(auth.uid(), 'admin'))
      with check (public.has_role(auth.uid(), 'admin'));
  end if;
end $$;

-- Administrators can append dashboard actions to the audit trail.
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'audit_logs'
      and policyname = 'Admins can write audit logs'
  ) then
    create policy "Admins can write audit logs"
      on public.audit_logs for insert
      to authenticated
      with check (public.has_role(auth.uid(), 'admin'));
  end if;
end $$;

-- Guard rails: an admin can never demote themselves, and the platform always keeps one admin.
create or replace function public.guard_admin_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  remaining integer;
begin
  if old.role = 'admin' and (tg_op = 'DELETE' or new.role <> 'admin') then
    if auth.uid() is not null and auth.uid() = old.user_id then
      raise exception 'You cannot remove your own administrator role';
    end if;
    select count(*) into remaining from public.user_roles where role = 'admin';
    if remaining = 0 then
      raise exception 'At least one administrator must remain';
    end if;
  end if;
  return null;
end;
$$;

drop trigger if exists guard_admin_role_change on public.user_roles;
create trigger guard_admin_role_change
  after delete or update on public.user_roles
  for each row execute function public.guard_admin_role_change();

-- Helper for database-level suspension checks (use it inside RLS policies if you want
-- suspended learners blocked from reading/writing data even with a valid session token):
--   using (public.is_account_active(auth.uid()) and <existing condition>)
create or replace function public.is_account_active(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select account_status = 'active' from public.profiles where id = _user_id),
    true
  );
$$;
