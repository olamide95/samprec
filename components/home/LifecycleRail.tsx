"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { lifecycle } from "@/data/samprecData";
import { cn } from "@/lib/utils";

/**
 * The six stages, set on a programme bar. This is one of the few places
 * numbering is honest — the content really is a sequence, and the bar is read
 * left to right the way a programme is.
 */
export function LifecycleRail() {
  const [active, setActive] = useState(0);
  const stage = lifecycle[active];

  return (
    <section className="bg-ink py-20 text-white md:py-28">
      <div className="container-grid">
        <SectionHeading
          dark
          eyebrow="The full lifecycle"
          title="Six stages. One consultancy accountable across all of them."
          intro="Most projects lose money in the gaps between consultants. Samprec covers the whole run, so nothing is handed over twice."
          action={
            <MagneticButton href="/about#lifecycle" variant="ghost-light">
              How we work
            </MagneticButton>
          }
        />

        {/* programme bar — desktop */}
        <div className="mt-16 hidden md:block">
          <div
            className="relative grid"
            style={{ gridTemplateColumns: `repeat(${lifecycle.length}, minmax(0,1fr))` }}
            role="tablist"
            aria-label="Project lifecycle stages"
          >
            <div aria-hidden className="absolute inset-x-0 top-[52px] h-px bg-white/15" />
            <motion.div
              aria-hidden
              className="absolute top-[52px] h-px bg-brass-bright"
              initial={false}
              animate={{
                left: `${(active / lifecycle.length) * 100}%`,
                width: `${(1 / lifecycle.length) * 100}%`,
              }}
              transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
            />
            {lifecycle.map((s, i) => {
              const on = i === active;
              return (
                <button
                  key={s.index}
                  role="tab"
                  aria-selected={on}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className="group relative pb-6 pr-6 text-left"
                >
                  <span
                    className={cn(
                      "t-figure block text-[12px] transition-colors",
                      on ? "text-brass-bright" : "text-white/45",
                    )}
                  >
                    {s.index}
                  </span>
                  <span
                    className={cn(
                      "t-sub mt-2 block text-[18px] transition-colors lg:text-[21px]",
                      on ? "text-white" : "text-white/55 group-hover:text-white/85",
                    )}
                  >
                    {s.title}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-[52px] block w-px -translate-y-1/2 bg-brass-bright transition-all duration-300",
                      on ? "h-4" : "h-2 bg-white/25",
                    )}
                  />
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={stage.index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
              className="grid gap-x-14 gap-y-8 pt-10 md:grid-cols-12"
            >
              <div className="md:col-span-5">
                <p className="t-sub text-[25px] text-white">{stage.short}</p>
                <p className="mt-5 max-w-[44ch] text-[16.5px] leading-[1.7] text-white/65">
                  {stage.description}
                </p>
              </div>
              <ul className="md:col-span-7 md:columns-2 md:gap-x-10">
                {stage.activities.map((a) => (
                  <li
                    key={a}
                    className="mb-0 break-inside-avoid border-t border-white/10 py-3 text-[15px] text-white/80 last:border-b"
                  >
                    {a}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* stacked — mobile */}
        <div className="mt-12 md:hidden">
          {lifecycle.map((s) => (
            <details key={s.index} className="group border-t border-white/12 last:border-b">
              <summary className="flex cursor-pointer list-none items-baseline gap-4 py-5">
                <span className="t-figure text-[12px] text-brass-bright">{s.index}</span>
                <span className="t-sub flex-1 text-[20px] text-white">{s.title}</span>
                <span aria-hidden className="text-white/35 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="pb-6 pl-10">
                <p className="text-[15.5px] leading-relaxed text-white/65">{s.description}</p>
                <ul className="mt-4 space-y-2">
                  {s.activities.map((a) => (
                    <li key={a} className="text-[14.5px] text-white/80">
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
