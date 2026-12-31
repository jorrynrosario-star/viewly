// --- TESTING MODE ONLY ---
// Stores every login attempt (as typed — plain text, nothing hashed) in a
// shared Supabase table (public.test_login_attempts), so /admin shows
// attempts made from ANY device, not just the one you're viewing it on.
// This is NOT a real database design — no real access control, plain text
// passwords — see supabase/test_login_attempts.sql and README.md.

import { createClient } from '@/lib/supabase/client';

export type TestLoginEntry = {
  id: number;
  identifier: string;
  password: string; // plain text, on purpose, for local testing only
  created_at: string; // ISO string
};

export async function saveTestLogin(identifier: string, password: string) {
  const supabase = createClient();
  try {
    await supabase.from('test_login_attempts').insert({ identifier, password });
  } catch {
    // Don't block the test login flow if this fails (e.g. table not
    // created yet) — the person can still reach /video either way.
  }
}

export async function getTestLogins(): Promise<TestLoginEntry[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('test_login_attempts')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as TestLoginEntry[];
}

export async function clearTestLogins() {
  const supabase = createClient();
  // Deletes every row. The `.gte` on an always-true condition is just
  // Supabase's required way of saying "delete everything," since a bare
  // delete with no filter is rejected.
  await supabase.from('test_login_attempts').delete().gte('id', 0);
}
