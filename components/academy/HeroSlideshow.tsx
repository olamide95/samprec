"use client";

import { useEffect, useState } from "react";

/** Cross-fading background of past training photos. Holds on the first photo for visitors who prefer less motion. */
export function HeroSlideshow({ photos, interval = 5500 }: { photos: { src: string; alt: string }[]; interval?: number }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (photos.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % photos.length), interval);
    return () => clearInterval(t);
  }, [photos.length, interval]);
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      {photos.map((p, n) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={p.src}
          src={p.src}
          alt=""
          loading={n === 0 ? "eager" : "lazy"}
          className={`absolute inset-0 size-full object-cover transition-[opacity,transform] duration-[1600ms] ease-out ${n === i ? "scale-105 opacity-100" : "scale-100 opacity-0"}`}
          style={{ transitionDuration: n === i ? "1600ms, 7000ms" : "1600ms, 1600ms" }}
        />
      ))}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(18,15,11,.88)_0%,rgba(18,15,11,.62)_55%,rgba(18,15,11,.45)_100%)]" />
    </div>
  );
}
