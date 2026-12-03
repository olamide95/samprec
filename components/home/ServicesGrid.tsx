"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Figure } from "@/components/ui/Figure";
import { Label } from "@/components/ui/kit";
import { services } from "@/data/samprecData";
import { serviceImage } from "@/data/imagery";
import { cn } from "@/lib/utils";

/**
 * The services read as an index — the way a firm's capability statement is
 * actually scanned. Pointing at a line changes the photograph beside it;
 * everything is still legible and operable without a pointer.
 */
export function ServicesGrid() {
  const [active, setActive] = useState(0);
  const current = services[active];

  return (
    <section className="bg-chalk py-20 md:py-28">
      <div className="container-grid">
        <SectionHeading
          eyebrow="What we do"
          title="Cost, programme, design, finance — measured by the same hand."
          action={
            <MagneticButton href="/services" variant="outline">
              All services in detail
            </MagneticButton>
          }
        />

        <div className="mt-14 grid gap-x-14 lg:grid-cols-12">
          <ul className="lg:col-span-7">
            {services.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.id} className="border-t border-rule last:border-b">
                  <Link
                    href={`/services?tab=${s.id}`}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group block py-7"
                  >
                    <div className="flex items-start gap-5">
                      <span
                        aria-hidden
                        className={cn(
                          "mt-[15px] h-px shrink-0 bg-brass transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)]",
                          on ? "w-12 opacity-100" : "w-0 opacity-0",
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <h3
                          className={cn(
                            "t-sub text-[clamp(21px,2.3vw,31px)] transition-colors",
                            on ? "text-ink" : "text-graphite-light group-hover:text-ink",
                          )}
                        >
                          {s.title}
                        </h3>
                        <p className="mt-2.5 max-w-[56ch] text-[15.5px] leading-[1.65] text-graphite">
                          {s.summary}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-x-7 gap-y-1.5">
                          {s.outcomes.map((o) => (
                            <span key={o} className="text-[13.5px] text-graphite-light">
                              {o}
                            </span>
                          ))}
                        </div>
                      </div>
                      {/* small photo on narrow screens, where there is no sticky column */}
                      <Figure
                        slot={serviceImage[s.id] ?? "measuring"}
                        muted
                        className="size-20 shrink-0 rounded-[3px] lg:hidden"
                        sizes="80px"
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-[150px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Figure
                    slot={serviceImage[current.id] ?? "measuring"}
                    ratio="aspect-[4/5]"
                    tone="shade"
                    muted
                    sizes="40vw"
                    className="rounded-[3px]"
                  >
                    <div className="absolute inset-x-0 bottom-0 p-7">
                      <Label tone="brass">{current.short}</Label>
                      <ul className="mt-4 space-y-1.5">
                        {current.deliverables.slice(0, 4).map((d) => (
                          <li key={d} className="text-[14.5px] leading-snug text-white/85">
                            {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Figure>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
