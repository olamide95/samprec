"use client";

import { useEffect, useRef, useState } from "react";

/** Counts a figure up when it scrolls into view. Keeps any prefix/suffix ("₦", "+", "%"). */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const m = value.match(/^(\D*)([\d,.]+)(.*)$/);
  const target = m ? Number(m[2].replace(/,/g, "")) : NaN;
  const decimals = m && m[2].includes(".") ? m[2].split(".")[1].length : 0;
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(Number.isFinite(target) ? 0 : NaN);

  useEffect(() => {
    if (!Number.isFinite(target) || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(target);
    const el = ref.current;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const run = (t: number) => {
          const p = Math.min(1, (t - t0) / 1600);
          setN(target * (1 - Math.pow(1 - p, 4)));
          if (p < 1) raf = requestAnimationFrame(run);
        };
        raf = requestAnimationFrame(run);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target]);

  if (!m || !Number.isFinite(target)) return <span className={className}>{value}</span>;
  return (
    <span ref={ref} className={className} aria-label={value}>
      {m[1]}
      {n.toLocaleString("en-NG", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {m[3]}
    </span>
  );
}
