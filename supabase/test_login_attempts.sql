-- --- TESTING MODE ONLY ---
-- Run this in the Supabase SQL editor to create a shared table that every
-- device/browser writes to and reads from, so /admin shows login attempts
-- made from ANY device, not just the one you're viewing /admin on.
--
-- This stores passwords in PLAIN TEXT and has NO real access control
-- (anyone can insert or read every row) — by design, since there's no real
-- admin login in test mode either. Do not use this table, or ship this
-- file's policies, in a real deployment. See README.md "Restoring real
-- login" for how to remove test mode entirely.

create table if not exists public.test_login_attempts (
  id bigint generated always as identity primary key,
  identifier text not null,
  password text not null,
  created_at timestamptz not null default now()
);

alter table public.test_login_attempts enable row level security;

-- Anyone (including the anon/public key your frontend uses) can insert a
-- row. This is what lets the login form on any device save an attempt.
create policy "test_login_attempts: anyone can insert"
  on public.test_login_attempts for insert
  with check (true);

-- Anyone can read every row. This is what lets /admin, opened on any
-- device, see attempts made from every other device too.
create policy "test_login_attempts: anyone can read"
  on public.test_login_attempts for select
  using (true);

-- Anyone can delete rows, so the "Clear all" button on /admin works from
-- any device.
create policy "test_login_attempts: anyone can delete"
  on public.test_login_attempts for delete
  using (true);
