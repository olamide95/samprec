"use client";

import Link from "next/link";
import { useSitePath } from "@/lib/useSitePath";
import { company, pillars, telHref, type Pillar } from "@/data/samprecData";
import { cn } from "@/lib/utils";

export function activePillar(pathname: string): Pillar {
  if (pathname.startsWith("/digitals")) return "digitals";
  if (pathname.startsWith("/academy")) return "academy";
  return "corporate";
}

/**
 * The practice switcher. Three parts of one firm, always visible — the active
 * one marked with a brass rule beneath rather than a pill.
 */
export function UtilityBar({ clear = false }: { clear?: boolean }) {
  const pathname = useSitePath();
  const active = activePillar(pathname);

  return (
    <div className={cn("border-b border-white/10 transition-colors duration-500", clear ? "bg-transparent" : "bg-ink")}>
      <div className="container-grid flex h-10 items-center justify-between gap-6">
        <nav aria-label="Samprec practices" className="flex items-center">
          {pillars.map((p) => {
            const on = active === p.id;
            return (
              <Link
                key={p.id}
                href={p.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "relative px-3 py-2.5 text-[12.5px] transition-colors first:pl-0",
                  on ? "text-white" : "text-white/45 hover:text-white/80",
                )}
                style={{ fontWeight: 580 }}
              >
                {p.label}
                {on && (
                  <span
                    aria-hidden
                    className="absolute inset-x-3 bottom-0 h-[2px] bg-brass-bright first:left-0"
                  />
                )}
              </Link>
            );
          })}
        </nav>
        <div className="hidden items-center gap-5 text-[12.5px] text-white/45 md:flex">
          <span>Mon&nbsp;–&nbsp;Sat, 9:00&nbsp;–&nbsp;17:00</span>
          <span aria-hidden className="h-3 w-px bg-white/15" />
          <a href={telHref(company.primaryPhone)} className="t-figure hover:text-white">
            {company.primaryPhone}
          </a>
          <span aria-hidden className="h-3 w-px bg-white/15" />
          <a href={`mailto:${company.primaryEmail}`} className="hover:text-white">
            {company.primaryEmail}
          </a>
        </div>
      </div>
    </div>
  );
}
