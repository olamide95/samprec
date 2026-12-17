"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Label } from "@/components/ui/kit";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import type { Testimonial } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

export function Testimonials({ items, dark = true }: { items: Testimonial[]; dark?: boolean }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = items.length;

  // A video testimonial stays on screen until the visitor moves on — it never rotates away mid-play.
  const hasVideo = Boolean(items[i]?.video);
  useEffect(() => {
    if (n < 2 || paused || hasVideo) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), 9000);
    return () => clearTimeout(t);
  }, [i, n, paused, hasVideo]);

  if (!n) return null;
  const t = items[i];
  const initials = t.name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

  return (
    <section
      className={cn("py-24 md:py-32", dark ? "bg-ink text-white" : "bg-chalk text-ink")}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="container-grid grid gap-12 md:grid-cols-12">
        <div className="md:col-span-3">
          <Label tone="brass">In their words</Label>
          {n > 1 && (
            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                aria-label="Previous testimonial"
                onClick={() => setI((i - 1 + n) % n)}
                className={cn("flex size-11 items-center justify-center rounded-full border transition", dark ? "border-white/25 hover:bg-white hover:text-ink" : "border-ink/20 hover:bg-ink hover:text-white")}
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={() => setI((i + 1) % n)}
                className={cn("flex size-11 items-center justify-center rounded-full border transition", dark ? "border-white/25 hover:bg-white hover:text-ink" : "border-ink/20 hover:bg-ink hover:text-white")}
              >
                <ArrowRight className="size-4" />
              </button>
              <span className={cn("t-figure ml-2 text-[13px]", dark ? "text-white/50" : "text-graphite")}>
                {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>
            </div>
          )}
        </div>
        <div className="md:col-span-9" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.figure
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              {t.video ? <VideoPlayer url={t.video} title={`${t.name}${t.organisation ? `, ${t.organisation}` : ""}`} className="mb-10 max-w-3xl" /> : null}
              {t.quote?.trim() ? (
                <>
                  <span aria-hidden className="t-display block h-10 text-[96px] leading-none text-brass-bright">“</span>
                  <blockquote className={cn("t-title mt-4 leading-[1.25]", t.video ? "text-[clamp(20px,2vw,28px)]" : "text-[clamp(24px,2.9vw,42px)]")}>{t.quote}</blockquote>
                </>
              ) : null}
              <figcaption className="mt-10 flex items-center gap-4">
                {t.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.photo} alt="" className="size-14 rounded-full object-cover" />
                ) : (
                  <span className={cn("flex size-14 items-center justify-center rounded-full text-[15px] font-[600]", dark ? "bg-white/10 text-white" : "bg-limestone text-ink")}>
                    {initials}
                  </span>
                )}
                <span>
                  <span className="block text-[16px] font-[600]">{t.name}</span>
                  <span className={cn("block text-[14px]", dark ? "text-white/55" : "text-graphite")}>
                    {[t.role, t.organisation].filter(Boolean).join(", ")}
                  </span>
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
          {n > 1 && (
            <div className="mt-12 flex gap-2">
              {items.map((_, k) => (
                <span key={k} className={cn("h-[2px] flex-1 transition-colors duration-500", k === i ? "bg-brass-bright" : dark ? "bg-white/15" : "bg-rule")} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
