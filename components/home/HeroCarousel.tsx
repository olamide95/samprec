"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Figure } from "@/components/ui/Figure";
import { richSegments } from "@/components/ui/Rich";
import { imagery, type ImageKey } from "@/data/imagery";
import { isVideoFile } from "@/lib/video";
import type { Slide } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

const DURATION = 7500;
const ease = [0.16, 1, 0.3, 1] as const;

/** Splits a headline into words, keeping the italic flag, for the line-by-line rise. */
function words(title: string) {
  return richSegments(title).flatMap((seg) =>
    seg.text
      .split(/(\s+)/)
      .filter((w) => w.trim())
      .map((w) => ({ w, em: seg.em })),
  );
}

export function HeroCarousel({ slides }: { slides: Slide[] }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0); // restarts the progress bar
  const count = slides.length;
  const touch = useRef<number | null>(null);

  const go = useCallback(
    (n: number) => {
      setIndex(((n % count) + count) % count);
      setTick((t) => t + 1);
    },
    [count],
  );

  useEffect(() => {
    if (paused || reduce || count < 2) return;
    const t = window.setTimeout(() => go(index + 1), DURATION);
    return () => window.clearTimeout(t);
  }, [index, paused, reduce, count, go, tick]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,textarea,select")) return;
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  if (!count) return null;
  const slide = slides[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Samprec at a glance"
      className="relative isolate flex min-h-[640px] h-[100svh] max-h-[1080px] flex-col overflow-hidden bg-ink text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setTick((t) => t + 1);
      }}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setPaused(false);
          setTick((t) => t + 1);
        }
      }}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
        touch.current = null;
      }}
    >
      {/* imagery: crossfade with a slow push-in */}
      {slides.map((s, i) => {
        const key = (s.imageKey && s.imageKey in imagery ? s.imageKey : "heroTower") as ImageKey;
        const on = i === index;
        return (
          <motion.div
            key={s.id ?? i}
            aria-hidden={!on}
            className="absolute inset-0 -z-10"
            initial={false}
            animate={{ opacity: on ? 1 : 0 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
          >
            <motion.div
              className="absolute inset-0"
              initial={false}
              animate={on && !reduce ? { scale: [1.12, 1.02] } : { scale: 1.06 }}
              transition={{ duration: (DURATION + 2000) / 1000, ease: "linear" }}
            >
              <Figure slot={key} src={s.image} className="size-full" priority={i === 0} sizes="100vw" />
              {/* Background video: only the slide on screen loads it; the photograph shows until it can play. */}
              {on && !reduce && isVideoFile(s.video) ? (
                <BackgroundVideo key={s.video} src={s.video!} />
              ) : null}
            </motion.div>
          </motion.div>
        );
      })}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(21,19,15,0.88)_0%,rgba(21,19,15,0.55)_45%,rgba(21,19,15,0.1)_100%)]"
      />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-56 bg-gradient-to-b from-ink/80 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-72 bg-gradient-to-t from-ink/90 to-transparent" />

      {/* copy */}
      <div className="container-grid flex flex-1 flex-col justify-end pb-10 pt-[150px] md:pb-14">
        <div className="max-w-[min(1000px,92%)]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={index} exit={{ opacity: 0, y: -12, transition: { duration: 0.35 } }}>
              <motion.p
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, ease }}
                className="t-label flex items-center gap-3 text-brass-bright"
              >
                <span aria-hidden className="h-px w-10 bg-brass-bright" />
                {slide.kicker}
              </motion.p>
              <h1 className="t-display mt-6 text-[clamp(44px,6.8vw,108px)]">
                {words(slide.title).map((t, i) => (
                  <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                    <motion.span
                      className={cn("inline-block", t.em && "italic text-white/80")}
                      initial={reduce ? false : { y: "105%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 0.95, delay: 0.08 + i * 0.045, ease }}
                    >
                      {t.w}
                    </motion.span>
                    &nbsp;
                  </span>
                ))}
              </h1>
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.45, ease }}
                className="mt-7 flex flex-col gap-7 md:flex-row md:items-end md:justify-between md:gap-14"
              >
                <p className="t-lede max-w-[44ch] text-white/75">{slide.text}</p>
                {slide.ctaHref && (
                  <Link
                    href={slide.ctaHref}
                    className="group inline-flex shrink-0 items-center gap-4 self-start text-[15px] font-[600] text-white md:self-auto"
                  >
                    <span className="flex size-14 items-center justify-center rounded-full border border-white/35 transition-all duration-500 group-hover:scale-110 group-hover:border-brass-bright group-hover:bg-brass-bright group-hover:text-ink">
                      <ArrowRight className="size-5" />
                    </span>
                    {slide.ctaLabel ?? "Find out more"}
                  </Link>
                )}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* navigator */}
      <div className="border-t border-white/12 bg-ink/30 backdrop-blur-[2px]">
        <div className="container-grid flex items-stretch">
          <ol className="hidden flex-1 grid-cols-4 md:grid" style={{ gridTemplateColumns: `repeat(${count}, minmax(0,1fr))` }}>
            {slides.map((s, i) => (
              <li key={s.id ?? i} className="border-r border-white/10 last:border-r-0">
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Slide ${i + 1}: ${s.kicker}`}
                  aria-current={i === index}
                  className="group relative block w-full px-5 py-5 text-left first:pl-0"
                >
                  <span className="absolute inset-x-0 top-0 h-[2px] bg-white/10" aria-hidden>
                    {i === index && (
                      <motion.span
                        key={tick + "-" + index}
                        className="block h-full origin-left bg-brass-bright"
                        initial={{ scaleX: reduce ? 1 : 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: reduce ? 0 : paused ? 0.4 : DURATION / 1000, ease: paused ? "easeOut" : "linear" }}
                      />
                    )}
                  </span>
                  <span className={cn("t-figure text-[12px]", i === index ? "text-brass-bright" : "text-white/40")}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "mt-1.5 block truncate text-[13.5px] transition-colors",
                      i === index ? "text-white" : "text-white/50 group-hover:text-white/80",
                    )}
                  >
                    {s.kicker}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="flex flex-1 items-center gap-2 py-4 md:hidden">
            {slides.map((s, i) => (
              <button
                key={s.id ?? i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Slide ${i + 1}`}
                className={cn("h-[3px] flex-1 rounded-full transition-colors", i === index ? "bg-brass-bright" : "bg-white/20")}
              />
            ))}
          </div>
          <div className="ml-4 flex items-center gap-2 py-3">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="flex size-10 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-white hover:text-white"
            >
              <ArrowLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="flex size-10 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-white hover:text-white"
            >
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Silent looping hero video. Fades in once it is actually playing — also when it started before the page finished loading. */
function BackgroundVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (v && !v.paused && v.readyState >= 2) setShown(true);
  }, []);
  return (
    <video
      ref={ref}
      src={src}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden
      onPlaying={() => setShown(true)}
      className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ${shown ? "opacity-100" : "opacity-0"}`}
    />
  );
}
