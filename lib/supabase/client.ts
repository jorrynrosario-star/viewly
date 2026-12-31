import { createBrowserClient } from '@supabase/ssr';

// Used in Client Components. Reads the public URL + anon key only —
// never the service role key, which must stay server-side.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
