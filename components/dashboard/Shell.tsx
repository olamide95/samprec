"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  Banknote,
  Building2,
  CalendarDays,
  GraduationCap,
  Inbox,
  LayoutGrid,
  Menu,
  MonitorSmartphone,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { company } from "@/data/samprecData";
import { portfolio } from "@/data/dashboardData";

const groups: {
  title: string;
  items: { href: string; label: string; icon: typeof LayoutGrid; badge?: string }[];
}[] = [
  {
    title: "Practice",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutGrid },
      { href: "/dashboard/commissions", label: "Commissions", icon: Building2 },
      { href: "/dashboard/valuations", label: "Valuations", icon: Banknote },
      { href: "/dashboard/enquiries", label: "Enquiries", icon: Inbox },
    ],
  },
  {
    title: "Business lines",
    items: [
      { href: "/dashboard/academy", label: "Academy", icon: GraduationCap },
      { href: "/dashboard/digitals", label: "Digitals", icon: MonitorSmartphone },
    ],
  },
  {
    title: "Organisation",
    items: [
      { href: "/dashboard/team", label: "Team", icon: Users },
      { href: "/dashboard/calendar", label: "Calendar", icon: CalendarDays },
    ],
  },
];

export function DashboardShell({
  title,
  lede,
  actions,
  children,
}: {
  title: string;
  lede?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex-1 overflow-y-auto px-3 py-5">
      {groups.map((g) => (
        <div key={g.title} className="mb-7">
          <p className="t-label px-3 pb-3 text-white/35">{g.title}</p>
          <ul className="space-y-0.5">
            {g.items.map((item) => {
              const on =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "relative flex items-center gap-3 rounded-[3px] px-3 py-2.5 text-[14px] transition-colors",
                      on ? "bg-white/[0.07] text-white" : "text-white/55 hover:bg-white/[0.04] hover:text-white",
                    )}
                    style={{ fontVariationSettings: '"wdth" 100, "wght" 540' }}
                  >
                    {on && (
                      <span aria-hidden className="absolute inset-y-1.5 left-0 w-[2px] bg-brass-bright" />
                    )}
                    <Icon className={cn("size-[17px]", on ? "text-brass-bright" : "text-white/40")} aria-hidden />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-limestone lg:flex">
      {/* sidebar */}
      <aside className="hidden w-[252px] shrink-0 flex-col border-r border-white/10 bg-ink lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="border-b border-white/10 px-5 py-5">
          <Link href="/dashboard" className="block">
            <Image
              src="/brand/samprec-logo-light.png"
              alt={company.name}
              width={238}
              height={102}
              className="h-9 w-auto"
            />
          </Link>
          <p className="t-label mt-3.5 text-white/40">Practice console</p>
        </div>
        {nav}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-[3px] bg-white/[0.05] p-3">
            <span className="t-figure flex size-9 shrink-0 items-center justify-center rounded-full bg-brass text-[13px] text-ink">
              AF
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13.5px] text-white">Ayodele Faleye</span>
              <span className="block truncate text-[12px] text-white/45">Lead Consultant</span>
            </span>
          </div>
          <Link
            href="/"
            className="mt-3 flex items-center gap-1.5 px-3 text-[12.5px] text-white/45 hover:text-white"
          >
            Back to the website <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </aside>

      {/* mobile bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-white/10 bg-ink px-5 py-3 lg:hidden">
        <Link href="/dashboard">
          <Image
            src="/brand/samprec-logo-light.png"
            alt={company.name}
            width={238}
            height={102}
            className="h-8 w-auto"
          />
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          className="inline-flex size-10 items-center justify-center rounded-[3px] border border-white/20 text-white"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-[61px] z-40 flex flex-col bg-ink lg:hidden">{nav}</div>
      )}

      {/* main */}
      <div className="min-w-0 flex-1">
        <header className="border-b border-rule bg-chalk">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 px-5 py-6 md:px-9 md:py-8">
            <div>
              <h1 className="t-title text-[clamp(23px,2.6vw,32px)] text-ink">{title}</h1>
              {lede && <p className="mt-2 max-w-[62ch] text-[14.5px] text-graphite">{lede}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-3">{actions}</div>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-2 border-t border-rule px-5 py-2.5 md:px-9">
            {[
              ["Portfolio", `${portfolio.active} active commissions`],
              ["Overdue", `${portfolio.overdueValue > 0 ? "₦" + (portfolio.overdueValue / 1_000_000).toFixed(0) + "m" : "none"} past due`],
              ["Enquiries", `${portfolio.newEnquiries} awaiting action`],
              ["Utilisation", `${portfolio.avgUtilisation}% average`],
            ].map(([k, v]) => (
              <span key={k} className="flex items-baseline gap-2 text-[12.5px]">
                <span className="text-graphite-light">{k}</span>
                <span className="t-figure text-ink">{v}</span>
              </span>
            ))}
          </div>
        </header>

        <main className="px-5 py-7 md:px-9 md:py-9">{children}</main>
      </div>
    </div>
  );
}
