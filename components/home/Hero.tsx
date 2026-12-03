"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Figure } from "@/components/ui/Figure";
import { Label, Measure } from "@/components/ui/kit";
import { company, courses, digitalSolutions, lifecycle, offices } from "@/data/samprecData";

/**
 * The hero is a photograph of the thing the firm does, measured.
 *
 * One orchestrated page-load moment: the headline rises line by line while a
 * brass dimension line draws itself down the right edge and annotates the
 * building — which is, literally, the job. Everything else on the page is
 * quiet. Under prefers-reduced-motion nothing moves; the final state is
 * rendered immediately.
 */
export function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "7%"]);

  const lines = ["Every naira measured.", "Every stage delivered."];

  const figures = [
    { v: String(lifecycle.length), l: "Lifecycle stages, feasibility to handover" },
    { v: String(digitalSolutions.length), l: "Digital solutions in production" },
    { v: String(courses.length), l: "Academy programmes running" },
    { v: String(offices.length), l: "Offices in Abuja, Utako and Jabi" },
  ];

  return (
    <section ref={ref} className="relative isolate bg-ink">
      {/* photograph */}
      <motion.div style={reduce ? undefined : { y }} className="absolute inset-0 -z-10">
        <Figure
          slot="heroTower"
          tone="deep"
          muted
          priority
          sizes="100vw"
          className="size-full"
          imgClassName="scale-[1.06]"
        />
      </motion.div>

      {/* a directional scrim, so the headline stays legible over any photograph */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(7,33,28,0.92)_0%,rgba(7,33,28,0.5)_58%,rgba(7,33,28,0.1)_100%)] lg:bg-[linear-gradient(to_right,rgba(7,33,28,0.9)_0%,rgba(7,33,28,0.42)_58%,rgba(7,33,28,0.12)_100%)]"
      />

      <DimensionOverlay />

      <div className="container-grid relative flex min-h-[92svh] flex-col justify-end pb-10 pt-36 md:pb-14 md:pt-44">
        <div
          className="opacity-0"
          style={{ animation: "fade-in .6s var(--ease-measure) .15s forwards" }}
        >
          <Label tone="brass">{company.name} — Abuja, Nigeria</Label>
        </div>

        <h1 className="t-display mt-7 text-[clamp(42px,8.4vw,124px)] text-white">
          {lines.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.06em]">
              <span
                className="block opacity-0"
                style={{
                  animation: `rise .95s var(--ease-measure) ${0.25 + i * 0.12}s forwards`,
                }}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>

        <div
          className="mt-10 grid gap-x-14 gap-y-8 opacity-0 md:grid-cols-12 md:items-end"
          style={{ animation: "fade-in .8s var(--ease-measure) .62s forwards" }}
        >
          <p className="t-lede max-w-[52ch] text-white/75 md:col-span-7">
            Quantity surveying, project management, M&amp;E cost control and PPP advisory for the
            Nigerian built environment — with {" "}
            <span className="text-white">Samprec Digitals</span> and{" "}
            <span className="text-white">Samprec Academy</span> in the same practice.
          </p>
          <div className="flex flex-wrap gap-3 md:col-span-5 md:justify-end">
            <MagneticButton href="/contact#proposal">Request a proposal</MagneticButton>
            <MagneticButton href="/projects" variant="ghost-light">
              See the work
            </MagneticButton>
          </div>
        </div>

        <div
          className="mt-12 opacity-0 md:mt-16"
          style={{ animation: "fade-in .8s var(--ease-measure) .78s forwards" }}
        >
          <Measure dark brass />
          <dl className="grid grid-cols-2 gap-x-8 gap-y-7 pt-6 md:grid-cols-4">
            {figures.map((f) => (
              <div key={f.l}>
                <dt className="t-figure text-[30px] leading-none text-white md:text-[38px]">{f.v}</dt>
                <dd className="mt-2.5 max-w-[24ch] text-[13.5px] [hyphens:none] leading-snug text-white/55">
                  {f.l}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/**
 * The measuring instrument: a dimension line drawn down the right edge of the
 * photograph, with extension caps and a reading taken from a real commission.
 */
function DimensionOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 hidden lg:block" aria-hidden>
      <div className="absolute bottom-[16%] right-[3.4%] top-[19%] w-px">
        {/* the dimension line itself */}
        <div
          className="absolute inset-0 w-px origin-bottom scale-y-0 bg-brass-bright/70"
          style={{ animation: "grow-y 1.2s var(--ease-measure) .55s forwards" }}
        />
        {/* extension caps */}
        {(["top", "bottom"] as const).map((edge, i) => (
          <div
            key={edge}
            className="absolute h-px w-8 -translate-x-[15px] bg-brass-bright/70 opacity-0"
            style={{
              [edge]: 0,
              animation: `fade-in .5s var(--ease-measure) ${1.4 + i * 0.08}s forwards`,
            }}
          />
        ))}
        {/* the reading, set along the line */}
        <div
          className="absolute right-6 top-1/2 -translate-y-1/2 opacity-0"
          style={{
            writingMode: "vertical-rl",
            animation: "fade-in .6s var(--ease-measure) 1.55s forwards",
          }}
        >
          <span className="t-figure whitespace-nowrap text-[10.5px] tracking-[0.2em] text-brass-bright/85">
            12 FLOORS — LIMI HOSPITAL, CBD
          </span>
        </div>
      </div>
    </div>
  );
}
