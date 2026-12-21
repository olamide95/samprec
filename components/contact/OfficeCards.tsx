"use client";

import { Check, Copy, Mail, MapPin, Navigation, Phone, UserRound } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { telHref, type Office } from "@/data/samprecData";
import { cn } from "@/lib/utils";

/** Offices by country, one tab each — address, people to speak to, phones, email and a map. */
export function OfficeCards({ offices }: { offices: Office[] }) {
  const [active, setActive] = useState<string>(offices[0]?.id ?? "");
  const [copied, setCopied] = useState(false);
  const office = offices.find((o) => o.id === active) ?? offices[0];
  if (!office) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(office.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div role="tablist" aria-label="Offices by country" className="flex flex-wrap gap-2 border-b border-rule">
        {offices.map((o) => (
          <button
            key={o.id}
            role="tab"
            type="button"
            aria-selected={o.id === office.id}
            onClick={() => setActive(o.id)}
            className={cn(
              "-mb-px border-b-2 px-4 pb-3 pt-1 text-left transition",
              o.id === office.id ? "border-brass text-ink" : "border-transparent text-graphite hover:text-ink",
            )}
          >
            <span className="block text-[15px] font-semibold">{o.country}</span>
            <span className="t-label mt-0.5 block text-graphite-light">{o.city}</span>
          </button>
        ))}
      </div>

      <div role="tabpanel" className="mt-8 grid gap-6 lg:grid-cols-12">
        <article className="rounded-[3px] border border-rule bg-white p-7 md:p-9 lg:col-span-5">
          <p className="t-label text-brass">{office.role}</p>
          <h3 className="font-display mt-4 text-[28px] font-semibold tracking-tight">{office.name}</h3>
          <p className="mt-4 flex gap-2 text-[15.5px] leading-relaxed text-graphite">
            <MapPin className="mt-1 size-4 shrink-0 text-brass" aria-hidden /> {office.address}
          </p>
          {office.hours ? <p className="mt-2 font-mono text-xs text-graphite-light">{office.hours}</p> : null}

          {office.contactName ? (
            <div className="mt-7 flex items-center gap-4 border-t border-rule pt-6">
              {office.contactPhoto ? (
                <Image src={office.contactPhoto} alt="" width={56} height={56} className="size-14 rounded-full object-cover" />
              ) : (
                <span className="grid size-14 place-items-center rounded-full bg-brass-pale text-brass">
                  <UserRound className="size-6" aria-hidden />
                </span>
              )}
              <div>
                <p className="t-label text-graphite-light">Your contact</p>
                <p className="mt-1 text-[16px] font-semibold text-ink">{office.contactName}</p>
                {office.contactTitle ? <p className="text-[14px] text-graphite">{office.contactTitle}</p> : null}
              </div>
            </div>
          ) : null}

          <ul className="mt-7 space-y-2 border-t border-rule pt-6">
            {office.phones.map((p) => (
              <li key={p}>
                <a href={telHref(p)} className="inline-flex items-center gap-2.5 text-[15px] font-semibold text-ink hover:text-brass">
                  <Phone className="size-4 text-brass" aria-hidden /> {p}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${office.email}`} className="inline-flex items-center gap-2.5 text-[15px] font-semibold text-ink hover:text-brass">
                <Mail className="size-4 text-brass" aria-hidden /> {office.email}
              </a>
            </li>
          </ul>

          <div className="mt-7 flex flex-wrap gap-2">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(office.mapQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[2px] bg-ink px-3.5 py-2 text-xs font-semibold text-white hover:bg-black"
            >
              <Navigation className="size-3.5" /> Directions
            </a>
            <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-2 text-xs font-semibold ring-1 ring-rule hover:ring-ink/40">
              {copied ? <Check className="size-3.5 text-brass" /> : <Copy className="size-3.5" />} {copied ? "Copied" : "Copy address"}
            </button>
          </div>
        </article>
        <div className="overflow-hidden rounded-[3px] border border-rule bg-white lg:col-span-7">
          <iframe
            key={office.id}
            title={`Map — ${office.name}, ${office.city}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(office.mapQuery)}&output=embed`}
            className="h-full min-h-[440px] w-full grayscale-[0.6]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
