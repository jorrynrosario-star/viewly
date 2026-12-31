'use client';

import { Suspense, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { saveTestLogin } from '@/lib/test-logins';

type Mode = 'login' | 'register' | 'reset';

// useSearchParams() (used inside AuthForm, below, to read `redirectedFrom`)
// requires a Suspense boundary around it or Next.js fails to statically
// generate this page. This default export is just that boundary; all the
// actual form logic lives in AuthForm.
export default function AuthPage() {
  return (
    <Suspense fallback={null}>
      <AuthForm />
    </Suspense>
  );
}

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const [mode, setMode] = useState<Mode>('login');
  const [identifier, setIdentifier] = useState(''); // email or username at login
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // --- TESTING MODE ---
  // Real credential checking is disabled below: handleLogin accepts
  // whatever is typed and goes straight to /video, with no Supabase call
  // at all. resolveEmailForIdentifier is kept here, unused, only so it's
  // easy to wire back up later (see README.md "Restoring real login").
  async function resolveEmailForIdentifier(id: string): Promise<string | null> {
    if (id.includes('@')) return id;
    const { data, error: lookupError } = await supabase
      .from('profiles')
      .select('email')
      .eq('username', id)
      .single();
    if (lookupError || !data) return null;
    return data.email as string;
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!identifier.trim() || !password) {
      setError('Enter a username/email and a password.');
      return;
    }

    setLoading(true);
    // No credential check here on purpose — any non-empty username/password
    // combo is accepted while testing. The attempt is saved (plain text) to
    // a shared Supabase table so you can view it at /admin from any device
    // — see lib/test-logins.ts. Nothing is verified against anything.
    await saveTestLogin(identifier.trim(), password);
    const redirectedFrom = searchParams.get('redirectedFrom') || '/video';
    router.push(redirectedFrom);
    router.refresh();
    setLoading(false);
  }

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!username.trim() || !identifier.trim() || !password) {
      setError('Please fill in every field.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: identifier.trim(),
        password,
        options: {
          data: { username: username.trim() },
        },
      });
      if (signUpError) {
        setError(signUpError.message);
        return;
      }
      // profiles row is created automatically by a DB trigger (see supabase/schema.sql)
      if (data.user && !data.session) {
        setNotice('Check your email to confirm your account, then log in.');
        setMode('login');
      } else {
        router.push('/video');
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        identifier.trim(),
        {
          redirectTo: `${window.location.origin}/auth/update-password`,
        }
      );
      if (resetError) {
        setError(resetError.message);
        return;
      }
      setNotice('If that email has an account, a reset link is on its way.');
    } finally {
      setLoading(false);
    }
  }

  const submitHandler =
    mode === 'login' ? handleLogin : mode === 'register' ? handleRegister : handleReset;

 return (
    <main className="flex h-[100dvh] flex-col items-center overflow-hidden px-6 py-6">
      <div className="flex w-full max-w-sm flex-1 flex-col">
        {/* Language selector */}
        <div className="flex justify-center pt-1">
          <button
            type="button"
            className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-200"
          >
            English (India)
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>

        {/* Brand mark */}
        <div className="mt-10 mb-10 flex flex-col items-center">
          <svg
            className="h-16 w-16"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="instaGradient" cx="30%" cy="107%" r="150%">
                <stop offset="0%" stopColor="#FFD600" />
                <stop offset="25%" stopColor="#FF7A00" />
                <stop offset="50%" stopColor="#FF0069" />
                <stop offset="75%" stopColor="#D300C5" />
                <stop offset="100%" stopColor="#7638FA" />
              </radialGradient>
            </defs>

            <rect
              x="2.5"
              y="2.5"
              width="19"
              height="19"
              rx="5.5"
              stroke="url(#instaGradient)"
              strokeWidth="2.2"
            />
            <circle
              cx="12"
              cy="12"
              r="4.5"
              stroke="url(#instaGradient)"
              strokeWidth="2.2"
            />
            <circle cx="17.5" cy="6.5" r="1.3" fill="url(#instaGradient)" />
          </svg>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
            {error}
          </div>
        )}
        {notice && (
          <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
            {notice}
          </div>
        )}

        <form onSubmit={submitHandler} className="flex flex-col gap-3">
          {mode === 'register' && (
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border border-gray-700 bg-transparent px-4 py-3 text-sm placeholder:text-gray-500 focus:border-viewly-accent focus:outline-none"
              autoComplete="username"
            />
          )}

          <input
            type={mode === 'login' ? 'text' : 'email'}
            placeholder={
              mode === 'login'
                ? 'Username or email address'
                : 'Email address'
            }
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full rounded-xl border border-gray-700 bg-transparent px-4 py-3 text-sm placeholder:text-gray-500 focus:border-viewly-accent focus:outline-none"
            autoComplete={mode === 'login' ? 'username' : 'email'}
          />

          {mode !== 'reset' && (
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-gray-700 bg-transparent px-4 py-3 pr-16 text-sm placeholder:text-gray-500 focus:border-viewly-accent focus:outline-none"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400 hover:text-gray-200"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-xl bg-viewly-accent py-3 text-sm font-semibold text-white transition hover:bg-viewly-accentLight disabled:opacity-50"
          >
            {loading
              ? 'Please wait\u2026'
              : mode === 'login'
                ? 'Log in'
                : mode === 'register'
                  ? 'Sign up'
                  : 'Send reset link'}
          </button>
        </form>

        {mode === 'login' && (
          <button
            type="button"
            onClick={() => {
              setMode('reset');
              setError(null);
              setNotice(null);
            }}
            className="mt-5 text-center text-sm text-viewly-accentLight hover:underline"
          >
            Forgotten password?
          </button>
        )}
        {mode !== 'login' && (
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
              setNotice(null);
            }}
            className="mt-5 text-center text-sm text-viewly-accentLight hover:underline"
          >
            Back to log in
          </button>
        )}

        {/* Bottom group pushed down with mt-auto */}
        <div className="mt-auto flex flex-col items-center gap-4 pb-2 pt-6">
          {mode === 'login' && (
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
                setNotice(null);
              }}
              className="w-full rounded-xl border border-viewly-accentLight py-3 text-sm font-semibold text-viewly-accentLight hover:bg-viewly-accent/10"
            >
              Create new account
            </button>
          )}
          {/* Bottom group pushed down with mt-auto */}
<div className="mt-auto flex flex-col items-center gap-4 pb-2 pt-6">
  {mode === 'login' && (
    <button
      type="button"
      onClick={() => {
        setMode('register');
        setError(null);
        setNotice(null);
      }}
      className="w-full rounded-xl border border-viewly-accentLight py-3 text-sm font-semibold text-viewly-accentLight hover:bg-viewly-accent/10"
    >
      Create new account
    </button>
  )}

  <svg
    className="h-4 w-auto text-gray-300"
    viewBox="0 0 88 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Meta"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M7.2 2C4.1 2 2 5.2 2 9.2c0 3.7 2.1 6.8 5.2 6.8 2.4 0 4.3-1.7 6.8-5.7 2.5 4 4.4 5.7 6.8 5.7 3.1 0 5.2-3.1 5.2-6.8C26 5.2 23.9 2 20.8 2c-2.3 0-4.2 1.6-6.8 5.5C11.4 3.6 9.5 2 7.2 2zm0 2.6c1.5 0 3 1.4 5.2 4.8-2.2 3.3-3.7 4-5.2 4-1.7 0-2.6-1.8-2.6-4.2 0-2.5.9-4.6 2.6-4.6zm13.6 0c1.7 0 2.6 2.1 2.6 4.6 0 2.4-.9 4.2-2.6 4.2-1.5 0-3-.7-5.2-4 2.2-3.4 3.7-4.8 5.2-4.8z"
      fill="currentColor"
      transform="translate(0, 1)"
    />
    <text
      x="32"
      y="15.5"
      fill="currentColor"
      fontSize="16"
      fontWeight="500"
      fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      letterSpacing="-0.2"
    >
      Meta
    </text>
  </svg>
</div>
        </div>
      </div>
    </main>
  );
}
