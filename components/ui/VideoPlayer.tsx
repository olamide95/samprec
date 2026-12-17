"use client";

import { Play } from "lucide-react";
import { useState } from "react";
import { videoSource } from "@/lib/video";
import { cn } from "@/lib/utils";

/**
 * Plays a video from the CMS. Uploaded files use the browser's own player.
 * YouTube / Vimeo show a still with a play button and only load the player
 * when clicked, so pages stay fast and nothing is fetched from them before then.
 */
export function VideoPlayer({ url, poster, title, className }: { url?: string | null; poster?: string | null; title?: string; className?: string }) {
  const [playing, setPlaying] = useState(false);
  const v = videoSource(url);
  if (!v) return null;
  const box = cn("relative aspect-video w-full overflow-hidden rounded-[6px] bg-ink", className);

  if (v.kind === "file")
    return (
      <div className={box}>
        <video src={v.src} poster={poster ?? undefined} controls playsInline preload="metadata" className="size-full object-cover" aria-label={title}>
          Your browser cannot play this video.
        </video>
      </div>
    );

  if (playing)
    return (
      <div className={box}>
        <iframe
          src={v.embed}
          title={title ?? "Video"}
          className="absolute inset-0 size-full"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );

  const still = poster ?? (v.kind === "youtube" ? v.thumb : null);
  return (
    <button type="button" onClick={() => setPlaying(true)} className={cn(box, "group block text-left")} aria-label={`Play ${title ?? "video"}`}>
      {still ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={still} alt="" onError={(e) => (e.currentTarget.style.display = "none")} className="size-full object-cover opacity-85 transition duration-500 group-hover:scale-[1.02] group-hover:opacity-100" />
      ) : null}
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-white/95 text-ink shadow-lg transition group-hover:scale-105">
          <Play className="ml-1 size-6 fill-current" />
        </span>
      </span>
    </button>
  );
}
