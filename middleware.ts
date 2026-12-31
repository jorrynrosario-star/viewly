import { NextResponse, type NextRequest } from 'next/server';

// --- TESTING MODE ---
// All real session/auth checking is disabled here. Every request is let
// through untouched, so /video is reachable by anyone, logged in or not.
// This is meant for trying out the UI/video flow only — see the note at
// the bottom of this file, and README.md, for how to restore real
// protection later.
export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/video/:path*'],
};

// --- TO RESTORE REAL AUTH LATER ---
// Replace the function above with a version that calls
// `supabase.auth.getUser()` and redirects unauthenticated visitors away
// from /video. See README.md under "Restoring real login" for the full
// code to paste back in.
