"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  const pathname = usePathname();
  const dark = theme === "digitals";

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
          style={{ fontVariationSettings: '"wdth" 96, "wght" 650' }}
        >
          {brand}
        </Link>
        <span aria-hidden className={cn("h-4 w-px shrink-0", dark ? "bg-white/15" : "bg-rule")} />

        <nav
          aria-label={`${brand} sections`}
          className="no-scrollbar -mx-1 flex flex-1 items-center gap-1 overflow-x-auto"
        >
          {links.map((l) => {
            const active = l.href === links[0].href ? pathname === l.href : pathname.startsWith(l.href);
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
                style={{ fontVariationSettings: '"wdth" 100, "wght" 540' }}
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
              ? "bg-brass text-ink hover:bg-brass-bright"
              : "bg-ink text-limestone hover:bg-moss",
          )}
          style={{ fontVariationSettings: '"wdth" 104, "wght" 620' }}
        >
          {cta.label}
        </Link>
      </div>
    </div>
  );
}
