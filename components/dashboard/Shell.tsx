"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ExternalLink, LogOut, Menu, X } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { can, roleLabels, useAuth, type Role } from "@/lib/dashboard/auth";
import { useCollection } from "@/lib/dashboard/data";
import { registry } from "@/lib/dashboard/registry";
import { cn } from "@/lib/utils";
import { Icon } from "./icons";
import { Avatar } from "./ui";

interface NavItem {
  label: string;
  href: string;
  icon: string;
  read: Role[];
  count?: string;
}

const custom: Record<string, NavItem[]> = {
  Overview: [
    { label: "My workspace", href: "/dashboard/me", icon: "UserRound", read: ["editor", "operations", "academy", "hr", "viewer", "staff"] },
    { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard", read: ["editor", "operations", "academy", "hr", "viewer"] },
    { label: "Calendar", href: "/dashboard/calendar", icon: "CalendarDays", read: ["editor", "operations", "academy", "hr", "viewer"] },
  ],
  People: [
    { label: "Performance overview", href: "/dashboard/performance", icon: "Gauge", read: ["hr", "operations"] },
  ],
  Academy: [
    { label: "Academy report", href: "/dashboard/academy-report", icon: "ChartColumn", read: ["academy", "editor", "viewer"] },
  ],
  Operations: [
    { label: "Staffing board", href: "/dashboard/staffing", icon: "ChartGantt", read: ["operations", "viewer", "editor", "academy", "hr"] },
    { label: "Task board", href: "/dashboard/tasks", icon: "SquareKanban", read: ["operations", "viewer", "editor", "academy", "hr"] },
  ],
  Settings: [
    { label: "Site settings", href: "/dashboard/settings", icon: "Settings", read: ["editor"] },
    { label: "Users & roles", href: "/dashboard/users", icon: "UserCog", read: [] },
  ],
};

const order = ["Overview", "Inbox", "Operations", "People", "Website", "Academy", "Digitals", "Settings"] as const;

function useNav(role: Role | undefined) {
  return useMemo(
    () =>
      order
        .map((section) => {
          const fromRegistry: NavItem[] = registry
            .filter((d) => d.section === section && d.id !== "tasks")
            .map((d) => ({ label: d.title, href: `/dashboard/${d.id}`, icon: d.icon, read: d.read, count: d.section === "Inbox" ? d.collection : undefined }));
          const items =
            section === "Operations"
              ? [fromRegistry[0], ...custom.Operations, ...fromRegistry.slice(1)]
              : section === "Academy"
                ? [...fromRegistry, ...custom.Academy]
                : [...(custom[section] ?? []), ...fromRegistry];
          return { section, items: items.filter((i) => i && can(role, i.read)) };
        })
        .filter((g) => g.items.length),
    [role],
  );
}

function NewCount({ collection }: { collection: string }) {
  const { rows } = useCollection(collection);
  const n = rows.filter((r) => r.status === "New").length;
  if (!n) return null;
  return <span className="ml-auto rounded-full bg-brass px-1.5 py-0.5 text-[10.5px] font-[700] leading-none text-white tabular-nums">{n}</span>;
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();
  const nav = useNav(profile?.role);
  const [mobile, setMobile] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  useEffect(() => setMobile(false), [pathname]);

  const isActive = (href: string) => (href === "/dashboard" ? pathname === "/dashboard" : pathname === href || pathname.startsWith(`${href}/`) || (href === "/dashboard/engagements" && pathname.startsWith("/dashboard/engagement")));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Link href="/dashboard" className="flex items-center gap-3">
          <Image src="/brand/samprec-logo-light.png" alt="Samprec" width={238} height={102} className="h-8 w-auto" />
        </Link>
        <button type="button" className="text-white/60 lg:hidden" onClick={() => setMobile(false)} aria-label="Close menu">
          <X className="size-5" />
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-6" aria-label="Dashboard">
        {nav.map((g) => (
          <div key={g.section} className="mt-4 first:mt-1">
            <button
              type="button"
              onClick={() => setCollapsed((c) => ({ ...c, [g.section]: !c[g.section] }))}
              className="flex w-full items-center justify-between px-2 pb-1.5 text-[10.5px] font-[700] uppercase tracking-[0.14em] text-white/35 hover:text-white/60"
            >
              {g.section}
              <ChevronDown className={cn("size-3 transition", collapsed[g.section] && "-rotate-90")} />
            </button>
            {!collapsed[g.section] && (
              <ul className="space-y-0.5">
                {g.items.map((i) => {
                  const on = isActive(i.href);
                  return (
                    <li key={i.href}>
                      <Link
                        href={i.href}
                        className={cn(
                          "flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13.5px] transition",
                          on ? "bg-white/10 font-[600] text-white" : "text-white/60 hover:bg-white/5 hover:text-white",
                        )}
                      >
                        <Icon name={i.icon} className={cn("size-4 shrink-0", on ? "text-brass-bright" : "")} />
                        <span className="truncate">{i.label}</span>
                        {i.count && <NewCount collection={i.count} />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-lg p-2">
          <Avatar name={profile?.name} src={profile?.photo} size={34} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-[600] text-white">{profile?.name}</p>
            <p className="truncate text-[11.5px] text-white/45">{profile ? roleLabels[profile.role] : ""}</p>
          </div>
          <button type="button" onClick={() => signOut()} aria-label="Sign out" title="Sign out" className="rounded-md p-1.5 text-white/50 hover:bg-white/10 hover:text-white">
            <LogOut className="size-4" />
          </button>
        </div>
        <Link href="/" target="_blank" className="mt-1 flex items-center gap-2 px-2 py-1.5 text-[12.5px] text-white/45 hover:text-white">
          <ExternalLink className="size-3.5" /> View website
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-limestone">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] bg-ink lg:block print:!hidden">{sidebar}</aside>
      {mobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setMobile(false)} />
          <aside className="absolute inset-y-0 left-0 w-[272px] bg-ink">{sidebar}</aside>
        </div>
      )}
      <div className="lg:pl-[248px] print:!pl-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-rule bg-white/90 px-4 backdrop-blur lg:hidden print:hidden">
          <button type="button" onClick={() => setMobile(true)} aria-label="Open menu" className="rounded-lg p-2 hover:bg-limestone">
            <Menu className="size-5" />
          </button>
          <Image src="/brand/samprec-logo.png" alt="Samprec" width={238} height={102} className="h-7 w-auto" />
        </header>
        <main className="mx-auto max-w-[1400px] px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
