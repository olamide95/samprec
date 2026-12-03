"use client";

import { useState } from "react";
import { imagery, type ImageKey, type ImageSlot } from "@/data/imagery";
import { cn } from "@/lib/utils";

/**
 * Every photograph on the site goes through here.
 *
 * Resolution order: your own file in /public/images (when local images are
 * switched on) → the stock fallback → a painted plate. A page therefore never
 * shows a broken or empty image box, whatever the network does.
 *
 * Switch to Samprec's own photography by setting
 * NEXT_PUBLIC_USE_LOCAL_IMAGES=true once files are in /public/images.
 */
const preferLocal = process.env.NEXT_PUBLIC_USE_LOCAL_IMAGES === "true";

type Tone = "none" | "spruce" | "shade" | "deep";

const toneClass: Record<Tone, string> = {
  none: "",
  // graded so white type always clears WCAG AA over the lower third
  shade: "bg-[linear-gradient(to_top,rgba(7,33,28,0.92)_0%,rgba(7,33,28,0.52)_38%,rgba(7,33,28,0.06)_78%)]",
  deep: "bg-[linear-gradient(to_top,rgba(7,33,28,0.93)_0%,rgba(7,33,28,0.62)_42%,rgba(7,33,28,0.2)_100%)]",
  spruce: "bg-[linear-gradient(145deg,rgba(7,33,28,0.80),rgba(27,84,70,0.42))] mix-blend-multiply",
};

interface Props {
  slot: ImageKey | ImageSlot;
  /** Tailwind aspect utility, e.g. "aspect-[4/5]". Omit when the parent sizes it. */
  ratio?: string;
  tone?: Tone;
  /** Desaturate towards the spruce palette — used for secondary/background images. */
  muted?: boolean;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  sizes?: string;
  children?: React.ReactNode;
  /** Light plate instead of dark, for images sitting on limestone. */
  light?: boolean;
}

export function Figure({
  slot,
  ratio,
  tone = "none",
  muted = false,
  className,
  imgClassName,
  priority = false,
  sizes = "100vw",
  children,
  light = false,
}: Props) {
  const s: ImageSlot = typeof slot === "string" ? imagery[slot] : slot;

  const chain = [preferLocal ? s.local : null, s.remote, preferLocal ? null : s.local].filter(
    Boolean,
  ) as string[];

  const [step, setStep] = useState(0);
  const src = chain[step];

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden",
        light ? "plate-light" : "plate",
        ratio,
        className,
      )}
    >
      {src && (
        <img
          key={src}
          src={src}
          alt={s.alt}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          // eslint-disable-next-line react/no-unknown-property
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onError={() => setStep((n) => n + 1)}
          className={cn(
            "absolute inset-0 size-full object-cover",
            muted && "saturate-[0.55] contrast-[1.04]",
            imgClassName,
          )}
          style={s.focal ? { objectPosition: s.focal } : undefined}
        />
      )}
      {tone !== "none" && <div className={cn("absolute inset-0", toneClass[tone])} aria-hidden />}
      {children}
    </div>
  );
}

/** Small credit line for editorial figures. */
export function FigureCaption({ children }: { children: React.ReactNode }) {
  return <p className="mt-3 text-[13px] leading-snug text-graphite-light">{children}</p>;
}
