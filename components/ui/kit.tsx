import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ============================================================================
 * Structural devices. Each one encodes something about the content:
 * the rule is a ruler, the label is a field name, the figure is a measurement.
 * ========================================================================== */

/** A divider that is literally a measuring rule: hairline plus ticks. */
export function Measure({ dark, brass, className }: { dark?: boolean; brass?: boolean; className?: string }) {
  return (
    <div
      className={cn("measure", dark && "measure-dark", brass && "measure-brass", className)}
      aria-hidden
    />
  );
}

/**
 * The site's structural label. Expanded width, sentence case — deliberately
 * not an all-caps monospace eyebrow.
 */
export function Label({
  children,
  tone = "graphite",
  className,
}: {
  children: ReactNode;
  tone?: "graphite" | "brass" | "light" | "ink";
  className?: string;
}) {
  const tones = {
    graphite: "text-graphite-light",
    brass: "text-brass",
    light: "text-white/55",
    ink: "text-ink",
  };
  return <p className={cn("t-label", tones[tone], className)}>{children}</p>;
}

/** A measured figure: mono, tabular, with its unit set smaller and quieter. */
export function Figure3({
  value,
  unit,
  label,
  dark,
  size = "md",
}: {
  value: string;
  unit?: string;
  label: string;
  dark?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = { sm: "text-[22px]", md: "text-[32px]", lg: "text-[44px]" };
  return (
    <div>
      <p className={cn("t-figure leading-none", sizes[size], dark ? "text-white" : "text-ink")}>
        {value}
        {unit && (
          <span className={cn("ml-1 text-[0.5em]", dark ? "text-brass-bright" : "text-brass")}>{unit}</span>
        )}
      </p>
      <p className={cn("mt-2.5 text-[13.5px] leading-snug", dark ? "text-white/55" : "text-graphite")}>
        {label}
      </p>
    </div>
  );
}

/** Section heading. `index` is accepted for compatibility but no longer printed
 *  — numbering is reserved for content that is genuinely a sequence. */
export function SectionHead({
  eyebrow,
  title,
  intro,
  action,
  dark,
  align = "split",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  action?: ReactNode;
  dark?: boolean;
  align?: "split" | "stack";
  className?: string;
}) {
  return (
    <div className={className}>
      <Measure dark={dark} />
      <div
        className={cn(
          "mt-7 gap-x-12 gap-y-6",
          align === "split" ? "grid md:grid-cols-12" : "flex flex-col",
        )}
      >
        <div className={align === "split" ? "md:col-span-7" : ""}>
          {eyebrow && <Label tone={dark ? "brass" : "brass"}>{eyebrow}</Label>}
          <h2
            className={cn(
              "t-title mt-4 text-[clamp(30px,4vw,54px)]",
              dark ? "text-white" : "text-ink",
            )}
          >
            {title}
          </h2>
        </div>
        <div
          className={cn(
            align === "split" ? "md:col-span-5 md:self-end" : "",
            "flex flex-col items-start gap-6",
          )}
        >
          {intro && (
            <p className={cn("t-lede max-w-[46ch]", dark ? "text-white/65" : "text-graphite")}>
              {intro}
            </p>
          )}
          {action}
        </div>
      </div>
    </div>
  );
}

/** Small meta row. Items are separated by a rule, never by a middle dot. */
export function Meta({ items, dark }: { items: ReactNode[]; dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {items.filter(Boolean).map((item, i) => (
        <span key={i} className="flex items-center gap-4">
          {i > 0 && (
            <span
              aria-hidden
              className={cn("h-3 w-px", dark ? "bg-white/25" : "bg-rule")}
            />
          )}
          <span className={cn("text-[13px]", dark ? "text-white/60" : "text-graphite")}>{item}</span>
        </span>
      ))}
    </div>
  );
}

/** Numbered step marker — used only where content really is a sequence. */
export function StepMark({ n, dark }: { n: number | string; dark?: boolean }) {
  return (
    <span
      className={cn(
        "t-figure inline-flex size-9 shrink-0 items-center justify-center rounded-full border text-[13px]",
        dark ? "border-white/25 text-brass-bright" : "border-rule text-brass",
      )}
    >
      {typeof n === "number" ? String(n).padStart(2, "0") : n}
    </span>
  );
}

/** A chip for taxonomy (sector, level, category). */
export function Tag({
  children,
  dark,
  active,
  className,
}: {
  children: ReactNode;
  dark?: boolean;
  active?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[2px] border px-2.5 py-1 text-[12px] leading-none",
        active
          ? "border-ink bg-ink text-limestone"
          : dark
            ? "border-white/20 text-white/70"
            : "border-rule bg-chalk text-graphite",
        className,
      )}
      style={{ fontVariationSettings: '"wdth" 108, "wght" 560' }}
    >
      {children}
    </span>
  );
}
