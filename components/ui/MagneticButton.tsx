"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The site's action. A squared block with a brass rule that draws across on
 * hover — no floating arrow, no spring. The label never moves, so the target
 * never moves away from the pointer.
 *
 * (Name kept from the previous system so every existing call site still works.)
 */
type Variant = "copper" | "primary" | "ink" | "outline" | "ghost-light" | "brass";

interface Props {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  icon?: boolean;
  external?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  size?: "sm" | "md";
}

const base =
  "group relative inline-flex items-center justify-center overflow-hidden rounded-[3px] font-[600] transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-45";

const variants: Record<Variant, string> = {
  copper: "bg-ink text-limestone hover:bg-moss",
  primary: "bg-ink text-limestone hover:bg-moss",
  ink: "bg-ink text-limestone hover:bg-moss",
  outline: "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-limestone",
  "ghost-light": "border border-white/30 text-white hover:border-white hover:bg-white hover:text-ink",
  brass: "bg-brass text-ink hover:bg-brass-bright",
};

const sizes = {
  sm: "px-4 py-2 text-[13px]",
  md: "px-6 py-[13px] text-[14px]",
};

export function MagneticButton({
  href,
  onClick,
  children,
  variant = "primary",
  className,
  external,
  type = "button",
  disabled,
  size = "md",
}: Props) {
  const cls = cn(base, variants[variant], sizes[size], className);

  const inner = (
    <>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-brass-bright transition-transform duration-[420ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
      />
      <span className="relative" style={{ fontVariationSettings: '"wdth" 104, "wght" 620' }}>
        {children}
      </span>
    </>
  );

  if (href) {
    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {inner}
      </a>
    ) : (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={cls} disabled={disabled}>
      {inner}
    </button>
  );
}
