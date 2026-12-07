"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Figure } from "@/components/ui/Figure";
import { Label } from "@/components/ui/kit";
import { projectImage } from "@/data/imagery";
import type { Project } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

/** Completed work as a draggable, snapping strip. */
export function ProjectsCarousel({ projects, title = true }: { projects: Project[]; title?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [progress, setProgress] = useState(0);

  const update = () => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setAtStart(el.scrollLeft < 8);
    setAtEnd(el.scrollLeft > max - 8);
    setProgress(max > 0 ? el.scrollLeft / max : 1);
  };
  useEffect(update, [projects.length]);

  const page = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 400) + 24), behavior: "smooth" });
  };

  // drag to scroll with a mouse
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  if (!projects.length) return null;

  return (
    <section className="overflow-hidden bg-limestone py-24 md:py-32">
      <div className="container-grid">
        {title && (
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <Label tone="brass">Completed work</Label>
              <h2 className="t-title mt-5 max-w-[18ch] text-[clamp(34px,4.4vw,64px)] text-ink">
                Buildings that <em className="text-brass">stand for our clients.</em>
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/projects" className="link-rule mr-4 text-[15px] text-ink">
                All projects
              </Link>
              <button
                type="button"
                aria-label="Previous projects"
                disabled={atStart}
                onClick={() => page(-1)}
                className="flex size-12 items-center justify-center rounded-full border border-ink/20 text-ink transition hover:bg-ink hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Next projects"
                disabled={atEnd}
                onClick={() => page(1)}
                className="flex size-12 items-center justify-center rounded-full border border-ink/20 text-ink transition hover:bg-ink hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        ref={track}
        onScroll={update}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || !track.current) return;
          drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !track.current) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 4) d.moved = true;
          track.current.scrollLeft = d.left - dx;
        }}
        onPointerUp={() => setTimeout(() => (drag.current = null), 0)}
        onPointerLeave={() => (drag.current = null)}
        onClickCapture={(e) => {
          if (drag.current?.moved) e.preventDefault();
        }}
        className="bleed-pad no-scrollbar mt-14 flex cursor-grab snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth active:cursor-grabbing"
      >
        {projects.map((p, i) => (
          <motion.article
            key={p.slug}
            data-card
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.8, delay: Math.min(i, 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="w-[82vw] shrink-0 snap-start sm:w-[60vw] lg:w-[min(560px,40vw)]"
          >
            <Link href={`/projects/${p.slug}`} className="group block" draggable={false}>
              <div className="relative overflow-hidden rounded-[2px]">
                <Figure
                  slot={projectImage[p.slug] ?? "heroSecondary"}
                  src={p.image}
                  ratio="aspect-[4/5]"
                  sizes="(min-width:1024px) 40vw, 80vw"
                  imgClassName="transition-transform duration-[1400ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
                  tone="shade"
                />
                <div className="absolute left-5 top-5 flex gap-2">
                  <span className="rounded-full bg-white/90 px-3 py-1 text-[12px] font-[600] text-ink backdrop-blur">{p.sector}</span>
                  {p.status && (
                    <span className={cn("rounded-full px-3 py-1 text-[12px] font-[600] backdrop-blur", p.status === "Completed" ? "bg-ink/70 text-white" : "bg-brass text-white")}>
                      {p.status}
                    </span>
                  )}
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="text-[13px] text-white/70">{p.location}</p>
                  <h3 className="t-title mt-2 text-[clamp(24px,2.2vw,32px)]">{p.title}</h3>
                  <p className="mt-3 max-h-0 overflow-hidden text-[14.5px] leading-relaxed text-white/75 opacity-0 transition-all duration-700 group-hover:max-h-32 group-hover:opacity-100">
                    {p.summary}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-[13.5px] text-graphite">
                <span>{p.client}</span>
                <span>{p.role}</span>
              </div>
            </Link>
          </motion.article>
        ))}
        <div aria-hidden className="w-1 shrink-0" />
      </div>

      <div className="container-grid mt-10">
        <div className="h-px w-full bg-rule">
          <div className="h-px bg-ink transition-[width] duration-300" style={{ width: `${Math.max(12, progress * 100)}%` }} />
        </div>
      </div>
    </section>
  );
}
