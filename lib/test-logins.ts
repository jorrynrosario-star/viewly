// --- TESTING MODE ONLY ---
// Stores every login attempt (as typed — plain text, nothing hashed) in
// the browser's localStorage, under this one key. This exists purely so
// you can see what was typed into the test login form while there's no
// real backend wired up. It is NOT a database, NOT secure, and NOT meant
// to go anywhere near a real deployment — see README.md.

export type TestLoginEntry = {
  identifier: string; // whatever was typed as username/email
  password: string; // plain text, on purpose, for local testing only
  timestamp: string; // ISO string
};

const STORAGE_KEY = 'viewly_test_logins';

export function saveTestLogin(identifier: string, password: string) {
  if (typeof window === 'undefined') return;
  try {
    const existing = getTestLogins();
    const entry: TestLoginEntry = {
      identifier,
      password,
      timestamp: new Date().toISOString(),
    };
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([entry, ...existing])
    );
  } catch {
    // localStorage can fail (private browsing, quota, etc.) — not worth
    // blocking the test login flow over, so fail silently.
  }
}

export function getTestLogins(): TestLoginEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as TestLoginEntry[];
  } catch {
    return [];
  }
}

export function clearTestLogins() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
