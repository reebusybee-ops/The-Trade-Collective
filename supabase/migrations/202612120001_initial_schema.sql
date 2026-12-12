-- The Trade Collective: initial schema and access-control policies
-- Run this file in Supabase SQL Editor while signed in as the project owner.

create extension if not exists pgcrypto;

do $$ begin
  create type public.member_role as enum ('student', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.membership_state as enum ('not_submitted', 'pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.access_request_state as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  role public.member_role not null default 'student',
  membership_status public.membership_state not null default 'not_submitted',
  created_at timestamptz not null default now()
);

create table if not exists public.access_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  vt_uid text not null check (length(trim(vt_uid)) between 2 and 100),
  status public.access_request_state not null default 'pending',
  admin_note text,
  reviewed_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create unique index if not exists one_pending_access_request_per_user
  on public.access_requests(user_id) where status = 'pending';

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text,
  module_name text not null default 'Session 1',
  lesson_number integer not null check (lesson_number > 0),
  content_md text,
  is_published boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists lessons_published_order
  on public.lessons(is_published, module_name, lesson_number);

-- Create a profile automatically after Supabase Auth creates a user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), '')
  )
  on conflict (id) do update
    set email = excluded.email,
        display_name = coalesce(public.profiles.display_name, excluded.display_name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- SECURITY DEFINER avoids recursive profile RLS checks inside this helper.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Sync a member's gate status from the latest reviewed request event.
create or replace function public.sync_membership_from_access_request()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set membership_status = case new.status
    when 'pending' then 'pending'::public.membership_state
    when 'approved' then 'approved'::public.membership_state
    when 'rejected' then 'rejected'::public.membership_state
  end
  where id = new.user_id;
  return new;
end;
$$;

drop trigger if exists sync_profile_membership_after_request on public.access_requests;
create trigger sync_profile_membership_after_request
  after insert or update of status on public.access_requests
  for each row execute procedure public.sync_membership_from_access_request();

alter table public.profiles enable row level security;
alter table public.access_requests enable row level security;
alter table public.lessons enable row level security;

-- The authenticated member can read their own profile. Admin reads are controlled by is_admin().
drop policy if exists profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

-- There is deliberately no client-side INSERT/UPDATE policy for profiles:
-- role and membership status are controlled by database triggers / the project owner.

drop policy if exists access_requests_read_self_or_admin on public.access_requests;
create policy access_requests_read_self_or_admin on public.access_requests
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists access_requests_submit_own on public.access_requests;
create policy access_requests_submit_own on public.access_requests
  for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');

drop policy if exists access_requests_admin_review on public.access_requests;
create policy access_requests_admin_review on public.access_requests
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists lessons_read_published_for_verified_members on public.lessons;
create policy lessons_read_published_for_verified_members on public.lessons
  for select to authenticated
  using (
    (is_published = true and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.membership_status = 'approved'
    ))
    or public.is_admin()
  );

drop policy if exists lessons_admin_insert on public.lessons;
create policy lessons_admin_insert on public.lessons
  for insert to authenticated
  with check (public.is_admin() and created_by = auth.uid());

drop policy if exists lessons_admin_update on public.lessons;
create policy lessons_admin_update on public.lessons
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists lessons_admin_delete on public.lessons;
create policy lessons_admin_delete on public.lessons
  for delete to authenticated
  using (public.is_admin());

grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update on public.access_requests to authenticated;
grant select, insert, update, delete on public.lessons to authenticated;

-- IMPORTANT: Promote the first administrator manually from the SQL Editor:
-- 1) Find your profile: select id, email, role from public.profiles;
-- 2) Replace the UUID below with your own profile id, then run:
-- update public.profiles set role = 'admin' where id = 'YOUR-AUTH-USER-UUID';
-- Never allow public sign-up metadata to set role = admin.
