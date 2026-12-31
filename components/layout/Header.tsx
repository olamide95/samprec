"use client";

import Image from "next/image";
import Link from "next/link";
import { useSitePath } from "@/lib/useSitePath";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { navigation, pillarSections } from "@/data/samprecData";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Figure } from "@/components/ui/Figure";
import { Label } from "@/components/ui/kit";
import { UtilityBar } from "./UtilityBar";
import { CommandPalette, SearchButton } from "@/components/search/CommandPalette";
import type { ImageKey } from "@/data/imagery";
import { cn } from "@/lib/utils";

/** Each menu gets a photograph, so the navigation shows the work. */
const menuImage: Record<string, ImageKey> = {
  About: "team",
  Services: "measuring",
  Projects: "projectLimi",
  Digitals: "digitalsBim",
  Academy: "academyClassroom",
  Insights: "boardroom",
  Careers: "team",
};

export function Header() {
  const pathname = useSitePath();
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const activeGroup = navigation.find((g) => g.label === open && g.links.length > 0);

  // On the home page the header floats over the hero until the visitor scrolls.
  const overlay = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const clear = overlay && !scrolled && !open && !mobile;

  return (
    <>
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background] duration-500",
        // Over the hero the header keeps a dark wash, so the white menu stays readable even before the photo loads.
        clear && "bg-gradient-to-b from-ink/90 via-ink/60 to-ink/0",
      )}
      onMouseLeave={() => setOpen(null)}
    >
      <div className={cn("transition-[margin] duration-500", clear ? "" : "")}>
        <UtilityBar clear={clear} />
      </div>

      <div
        className={cn(
          "border-b transition-colors duration-500",
          clear ? "border-white/10 bg-transparent" : "border-white/10 bg-ink/95 backdrop-blur-xl",
        )}
      >
        <div className="container-grid flex h-[74px] items-center justify-between gap-6">
          <Link href="/" aria-label="Samprec Consultants — home" className="shrink-0">
            <Image
              src="/brand/samprec-logo-light.png"
              alt="Samprec Consultants Ltd"
              width={238}
              height={102}
              priority
              className="h-[42px] w-auto"
            />
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center">
              {navigation.map((g) => {
                const isActive = pathname === g.href || pathname.startsWith(`${g.href}/`);
                return (
                  <li key={g.label}>
                    <Link
                      href={g.href}
                      onMouseEnter={() => setOpen(g.links.length ? g.label : null)}
                      onFocus={() => setOpen(g.links.length ? g.label : null)}
                      aria-expanded={g.links.length ? open === g.label : undefined}
                      className={cn(
                        "relative flex items-center gap-1.5 whitespace-nowrap px-3 py-[27px] text-[14px] transition-colors xl:px-3.5",
                        isActive || open === g.label ? "text-white" : "text-white/60 hover:text-white",
                      )}
                      style={{ fontWeight: 540 }}
                    >
                      {g.label}
                      {g.links.length > 0 && (
                        <ChevronDown
                          className={cn(
                            "size-3 opacity-50 transition-transform duration-300",
                            open === g.label && "rotate-180 opacity-100",
                          )}
                          aria-hidden
                        />
                      )}
                      {isActive && (
                        <span aria-hidden className="absolute inset-x-3 bottom-0 h-[2px] bg-brass-bright xl:inset-x-3.5" />
                      )}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href="/contact"
                  onMouseEnter={() => setOpen(null)}
                  className="whitespace-nowrap px-3 py-[27px] text-[14px] text-white/60 transition-colors hover:text-white xl:px-3.5"
                  style={{ fontWeight: 540 }}
                >
                  Contact
                </Link>
              </li>
            </ul>
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <SearchButton />
            <MagneticButton href="/contact#proposal" size="sm" variant="brass" className="whitespace-nowrap">
              <span className="xl:hidden">Proposal</span>
              <span className="hidden xl:inline">Request a proposal</span>
            </MagneticButton>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <SearchButton />
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-[3px] border border-white/20 text-white"
              onClick={() => setMobile((v) => !v)}
              aria-label={mobile ? "Close menu" : "Open menu"}
              aria-expanded={mobile}
            >
              {mobile ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {activeGroup && (
            <motion.div
              key={activeGroup.label}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
              className="absolute inset-x-0 top-full hidden border-b border-white/10 bg-ink lg:block"
            >
              <div className="container-grid grid grid-cols-12 gap-10 py-10">
                <div className="col-span-3">
                  <Figure
                    slot={menuImage[activeGroup.label] ?? "office"}
                    ratio="aspect-[5/4]"
                    tone="spruce"
                    muted
                    className="rounded-[3px]"
                    sizes="320px"
                  />
                  <p className="t-sub mt-5 text-[17px] leading-snug text-white">
                    {activeGroup.intro}
                  </p>
                  <Link
                    href={activeGroup.href}
                    className="link-rule mt-4 inline-block text-[14px] text-brass-bright"
                  >
                    Go to {activeGroup.label}
                  </Link>
                </div>
                <ul className="col-span-9 grid grid-cols-2 gap-x-10 gap-y-0 self-start xl:grid-cols-3">
                  {activeGroup.links.map((l) => (
                    <li key={l.href + l.label} className="border-b border-white/[0.07]">
                      <Link href={l.href} className="group block py-4">
                        <span className="block text-[15px] text-white transition-colors group-hover:text-brass-bright"
                          style={{ fontWeight: 580 }}>
                          {l.label}
                        </span>
                        {l.description && (
                          <span className="mt-1 block text-[13px] leading-snug text-white/45">
                            {l.description}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {mobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-0 bottom-0 top-[114px] z-40 overflow-y-auto bg-ink lg:hidden"
          >
            <nav aria-label="Mobile" className="container-grid pb-16 pt-4">
              {(() => {
                const key = pathname.startsWith("/digitals") ? "digitals" : pathname.startsWith("/academy") ? "academy" : null;
                if (!key) return null;
                const p = pillarSections[key];
                return (
                  <div className="mb-4 rounded-[3px] border border-white/10 bg-white/[0.04] p-4">
                    <Label tone="light">{p.brand}</Label>
                    <ul className="mt-2 grid grid-cols-2 gap-x-4">
                      {p.links.map((l) => {
                        const on = l.href === p.links[0].href ? pathname === l.href : pathname.startsWith(l.href);
                        return (
                          <li key={l.href}>
                            <Link href={l.href} className={cn("block py-2.5 text-[15px]", on ? "text-brass-bright" : "text-white/80")}>{l.label}</Link>
                          </li>
                        );
                      })}
                    </ul>
                    <Link href={p.cta.href} className="mt-3 flex justify-center rounded-[3px] bg-brass px-4 py-2.5 text-[14px] text-white" style={{ fontWeight: 620 }}>{p.cta.label}</Link>
                  </div>
                );
              })()}
              {navigation.map((g) => g.links.length === 0 ? (
                <Link key={g.label} href={g.href} className="t-sub block border-b border-white/10 py-4 text-[22px] text-white">
                  {g.label}
                </Link>
              ) : (
                <details key={g.label} className="group border-b border-white/10">
                  <summary className="flex cursor-pointer list-none items-center justify-between py-4">
                    <span className="t-sub text-[22px] text-white">{g.label}</span>
                    <ChevronDown className="size-5 text-white/40 transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="pb-4">
                    <li>
                      <Link href={g.href} className="block py-2.5 text-[15px] text-brass-bright">
                        {g.label} overview
                      </Link>
                    </li>
                    {g.links.map((l) => (
                      <li key={l.href + l.label}>
                        <Link href={l.href} className="block py-2.5 text-[15px] text-white/65">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
              <Link href="/contact" className="t-sub block border-b border-white/10 py-4 text-[22px] text-white">
                Contact
              </Link>
              <div className="mt-8 flex flex-col gap-3">
                <MagneticButton href="/contact#proposal" variant="brass" className="w-full">
                  Request a proposal
                </MagneticButton>
                <MagneticButton href="/dashboard" variant="ghost-light" className="w-full">
                  Staff dashboard
                </MagneticButton>
              </div>
              <div className="mt-10">
                <Label tone="light">Abuja, Nigeria</Label>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
      <CommandPalette />
    </header>
    {!overlay && <div aria-hidden className="h-[114px]" />}
    </>
  );
}
