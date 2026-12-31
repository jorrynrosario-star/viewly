'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function UpdatePasswordPage() {
  const router = useRouter();
  const supabase = createClient();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
        return;
      }
      setDone(true);
      setTimeout(() => router.push('/'), 1500);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="text-xl font-semibold mb-6 text-center">Set a new password</h1>
        {error && (
          <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-2 text-sm text-red-300">
            {error}
          </div>
        )}
        {done ? (
          <p className="text-center text-sm text-emerald-300">
            Password updated. Redirecting to log in\u2026
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              type="password"
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-gray-700 bg-transparent px-4 py-3 text-sm placeholder:text-gray-500 focus:border-viewly-accent focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-xl bg-viewly-accent py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {loading ? 'Saving\u2026' : 'Update password'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
