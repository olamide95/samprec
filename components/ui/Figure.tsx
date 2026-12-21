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
  shade: "bg-[linear-gradient(to_top,rgba(21,19,15,0.9)_0%,rgba(21,19,15,0.5)_38%,rgba(21,19,15,0.04)_78%)]",
  deep: "bg-[linear-gradient(to_top,rgba(21,19,15,0.92)_0%,rgba(21,19,15,0.6)_42%,rgba(21,19,15,0.18)_100%)]",
  spruce: "bg-[linear-gradient(145deg,rgba(21,19,15,0.78),rgba(60,45,30,0.38))] mix-blend-multiply",
};

interface Props {
  slot: ImageKey | ImageSlot;
  /** An uploaded image (Firebase Storage or any URL). Wins over the slot. */
  src?: string;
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
  src: uploaded,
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

  // Local files that ship with the site (e.g. /team/*.jpg) are always real
  // photographs; /images/* are optional overrides switched on by env.
  const shipped = s.local && !s.local.startsWith("/images/");
  const chain = [
    uploaded,
    shipped || preferLocal ? s.local : null,
    s.remote,
  ].filter(Boolean) as string[];

  const [step, setStep] = useState(0);
  const key = chain.join("|");
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setStep(0);
  }
  const src = chain[step];

  return (
    <div
      className={cn(
        // "relative" would override a caller's "absolute" (same specificity), collapsing full-bleed heroes to 0px.
        /\b(absolute|fixed)\b/.test(className ?? "") ? "isolate overflow-hidden" : "relative isolate overflow-hidden",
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
