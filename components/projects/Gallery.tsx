"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % images.length));
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o - 1 + images.length) % images.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, images.length]);

  return (
    <section className="bg-limestone py-20">
      <div className="container-grid">
        <p className="t-label text-graphite-light">On site</p>
        <div className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {images.map((src, i) => (
            <button key={src} type="button" onClick={() => setOpen(i)} className="group mb-5 block w-full overflow-hidden rounded-[2px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${title} — photograph ${i + 1}`} loading="lazy" className="w-full transition-transform duration-700 group-hover:scale-[1.03]" />
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {open !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/95 p-6"
            onClick={() => setOpen(null)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[open]} alt="" className="max-h-[86vh] max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
            <button type="button" aria-label="Close" className="absolute right-6 top-6 text-white" onClick={() => setOpen(null)}>
              <X className="size-7" />
            </button>
            <button type="button" aria-label="Previous" className="absolute left-4 text-white" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + images.length) % images.length); }}>
              <ChevronLeft className="size-9" />
            </button>
            <button type="button" aria-label="Next" className="absolute right-4 text-white" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % images.length); }}>
              <ChevronRight className="size-9" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
