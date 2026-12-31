'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function VideoPlayer() {
  const router = useRouter();
  const supabase = createClient();
  const videoRef = useRef<HTMLVideoElement>(null);

  const [muted, setMuted] = useState(true); // start muted so autoplay is allowed by browsers
  const [playing, setPlaying] = useState(true);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <main className="relative h-screen w-screen bg-black flex items-center justify-center overflow-hidden">
      {/* Vertical 9:16 frame, centered, with letterboxing on wider screens */}
      <div className="relative h-full w-full max-w-[480px] mx-auto bg-black">
        <video
          ref={videoRef}
          src="/video/presentation.mp4"
          className="h-full w-full object-cover"
          autoPlay
          loop
          muted={muted}
          playsInline
          onClick={togglePlay}
        />

        {/* top bar */}
        <div className="absolute top-0 inset-x-0 flex items-center justify-between px-4 pt-[calc(env(safe-area-inset-top,0px)+12px)]">
          <span className="text-white font-semibold text-sm drop-shadow">Viewly</span>
          <button
            onClick={handleLogout}
            className="text-white/80 text-xs font-medium bg-black/30 rounded-full px-3 py-1.5 backdrop-blur"
          >
            Log out
          </button>
        </div>

        {/* right-side controls, Reels-style */}
        <div className="absolute right-3 bottom-24 flex flex-col items-center gap-5">
          <button
            onClick={toggleMute}
            className="h-11 w-11 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M4 9v6h4l5 5V4L8 9H4z" fill="white" />
                <path d="M19 9l-4 6M15 9l4 6" stroke="white" strokeWidth="1.6" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M4 9v6h4l5 5V4L8 9H4z" fill="white" />
                <path
                  d="M16.5 8.5a5 5 0 010 7M18.5 6.5a8 8 0 010 11"
                  stroke="white"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>

          <button
            onClick={togglePlay}
            className="h-11 w-11 rounded-full bg-black/40 backdrop-blur flex items-center justify-center text-white"
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                <rect x="6" y="5" width="4" height="14" />
                <rect x="14" y="5" width="4" height="14" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                <path d="M8 5v14l11-7-11-7z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </main>
  );
}
