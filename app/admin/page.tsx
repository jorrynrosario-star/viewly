'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  clearTestLogins,
  getTestLogins,
  type TestLoginEntry,
} from '@/lib/test-logins';

// --- TESTING MODE ONLY ---
// Shows every login attempt saved to this browser's localStorage by the
// test login form (see lib/test-logins.ts). There is no real admin auth
// guarding this page — anyone who opens /admin in this browser sees it.
// Do not ship this page, or test mode in general, to a real deployment.
export default function AdminPage() {
  const [entries, setEntries] = useState<TestLoginEntry[]>([]);
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => {
    setEntries(getTestLogins());
  }, []);

  function handleClear() {
    clearTestLogins();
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
        Saved locally in this browser only (localStorage), in plain text.
        This page and this data are for test mode — never part of a real
        deployment.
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
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-gray-500">
          No login attempts saved yet. Submit the login form once, then come
          back here.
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
              {entries.map((entry, i) => (
                <tr key={i} className="border-t border-gray-800">
                  <td className="px-4 py-2">{entry.identifier}</td>
                  <td className="px-4 py-2 font-mono">
                    {showPasswords ? entry.password : '•'.repeat(entry.password.length)}
                  </td>
                  <td className="px-4 py-2 text-gray-500">
                    {new Date(entry.timestamp).toLocaleString()}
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
