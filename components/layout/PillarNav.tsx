"use client";

import Link from "next/link";
import { useSitePath } from "@/lib/useSitePath";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  theme: "academy" | "digitals";
  brand: string;
  links: { label: string; href: string }[];
  cta: { label: string; href: string };
}

/**
 * The sub-navigation for a practice. It sits under the main header as a quiet
 * band, with the active section marked by a brass rule rather than a pill.
 */
export function PillarNav({ theme, brand, links, cta }: Props) {
  const pathname = useSitePath();
  const dark = theme === "digitals";
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const isActive = (href: string) => (href === links[0].href ? pathname === href : pathname.startsWith(href));
  const current = links.find((l) => isActive(l.href)) ?? links[0];

  return (
    <div
      className={cn(
        "sticky top-[114px] z-40 border-b backdrop-blur-xl",
        dark ? "border-white/10 bg-ink/92" : "border-rule bg-chalk/92",
      )}
    >
      <div className="container-grid flex h-[52px] items-center gap-6">
        <Link
          href={links[0].href}
          className={cn(
            "shrink-0 text-[14px]",
            dark ? "text-white" : "text-ink",
          )}
          style={{ fontWeight: 650 }}
        >
          {brand}
        </Link>
        <span aria-hidden className={cn("h-4 w-px shrink-0", dark ? "bg-white/15" : "bg-rule")} />

        {/* Phones: one button that opens every section, so nothing hides off-screen */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="pillar-sections"
          className={cn(
            "ml-auto flex items-center gap-2 rounded-[3px] px-3 py-2 text-[13.5px] md:hidden",
            dark ? "bg-white/[0.08] text-white" : "bg-ink/[0.06] text-ink",
          )}
          style={{ fontWeight: 600 }}
        >
          {current.label}
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
        </button>

        <nav
          aria-label={`${brand} sections`}
          className="no-scrollbar -mx-1 hidden flex-1 items-center gap-1 overflow-x-auto md:flex"
        >
          {links.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap px-3 py-[15px] text-[13.5px] transition-colors",
                  active
                    ? dark
                      ? "text-white"
                      : "text-ink"
                    : dark
                      ? "text-white/50 hover:text-white"
                      : "text-graphite hover:text-ink",
                )}
                style={{ fontWeight: 540 }}
              >
                {l.label}
                {active && (
                  <span aria-hidden className="absolute inset-x-3 bottom-0 h-[2px] bg-brass" />
                )}
              </Link>
            );
          })}
        </nav>

        <Link
          href={cta.href}
          className={cn(
            "hidden shrink-0 rounded-[3px] px-4 py-2 text-[13px] transition-colors sm:inline-flex",
            dark
              ? "bg-brass text-white hover:bg-brass-bright"
              : "bg-ink text-limestone hover:bg-moss",
          )}
          style={{ fontWeight: 620 }}
        >
          {cta.label}
        </Link>
      </div>

      {open && (
        <div id="pillar-sections" className={cn("border-t md:hidden", dark ? "border-white/10 bg-ink" : "border-rule bg-chalk")}>
          <ul className="container-grid py-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between border-b py-3.5 text-[15px] last:border-0",
                    dark ? "border-white/[0.07]" : "border-rule",
                    isActive(l.href) ? (dark ? "text-brass-bright" : "text-brass") : dark ? "text-white" : "text-ink",
                  )}
                  style={{ fontWeight: 560 }}
                >
                  {l.label}
                  {isActive(l.href) && <span className="size-1.5 rounded-full bg-brass" />}
                </Link>
              </li>
            ))}
          </ul>
          <div className="container-grid pb-4">
            <Link href={cta.href} className={cn("flex justify-center rounded-[3px] px-4 py-3 text-[14px]", dark ? "bg-brass text-white" : "bg-ink text-limestone")} style={{ fontWeight: 620 }}>
              {cta.label}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
