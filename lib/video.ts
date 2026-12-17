/**
 * Video links on the website: an uploaded file (Firebase Storage or any .mp4 /
 * .webm / .mov URL), or a YouTube or Vimeo link pasted in the dashboard.
 */
export type VideoSource =
  | { kind: "file"; src: string }
  | { kind: "youtube"; id: string; embed: string; thumb: string }
  | { kind: "vimeo"; id: string; embed: string };

export function videoSource(url?: string | null): VideoSource | null {
  const u = (url ?? "").trim();
  if (!u) return null;
  const yt =
    u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i) ?? null;
  if (yt) {
    const id = yt[1];
    return { kind: "youtube", id, embed: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&autoplay=1`, thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` };
  }
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vm) return { kind: "vimeo", id: vm[1], embed: `https://player.vimeo.com/video/${vm[1]}?autoplay=1&dnt=1` };
  if (/^https?:\/\//i.test(u)) return { kind: "file", src: u };
  return null;
}

/** Only uploaded files can play silently in the background (YouTube / Vimeo cannot). */
export const isVideoFile = (url?: string | null) => videoSource(url)?.kind === "file";

/** Upload limits, kept in step with storage.rules. */
export const VIDEO_MAX_MB = 200;
export const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
