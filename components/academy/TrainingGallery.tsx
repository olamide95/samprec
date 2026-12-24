"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { academyPhotos } from "@/data/academyPhotos";

/** A swipeable carousel of past Samprec Academy trainings. */
export function TrainingGallery() {
  const track = useRef<HTMLDivElement>(null);
  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <section className="bg-chalk py-24 md:py-28" aria-label="Past trainings in photos">
      <div className="container-grid">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Past trainings in photos" title="Organisations we have already trained." />
          <div className="flex gap-2">
            <button type="button" onClick={() => go(-1)} aria-label="Previous photos" className="flex size-12 items-center justify-center rounded-full ring-1 ring-rule hover:bg-ink hover:text-white">
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next photos" className="flex size-12 items-center justify-center rounded-full ring-1 ring-rule hover:bg-ink hover:text-white">
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      </div>
      <div ref={track} className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ paddingInline: "max(20px, calc((100vw - 1480px) / 2 + 56px))", scrollPaddingInline: "max(20px, calc((100vw - 1480px) / 2 + 56px))" }}>
        {academyPhotos.map((p) => (
          <figure key={p.src} className="w-[82vw] shrink-0 snap-start sm:w-[46vw] lg:w-[31vw] xl:w-[420px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={p.alt} loading="lazy" className="aspect-[4/3] w-full rounded-[2px] object-cover" />
            <figcaption className="mt-3 text-[13.5px] text-graphite">{p.alt}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
