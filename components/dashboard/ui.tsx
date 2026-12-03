import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ============================================================================
 * Dashboard primitives. Same palette and type system as the public site, set
 * denser: figures in mono, rules instead of shadows, no card drop-shadows.
 * ========================================================================== */

export function Panel({
  title,
  action,
  children,
  className,
  flush,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  flush?: boolean;
}) {
  return (
    <section className={cn("rounded-[3px] border border-rule bg-chalk", className)}>
      {title && (
        <header className="flex items-center justify-between gap-4 border-b border-rule px-5 py-3.5">
          <h2
            className="text-[14.5px] text-ink"
            style={{ fontVariationSettings: '"wdth" 100, "wght" 620' }}
          >
            {title}
          </h2>
          {action}
        </header>
      )}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

export function Stat({
  label,
  value,
  sub,
  trend,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  trend?: { dir: "up" | "down" | "flat"; text: string };
  accent?: "ok" | "warn" | "risk" | "info";
}) {
  const accents = {
    ok: "text-ok",
    warn: "text-warn",
    risk: "text-risk",
    info: "text-info",
  };
  return (
    <div className="rounded-[3px] border border-rule bg-chalk p-5">
      <p className="text-[12.5px] text-graphite-light">{label}</p>
      <p
        className={cn(
          "t-figure mt-3 text-[26px] leading-none",
          accent ? accents[accent] : "text-ink",
        )}
      >
        {value}
      </p>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        {sub && <p className="text-[12.5px] leading-snug text-graphite-light">{sub}</p>}
        {trend && (
          <span
            className={cn(
              "t-figure shrink-0 text-[12px]",
              trend.dir === "up" ? "text-ok" : trend.dir === "down" ? "text-risk" : "text-graphite-light",
            )}
          >
            {trend.dir === "up" ? "▲" : trend.dir === "down" ? "▼" : "—"} {trend.text}
          </span>
        )}
      </div>
    </div>
  );
}

const pillTones: Record<string, string> = {
  "On track": "border-ok/30 bg-ok/10 text-ok",
  Complete: "border-ok/30 bg-ok/10 text-ok",
  Paid: "border-ok/30 bg-ok/10 text-ok",
  Won: "border-ok/30 bg-ok/10 text-ok",
  Certified: "border-ok/30 bg-ok/10 text-ok",
  Full: "border-ok/30 bg-ok/10 text-ok",
  Running: "border-info/30 bg-info/10 text-info",
  Issued: "border-info/30 bg-info/10 text-info",
  Delivery: "border-info/30 bg-info/10 text-info",
  New: "border-info/30 bg-info/10 text-info",
  Open: "border-rule bg-limestone text-graphite",
  Draft: "border-rule bg-limestone text-graphite",
  Closed: "border-rule bg-limestone text-graphite-light",
  Watch: "border-warn/35 bg-warn/10 text-warn",
  "Few seats": "border-warn/35 bg-warn/10 text-warn",
  Qualifying: "border-warn/35 bg-warn/10 text-warn",
  "Proposal sent": "border-warn/35 bg-warn/10 text-warn",
  "At risk": "border-risk/30 bg-risk/10 text-risk",
  Overdue: "border-risk/30 bg-risk/10 text-risk",
};

export function Pill({ children }: { children: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-[2px] border px-2 py-[3px] text-[11.5px] leading-none",
        pillTones[children] ?? "border-rule bg-limestone text-graphite",
      )}
      style={{ fontVariationSettings: '"wdth" 108, "wght" 580' }}
    >
      {children}
    </span>
  );
}

/** A horizontal progress rule — a measuring bar, not a rounded pill. */
export function Bar({
  value,
  max = 100,
  tone = "ink",
  height = 4,
}: {
  value: number;
  max?: number;
  tone?: "ink" | "ok" | "warn" | "risk" | "brass";
  height?: number;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const tones = {
    ink: "bg-ink",
    ok: "bg-ok",
    warn: "bg-warn",
    risk: "bg-risk",
    brass: "bg-brass",
  };
  return (
    <div className="w-full bg-limestone-dim" style={{ height }}>
      <div className={cn("h-full", tones[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}

/* ------------------------------------------------------------- tables --- */

export function Table({ children, minWidth = 860 }: { children: ReactNode; minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export function Th({
  children,
  align = "left",
  className,
}: {
  children?: ReactNode;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <th
      scope="col"
      className={cn(
        "whitespace-nowrap border-b border-rule px-5 py-3 text-[11.5px] text-graphite-light",
        align === "right" && "text-right",
        className,
      )}
      style={{ fontVariationSettings: '"wdth" 112, "wght" 600' }}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  align = "left",
  mono,
  strong,
  className,
}: {
  children?: ReactNode;
  align?: "left" | "right";
  mono?: boolean;
  strong?: boolean;
  className?: string;
}) {
  return (
    <td
      className={cn(
        "border-b border-rule px-5 py-3.5 text-[13.5px] align-middle",
        align === "right" && "text-right",
        mono && "t-figure",
        strong ? "text-ink" : "text-graphite",
        className,
      )}
      style={strong && !mono ? { fontVariationSettings: '"wdth" 98, "wght" 580' } : undefined}
    >
      {children}
    </td>
  );
}

/* ------------------------------------------------------------- charts --- */

/** Stacked-free area + line chart, drawn by hand so it matches the palette. */
export function AreaChart({
  data,
  height = 190,
  valueKey = "certified",
  compareKey,
  format = (n: number) => String(n),
}: {
  data: { month: string; [k: string]: number | string }[];
  height?: number;
  valueKey?: string;
  compareKey?: string;
  format?: (n: number) => string;
}) {
  const w = 760;
  const h = height;
  const padB = 26;
  const padT = 12;
  const vals = data.map((d) => Number(d[valueKey]));
  const cmp = compareKey ? data.map((d) => Number(d[compareKey])) : [];
  const max = Math.max(...vals) * 1.12 || 1;
  // the comparison series is an order of magnitude smaller, so it is plotted
  // against its own axis and labelled on the right rather than flattened
  const maxCmp = cmp.length ? Math.max(...cmp) * 1.12 : 1;
  const x = (i: number) => (i / (data.length - 1)) * w;
  const y = (v: number) => padT + (1 - v / max) * (h - padT - padB);
  const yc = (v: number) => padT + (1 - v / maxCmp) * (h - padT - padB);

  const line = (series: number[], scale: (v: number) => number = y) =>
    series.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${scale(v).toFixed(1)}`).join(" ");
  const area = `${line(vals)} L${w},${h - padB} L0,${h - padB} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Certified value by month">
      <defs>
        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b5446" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#1b5446" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map((t) => (
        <line
          key={t}
          x1="0"
          x2={w}
          y1={padT + t * (h - padT - padB)}
          y2={padT + t * (h - padT - padB)}
          stroke="#d4d8d0"
          strokeWidth="1"
        />
      ))}
      <path d={area} fill="url(#areaFill)" />
      {compareKey && (
        <path d={line(cmp, yc)} fill="none" stroke="#a97b34" strokeWidth="1.5" strokeDasharray="4 3" />
      )}
      <path d={line(vals)} fill="none" stroke="#0f3b31" strokeWidth="2" />
      {vals.map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v)} r={i === vals.length - 1 ? 3.5 : 0} fill="#0f3b31" />
      ))}
      {data.map((d, i) => (
        <text
          key={d.month as string}
          x={x(i)}
          y={h - 8}
          textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"}
          fontSize="10"
          fill="#78857f"
          fontFamily="JetBrains Mono Variable, monospace"
        >
          {d.month}
        </text>
      ))}
      <text x="0" y="10" fontSize="10" fill="#78857f" fontFamily="JetBrains Mono Variable, monospace">
        {format(Math.round(max))}
      </text>
      {compareKey && (
        <text
          x={w}
          y="10"
          textAnchor="end"
          fontSize="10"
          fill="#a97b34"
          fontFamily="JetBrains Mono Variable, monospace"
        >
          {format(Math.round(maxCmp))}
        </text>
      )}
    </svg>
  );
}

/** Horizontal bars — used for stage distribution and utilisation. */
export function BarRows({
  rows,
  format = (n: number) => String(n),
  tone = "ink",
}: {
  rows: { label: string; value: number; note?: string }[];
  format?: (n: number) => string;
  tone?: "ink" | "brass" | "ok";
}) {
  const max = Math.max(...rows.map((r) => r.value)) || 1;
  return (
    <ul className="space-y-3.5">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-[13.5px] text-ink">{r.label}</span>
            <span className="t-figure text-[12.5px] text-graphite">
              {r.note ?? format(r.value)}
            </span>
          </div>
          <div className="mt-2">
            <Bar value={r.value} max={max} tone={tone} height={5} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Ring chart for a single proportion (seats filled, pipeline weighting). */
export function Ring({
  pct,
  label,
  caption,
  size = 132,
}: {
  pct: number;
  label: string;
  caption?: string;
  size?: number;
}) {
  const r = size / 2 - 9;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} role="img" aria-label={`${label}: ${pct}%`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e5e8e1" strokeWidth="9" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#0f3b31"
          strokeWidth="9"
          strokeDasharray={`${(c * pct) / 100} ${c}`}
          strokeLinecap="butt"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="22"
          fill="#07211c"
          fontFamily="JetBrains Mono Variable, monospace"
        >
          {pct}%
        </text>
      </svg>
      <div>
        <p className="text-[14px] text-ink" style={{ fontVariationSettings: '"wdth" 100, "wght" 600' }}>
          {label}
        </p>
        {caption && <p className="mt-1.5 max-w-[24ch] text-[13px] leading-snug text-graphite-light">{caption}</p>}
      </div>
    </div>
  );
}
