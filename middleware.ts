import { NextResponse, type NextRequest } from "next/server";
import { PARTS, partOfHost, partOfPath, publicUrl } from "@/lib/domains";

/**
 * Sends each part of the site to its own address:
 *  - samprecconsultants.com/academy/courses → academy.samprecconsultants.com/courses (redirect)
 *  - academy.samprecconsultants.com/courses → serves /academy/courses (rewrite, URL stays clean)
 *  - academy.samprecconsultants.com/about   → samprecconsultants.com/about (redirect)
 * Files, /_next and /api are shared and pass straight through.
 */
export function middleware(req: NextRequest) {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
  const part = partOfHost(host);
  if (!part) return NextResponse.next();

  const { pathname, search } = req.nextUrl;
  const go = (url: string) => NextResponse.redirect(new URL(url + search), 308);

  if (part === "advisory") {
    return partOfPath(pathname) === "advisory" ? NextResponse.next() : go(publicUrl(pathname));
  }

  const { prefix, routes } = PARTS[part];
  // Old-style link on the sub-site (/academy/courses) → clean URL (/courses).
  if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
    return go(publicUrl(pathname));
  }
  const first = pathname.split("/")[1] ?? "";
  if (first === "" || routes.includes(first)) {
    const url = req.nextUrl.clone();
    url.pathname = `${prefix}${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(url);
  }
  // Anything else belongs to another part of the site.
  return go(publicUrl(pathname));
}

export const config = {
  // Skip Next internals, API routes and files with an extension (images, robots.txt, sitemap.xml…).
  matcher: ["/((?!_next/|api/|.*\\.[a-zA-Z0-9]+$).*)"],
};
