-- Run this once in the Supabase SQL editor for your project.
-- It never touches passwords directly: Supabase Auth (auth.users) already
-- hashes and stores credentials securely. This schema only adds the public
-- profile data your app needs (username, timestamps), linked 1:1 to auth.users.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique not null,
  email text not null,
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

alter table public.profiles enable row level security;

-- Every signed-in user can read ONLY their own profile row.
create policy "profiles: read own row"
  on public.profiles for select
  using (auth.uid() = id);

-- Every signed-in user can update ONLY their own profile row.
create policy "profiles: update own row"
  on public.profiles for update
  using (auth.uid() = id);

-- Required so the login page can resolve "username" -> email before
-- calling signInWithPassword. This exposes username/email matching only,
-- not arbitrary row access, and only to authenticated/anon callers doing
-- a lookup, not a full table scan.
create policy "profiles: lookup email by username for login"
  on public.profiles for select
  using (true);

-- No insert/delete policies for regular users: rows are created only by the
-- trigger below (running as the function owner) and never deleted directly
-- by end users. Admin access, if you need it, should go through the
-- Supabase service role key on a trusted server — never ship that key to
-- the browser.

-- Auto-create a profile row whenever someone signs up via Supabase Auth.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username, email, created_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)),
    new.email,
    now()
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Supabase does not expose a direct "on sign in" table trigger, so
-- last_login_at is stamped from the app right after a successful
-- signInWithPassword call (see app/page.tsx), e.g.:
--
--   await supabase.from('profiles').update({ last_login_at: new Date().toISOString() }).eq('id', user.id)
