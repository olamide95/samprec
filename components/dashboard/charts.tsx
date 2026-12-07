"use client";

/** Horizontal bars — one row per category. */
export function BarList({ data, format = (n: number) => String(n) }: { data: { label: string; value: number; sub?: string }[]; format?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-[13px]">
            <span className="truncate text-ink">{d.label}</span>
            <span className="shrink-0 tabular-nums text-graphite">
              {format(d.value)}
              {d.sub ? <span className="ml-1.5 text-graphite-light">{d.sub}</span> : null}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-limestone">
            <div className="h-full rounded-full bg-ink transition-[width] duration-700" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Weekly column chart with stacked series. */
export function Columns({ data, series }: { data: { label: string; values: number[] }[]; series: { name: string; color: string }[] }) {
  const max = Math.max(1, ...data.map((d) => d.values.reduce((a, b) => a + b, 0)));
  const h = 150;
  return (
    <div>
      <div className="flex items-end gap-2" style={{ height: h }}>
        {data.map((d) => {
          const total = d.values.reduce((a, b) => a + b, 0);
          return (
            <div key={d.label} className="group relative flex h-full flex-1 flex-col justify-end">
              <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 text-[11px] tabular-nums text-graphite opacity-0 transition group-hover:opacity-100">{total}</span>
              <div className="flex flex-col-reverse overflow-hidden rounded-t-md" style={{ height: `${(total / max) * 100}%`, minHeight: total ? 3 : 0 }}>
                {d.values.map((v, i) => (
                  <div key={i} style={{ height: `${total ? (v / total) * 100 : 0}%`, background: series[i].color }} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-2">
        {data.map((d) => (
          <span key={d.label} className="flex-1 text-center text-[10.5px] text-graphite-light">
            {d.label}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-4">
        {series.map((s) => (
          <span key={s.name} className="flex items-center gap-1.5 text-[12px] text-graphite">
            <span className="size-2.5 rounded-sm" style={{ background: s.color }} /> {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Ring for a single proportion. */
export function Ring({ value, size = 96, label }: { value: number; size?: number; label?: string }) {
  const r = size / 2 - 7;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-limestone-dim)" strokeWidth={7} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={v > 100 ? "var(--color-risk)" : "var(--color-brass)"} strokeWidth={7} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * v) / 100} style={{ transition: "stroke-dashoffset .8s" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[20px] font-[700] tabular-nums text-ink">{Math.round(value)}%</span>
        {label && <span className="text-[10.5px] text-graphite">{label}</span>}
      </div>
    </div>
  );
}
