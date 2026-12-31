"use client";
import { usePathname } from "next/navigation";
import { internalPath, PARTS, partOfHost, partOfPath, publicUrl, type Part } from "./domains";

/**
 * Which part this browser tab is on, from its host name (null on previews/localhost and on the server).
 * Read directly (not deferred) so hydration matches: on the server usePathname() already returns the
 * rewritten path (/academy/…), and on the client this mapping produces the same value.
 */
export function useHostPart(): Part | null {
  return typeof window === "undefined" ? null : partOfHost(window.location.host);
}

/**
 * The internal path of the current page (/academy/courses), even on
 * academy.samprecconsultants.com where the browser shows /courses.
 * Use instead of usePathname() for active-link checks.
 */
export function useSitePath(): string {
  const pathname = usePathname() ?? "/";
  return internalPath(pathname, useHostPart());
}

/**
 * Maps an internal path to what to navigate to from this tab: a clean path on
 * the same part (/courses on the Academy subdomain) or a full URL for another part.
 */
export function useLinkFor(): (path: string) => string {
  const part = useHostPart();
  return (path: string) => {
    if (!part) return path;
    const target = partOfPath(path);
    if (target !== part) return publicUrl(path);
    if (part === "advisory") return path;
    const rest = path.slice(PARTS[part].prefix.length);
    return rest === "" ? "/" : rest.startsWith("/") ? rest : `/${rest}`;
  };
}
