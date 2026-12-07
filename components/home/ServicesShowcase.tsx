"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Figure } from "@/components/ui/Figure";
import { Label } from "@/components/ui/kit";
import { serviceImage } from "@/data/imagery";
import { services } from "@/data/samprecData";
import { cn } from "@/lib/utils";

export function ServicesShowcase() {
  const [active, setActive] = useState(0);
  const s = services[active];

  return (
    <section className="bg-ink py-24 text-white md:py-32">
      <div className="container-grid">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Label tone="brass">What we do</Label>
            <h2 className="t-title mt-5 max-w-[16ch] text-[clamp(34px,4.4vw,64px)]">
              Six disciplines, <em className="text-brass-bright">one accountable desk.</em>
            </h2>
          </div>
          <Link href="/services" className="link-rule self-start text-[15px] text-white/80 md:self-auto">
            All services in detail
          </Link>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <ul className="lg:col-span-7" onMouseLeave={() => undefined}>
            {services.map((svc, i) => {
              const on = i === active;
              return (
                <li key={svc.id} className="border-t border-white/12 last:border-b">
                  <Link
                    href={`/services?tab=${svc.id}`}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group grid grid-cols-[48px_1fr_auto] items-baseline gap-4 py-6 md:py-7"
                  >
                    <span className={cn("t-figure text-[13px] transition-colors", on ? "text-brass-bright" : "text-white/35")}>
                      {svc.index}
                    </span>
                    <span>
                      <span
                        className={cn(
                          "t-title block text-[clamp(24px,2.4vw,36px)] transition-all duration-500",
                          on ? "translate-x-2 text-white" : "text-white/55",
                        )}
                      >
                        {svc.title}
                      </span>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.span
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                            className="block overflow-hidden"
                          >
                            <span className="block max-w-[52ch] translate-x-2 pt-3 text-[15.5px] leading-relaxed text-white/60">
                              {svc.summary}
                            </span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                    <ArrowUpRight
                      className={cn("size-5 transition-all duration-500", on ? "text-brass-bright" : "-translate-x-1 translate-y-1 text-white/25")}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="relative hidden lg:col-span-5 lg:block">
            <div className="sticky top-36 aspect-[4/5] overflow-hidden rounded-[2px]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={s.id}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.08, clipPath: "inset(0 0 100% 0)" }}
                  animate={{ opacity: 1, scale: 1, clipPath: "inset(0 0 0% 0)" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Figure slot={serviceImage[s.id] ?? "measuring"} className="size-full" sizes="40vw" tone="shade" />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-x-0 bottom-0 p-7">
                <ul className="flex flex-wrap gap-2">
                  {s.outcomes.map((o) => (
                    <li key={o} className="rounded-full border border-white/25 bg-ink/40 px-3 py-1.5 text-[12.5px] text-white/90 backdrop-blur">
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
