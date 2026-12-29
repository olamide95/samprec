"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { Label } from "@/components/ui/kit";
import { Reveal } from "@/components/ui/Reveal";
import { telHref, type Office } from "@/data/samprecData";
import { cn } from "@/lib/utils";
import { PINS, WORLD } from "./worldDots";

const ZONES: Record<string, { tz: string; flag: string; region: string }> = {
  abuja: { tz: "Africa/Lagos", flag: "🇳🇬", region: "West Africa" },
  "north-america": { tz: "America/Indiana/Indianapolis", flag: "🇺🇸", region: "North America" },
  "southern-africa": { tz: "Africa/Maputo", flag: "🇲🇿", region: "Southern & Eastern Africa" },
};

function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

const localTime = (now: Date | null, tz: string) =>
  now ? new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(now) : "--:--";

const isOpen = (now: Date | null, tz: string) => {
  if (!now) return false;
  const p = new Intl.DateTimeFormat("en-GB", { weekday: "short", hour: "numeric", hourCycle: "h23", timeZone: tz }).formatToParts(now);
  const day = p.find((x) => x.type === "weekday")?.value;
  const hour = Number(p.find((x) => x.type === "hour")?.value);
  return day !== "Sun" && hour >= 9 && hour < 17;
};

/**
 * The firm's international presence: a dotted world map with the three offices
 * pinned and linked, and a card per office with its live local time.
 */
export function GlobalOffices({ offices, tone = "dark" }: { offices: Office[]; tone?: "dark" | "light" }) {
  const now = useNow();
  const [hover, setHover] = useState<string | null>(null);
  const dark = tone === "dark";
  const pins = offices.filter((o) => PINS[o.id]);
  const hq = PINS.abuja;

  return (
    <section id="offices" className={cn("relative overflow-hidden py-24 md:py-32", dark ? "bg-ink text-white" : "bg-limestone text-ink")}>
      <div className="container-grid">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <Label tone={dark ? "light" : "brass"}>Offices in Africa and North America</Label>
            <h2 className={cn("t-title mt-5 max-w-[18ch] text-[clamp(34px,4.4vw,64px)]", dark ? "text-white" : "text-ink")}>
              Local desks in <em className={dark ? "text-brass-bright" : "text-brass"}>{pins.length} countries,</em> one standard of advice.
            </h2>
          </div>
          <p className={cn("text-[16px] leading-relaxed md:col-span-5", dark ? "text-white/60" : "text-graphite")}>
            Our Abuja head office works alongside our North America and Southern &amp; Eastern Africa offices, so clients and funders deal with a team that knows the local market and reports to international standards.
          </p>
        </div>

        {/* map */}
        <Reveal>
          <div className={cn("relative mt-14 overflow-hidden rounded-[3px] border", dark ? "border-white/10 bg-white/[0.02]" : "border-rule bg-chalk")}>
            <svg viewBox={`0 0 ${WORLD.w} ${WORLD.h}`} className="block h-auto w-full" role="img"
              aria-label={`World map showing Samprec offices in ${pins.map((o) => o.city).join(", ")}`}>
              <path d={WORLD.d} stroke={dark ? "rgba(255,255,255,0.16)" : "rgba(20,24,22,0.16)"} strokeWidth={3.4} strokeLinecap="round" />
              {pins.filter((o) => o.id !== "abuja").map((o) => {
                const [x, y] = PINS[o.id];
                const mx = (x + hq[0]) / 2;
                const my = Math.min(y, hq[1]) - 70;
                return (
                  <path key={o.id} d={`M${hq[0]} ${hq[1]} Q${mx} ${my} ${x} ${y}`} fill="none"
                    stroke="var(--color-brass-bright, #d39a4b)" strokeWidth={1.4} strokeDasharray="5 6"
                    className="animate-[dash_2.4s_linear_infinite]" opacity={hover && hover !== o.id ? 0.25 : 0.9} />
                );
              })}
              {pins.map((o) => {
                const [x, y] = PINS[o.id];
                const on = hover === o.id;
                return (
                  <g key={o.id} transform={`translate(${x} ${y})`} onMouseEnter={() => setHover(o.id)} onMouseLeave={() => setHover(null)} className="cursor-pointer">
                    <circle r={18} fill="var(--color-brass-bright, #d39a4b)" opacity={0.18} className="animate-[pin-pulse_2.6s_ease-out_infinite]" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
                    <circle r={on ? 8 : 6.5} fill="var(--color-brass-bright, #d39a4b)" stroke={dark ? "#0f1412" : "#fff"} strokeWidth={2.5} />
                    <text y={-16} textAnchor="middle" fontSize={15} fontWeight={650} fill={dark ? "#fff" : "#141816"}>{o.city}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </Reveal>

        {/* offices */}
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {offices.map((o, i) => {
            const z = ZONES[o.id] ?? { tz: "Africa/Lagos", flag: "", region: o.role };
            const open = isOpen(now, z.tz);
            return (
              <Reveal key={o.id} delay={i * 0.08}>
                <article
                  onMouseEnter={() => setHover(o.id)}
                  onMouseLeave={() => setHover(null)}
                  className={cn(
                    "flex h-full flex-col rounded-[3px] border p-7 transition-colors duration-300",
                    dark ? "border-white/10 bg-white/[0.03] hover:border-brass-bright/50" : "border-rule bg-white hover:border-brass/50",
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className={cn("t-label", dark ? "text-brass-bright" : "text-brass")}>{i === 0 ? "Head office" : z.region}</p>
                      <h3 className="font-display mt-3 text-[26px] font-semibold tracking-tight">
                        <span aria-hidden className="mr-2">{z.flag}</span>{o.city}
                      </h3>
                      <p className={cn("text-[14px]", dark ? "text-white/55" : "text-graphite")}>{o.country}</p>
                    </div>
                    <div className="text-right">
                      <p className="t-figure text-[22px] leading-none">{localTime(now, z.tz)}</p>
                      <p className={cn("mt-1.5 inline-flex items-center gap-1.5 text-[11.5px]", dark ? "text-white/50" : "text-graphite-light")}>
                        <span className={cn("size-1.5 rounded-full", open ? "bg-emerald-400" : dark ? "bg-white/30" : "bg-graphite-light")} />
                        {open ? "Open now" : "Closed now"}
                      </p>
                    </div>
                  </div>
                  <ul className={cn("mt-6 space-y-3 border-t pt-6 text-[14.5px] leading-snug", dark ? "border-white/10 text-white/75" : "border-rule text-graphite")}>
                    <li className="flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-brass-bright" aria-hidden />{o.address}</li>
                    {o.phones.slice(0, 2).map((p) => (
                      <li key={p} className="flex gap-2.5"><Phone className="mt-0.5 size-4 shrink-0 text-brass-bright" aria-hidden />
                        <a href={telHref(p)} className="t-figure hover:underline">{p}</a></li>
                    ))}
                    <li className="flex gap-2.5"><Mail className="mt-0.5 size-4 shrink-0 text-brass-bright" aria-hidden />
                      <a href={`mailto:${o.email}`} className="break-all hover:underline">{o.email}</a></li>
                    {o.hours ? <li className="flex gap-2.5"><Clock className="mt-0.5 size-4 shrink-0 text-brass-bright" aria-hidden />{o.hours}</li> : null}
                  </ul>
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.mapQuery || o.address)}`} target="_blank" rel="noopener noreferrer"
                    className={cn("mt-auto inline-flex items-center gap-1.5 pt-6 text-[14px] font-semibold", dark ? "text-brass-bright" : "text-brass")}>
                    Get directions <ArrowUpRight className="size-4" />
                  </a>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
