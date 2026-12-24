import Image from "next/image";
import type { Client } from "@/lib/cms/types";

export const affiliations = [
  { code: "RICS", name: "Royal Institution of Chartered Surveyors", logo: "/brand/affiliations/rics.png" },
  { code: "NIQS", name: "Nigerian Institute of Quantity Surveyors", logo: "/brand/affiliations/niqs.png" },
  { code: "QSRBN", name: "Quantity Surveyors Registration Board of Nigeria", logo: "/brand/affiliations/qsrbn.png" },
  { code: "PMI", name: "Project Management Institute", logo: "/brand/affiliations/pmi.png" },
  { code: "USGBC", name: "U.S. Green Building Council", logo: "/brand/affiliations/usgbc.png" },
];

/** Clients run as a slow marquee; professional bodies sit still beneath. */
export function TrustStrip({ clients }: { clients: Client[] }) {
  const loop = clients.length ? [...clients, ...clients, ...clients, ...clients] : [];
  return (
    <section aria-label="Clients and professional bodies" className="border-y border-rule bg-chalk">
      {loop.length > 0 && (
        <div className="group relative overflow-hidden border-b border-rule py-7">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-chalk to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-chalk to-transparent" />
          <ul className="marquee flex w-max items-center gap-16 group-hover:[animation-play-state:paused]">
            {loop.map((c, i) => (
              <li key={i} className="flex shrink-0 items-center gap-4" aria-hidden={i >= clients.length}>
                {c.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <span className="flex h-20 items-center rounded-[3px] bg-white px-4 ring-1 ring-rule"><img src={c.logo} alt={c.name} className="h-16 w-auto max-w-[180px] object-contain" /></span>
                ) : (
                  <span className="t-title whitespace-nowrap text-[22px] text-ink/70">{c.name}</span>
                )}
                <span aria-hidden className="size-1.5 rotate-45 bg-brass/60" />
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="container-grid flex flex-col gap-6 py-8 md:flex-row md:items-center md:justify-between">
        <p className="t-label text-graphite-light">Chartered &amp; certified with</p>
        <ul className="flex flex-wrap items-center gap-x-8 gap-y-4">
          {affiliations.map((a) => (
            <li key={a.code} className="flex items-center gap-3" title={a.name}>
              <Image src={a.logo} alt={a.name} width={44} height={44} className="size-11 object-contain" />
              <span className="text-[13px] font-[600] text-ink">{a.code}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
