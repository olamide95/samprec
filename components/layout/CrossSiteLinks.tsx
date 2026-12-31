"use client";
import { useEffect } from "react";
import { partOfHost, partOfPath, publicUrl, subdomainsOn } from "@/lib/domains";

/**
 * Links are written as internal paths (/academy/courses, /about). On the live
 * domains, a click on a link that belongs to another part of the site goes
 * straight to that address (academy.…/courses, samprecconsultants.com/about).
 * Ctrl/⌘-click,
 * new tabs and downloads are left to the browser; middleware handles those.
 */
export function CrossSiteLinks() {
  useEffect(() => {
    if (!subdomainsOn()) return;
    const here = partOfHost(window.location.host);
    if (!here) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const raw = a.getAttribute("href") ?? "";
      if (!raw.startsWith("/") || raw.startsWith("//")) return;
      const target = partOfPath(raw);
      // Same part: Next navigates normally (the server tidies /academy/… to /… on the sub-site).
      if (target === here) return;
      e.preventDefault(); e.stopPropagation();
      window.location.assign(publicUrl(raw));
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
