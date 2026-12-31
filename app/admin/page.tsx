'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  clearTestLogins,
  getTestLogins,
  type TestLoginEntry,
} from '@/lib/test-logins';

// --- TESTING MODE ONLY ---
// Shows every login attempt saved to the shared Supabase table by the test
// login form (see lib/test-logins.ts), from ANY device — not just this
// one. There is no real admin auth guarding this page — anyone who opens
// /admin, on any device, sees every attempt from every device.
// Do not ship this page, or test mode in general, to a real deployment.
export default function AdminPage() {
  const [entries, setEntries] = useState<TestLoginEntry[]>([]);
  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const data = await getTestLogins();
    setEntries(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleClear() {
    await clearTestLogins();
    setEntries([]);
  }

  return (
    <main className="min-h-screen px-6 py-10 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-xl font-semibold">Test login data</h1>
        <Link href="/" className="text-sm text-viewly-accentLight hover:underline">
          Back to login
        </Link>
      </div>
      <p className="text-sm text-gray-400 mb-6">
        Saved in a shared Supabase table, in plain text, visible from any
        device. This page and this data are for test mode — never part of a
        real deployment.
      </p>

      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => setShowPasswords((s) => !s)}
          className="text-xs rounded-full border border-gray-700 px-3 py-1.5 text-gray-300 hover:border-gray-500"
        >
          {showPasswords ? 'Hide passwords' : 'Show passwords'}
        </button>
        <button
          onClick={handleClear}
          className="text-xs rounded-full border border-red-500/40 px-3 py-1.5 text-red-300 hover:bg-red-500/10"
        >
          Clear all
        </button>
        <button
          onClick={load}
          className="text-xs rounded-full border border-gray-700 px-3 py-1.5 text-gray-300 hover:border-gray-500"
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading\u2026</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-gray-500">
          No login attempts saved yet. Submit the login form (on any
          device), then come back here.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-800">
          <table className="w-full text-sm">
            <thead className="bg-viewly-card text-gray-400">
              <tr>
                <th className="text-left font-medium px-4 py-2">Username / email</th>
                <th className="text-left font-medium px-4 py-2">Password</th>
                <th className="text-left font-medium px-4 py-2">When</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-t border-gray-800">
                  <td className="px-4 py-2">{entry.identifier}</td>
                  <td className="px-4 py-2 font-mono">
                    {showPasswords ? entry.password : '•'.repeat(entry.password.length)}
                  </td>
                  <td className="px-4 py-2 text-gray-500">
                    {new Date(entry.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
