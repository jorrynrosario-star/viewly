# Viewly

A login-gated vertical video page: Next.js (App Router) + Tailwind CSS on the
front end, Supabase for authentication and the user database.

The branding here is original (no Instagram/Meta assets or marks) — swap the
name, colors, and logo in `app/page.tsx` and `tailwind.config.js` for your own.

## What's included

- **Login / register / password reset** — `app/page.tsx`, backed by Supabase
  Auth (`supabase.auth.signUp`, `signInWithPassword`, `resetPasswordForEmail`,
  `updateUser`). Users can log in with either their email or username.
- **Route protection** — `middleware.ts` checks the session on every request
  and redirects anyone without a valid session away from `/video` straight to
  the login page; `app/video/page.tsx` re-checks server-side as a second
  layer, so the protected page is never rendered with real content for a
  logged-out request.
- **Video page** — `app/video/video-player.tsx`, a full-screen 9:16 player
  (object-cover, autoplay, loop, mute/unmute, play/pause, logout) using your
  uploaded video at `public/video/presentation.mp4`.
- **Database schema** — `supabase/schema.sql`: a `profiles` table (id,
  username, email, created_at, last_login_at) linked 1:1 to Supabase's own
  `auth.users`, with Row Level Security policies and a trigger that creates a
  profile row automatically on sign-up.

## Security notes (read before deploying)

- Passwords are never stored or handled by this code directly — Supabase Auth
  hashes and stores them, and the app only ever calls Supabase's auth
  methods.
- Only two values are exposed to the browser:
  `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. The anon key
  is designed to be public; it can only do what your RLS policies allow.
  **Never** add the `service_role` key to any client-side file or to
  `NEXT_PUBLIC_*` env vars — if you need admin-level access later, do it from
  a server-only API route using a server-only env var (no `NEXT_PUBLIC_`
  prefix).
- RLS is enabled on `profiles`, and each user can only read/update their own
  row (`auth.uid() = id`). One exception: a `select` policy allows looking up
  an email by username so people can log in with a username — it exposes
  matching rows for that lookup only, not a free-for-all read of every
  column for every user.
- There's no separate "admin" role wired up in this starter. If you need an
  admin dashboard that can see all users, build it as a protected server
  route that uses the service role key server-side only, and gate it with
  your own check (e.g. an `is_admin` column you set manually in the
  dashboard, checked in a Route Handler before using the service key).

## Setup

1. **Create a Supabase project** at supabase.com (free tier is fine).
2. In the Supabase dashboard, go to the **SQL Editor** and run the contents
   of `supabase/schema.sql`.
3. In **Authentication -> Providers**, make sure Email is enabled. In
   **Authentication -> URL Configuration**, add your site's URL (and
   `http://localhost:3000` for local dev) to the redirect allow-list, since
   the password-reset email links back to `/auth/update-password`.
4. Copy `.env.example` to `.env.local` and fill in your project's URL and
   anon key (Project Settings -> API).
5. Install dependencies and run locally:

   ```bash
   npm install
   npm run dev
   ```

   Visit `http://localhost:3000`.

## Deploying

Any Next.js host works (Vercel is the simplest):

1. Push this project to a Git repo.
2. Import it on Vercel (or your host of choice).
3. Add the two env vars from `.env.local` in the host's environment variable
   settings — the same two, nothing else.
4. Deploy. Add the deployed URL to Supabase's redirect allow-list (same place
   as step 3 above) so password-reset links work in production too.

## Customizing

- **Brand name/logo/colors**: `app/page.tsx` (markup) and
  `tailwind.config.js` (the `viewly` color palette).
- **Video file**: replace `public/video/presentation.mp4` with your own,
  keeping the same filename, or update the `src` in
  `app/video/video-player.tsx`.
- **Email templates** (confirmation, password reset) can be customized in
  Supabase dashboard -> Authentication -> Email Templates.

## ⚠️ Currently in testing mode — login is NOT real

Right now this project accepts **any** non-empty username/password and lets
you straight through to `/video`. Nothing is checked against Supabase, no
session is created, and `/video` is reachable by anyone who has the URL,
logged in or not. This is meant only for trying out the UI and video player
without needing a configured Supabase project first.

**Do not deploy it publicly like this** — anyone who finds the URL can watch
the video and no account data is verified at all.

### Restoring real login

When you're ready to turn real authentication back on, make these three
changes (this undoes everything in "testing mode"):

**1. `middleware.ts`** — replace the whole file with:

```ts
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value: '', ...options });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isProtectedRoute = request.nextUrl.pathname.startsWith('/video');
  const isAuthPage = request.nextUrl.pathname === '/';

  if (isProtectedRoute && !user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/';
    redirectUrl.searchParams.set('redirectedFrom', '/video');
    return NextResponse.redirect(redirectUrl);
  }

  if (isAuthPage && user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/video';
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

export const config = {
  matcher: ['/', '/video/:path*'],
};
```

**2. `app/video/page.tsx`** — replace the whole file with:

```tsx
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import VideoPlayer from './video-player';

export default async function VideoPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/');
  }

  return <VideoPlayer />;
}
```

**3. `app/page.tsx`** — in `handleLogin`, replace the body with the real
Supabase check (look up email by username if needed, call
`supabase.auth.signInWithPassword`, then redirect only on success):

```ts
async function handleLogin(e: FormEvent) {
  e.preventDefault();
  setError(null);
  setNotice(null);
  setLoading(true);
  try {
    const email = await resolveEmailForIdentifier(identifier.trim());
    if (!email) {
      setError('We couldn\u2019t find an account with those details.');
      return;
    }
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) {
      setError('Incorrect username/email or password.');
      return;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from('profiles')
        .update({ last_login_at: new Date().toISOString() })
        .eq('id', user.id);
    }
    const redirectedFrom = searchParams.get('redirectedFrom') || '/video';
    router.push(redirectedFrom);
    router.refresh();
  } finally {
    setLoading(false);
  }
}
```

`resolveEmailForIdentifier` is already in the file, just currently unused.

### Viewing saved test login attempts

While in test mode, every login attempt (username/email + password, as
typed) is saved to **this browser's** localStorage — nothing is sent to a
server or to Supabase. View them at `/admin` (e.g.
`http://localhost:3000/admin`): it lists each attempt with a "Show
passwords" toggle and a "Clear all" button.

This page has no admin login of its own — anyone who opens `/admin` in that
browser can see it. It's for your own local testing only and should be
deleted (the `app/admin` folder and `lib/test-logins.ts`) before any real
deployment, alongside restoring real login per the section above.
