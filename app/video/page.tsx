import VideoPlayer from './video-player';

// --- TESTING MODE ---
// The real session check (supabase.auth.getUser() + redirect) is disabled
// here, matching middleware.ts. The route is reachable by anyone right now.
// See README.md under "Restoring real login" for the version with the
// check restored.
export default function VideoPage() {
  return <VideoPlayer />;
}
