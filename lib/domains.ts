// ============================================================================
// One deployment, three addresses:
//   samprecconsultants.com          → Advisory (everything else)
//   academy.samprecconsultants.com  → /academy/*
//   digital.samprecconsultants.com  → /digitals/*
// Turned on by NEXT_PUBLIC_ROOT_DOMAIN. Without it (localhost, *.vercel.app
// previews) the site keeps working on plain paths like /academy.
// Safe for middleware (edge), server and client.
// ============================================================================

export const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "").trim().toLowerCase();

const PROTO = process.env.NEXT_PUBLIC_SITE_PROTOCOL === "http" ? "http" : "https";

export type Part = "advisory" | "academy" | "digitals";

export const PARTS: Record<Exclude<Part, "advisory">, { host: string; prefix: string; routes: string[] }> = {
  academy: {
    host: (process.env.NEXT_PUBLIC_ACADEMY_HOST || `academy.${ROOT_DOMAIN}`).toLowerCase(),
    prefix: "/academy",
    routes: ["courses", "schedule", "corporate", "enrol"],
  },
  digitals: {
    host: (process.env.NEXT_PUBLIC_DIGITALS_HOST || `digital.${ROOT_DOMAIN}`).toLowerCase(),
    prefix: "/digitals",
    routes: ["solutions", "demos", "assessment", "start"],
  },
};

export const subdomainsOn = () => Boolean(ROOT_DOMAIN);

/** Which part of the site an internal path (/academy/courses) belongs to. */
export function partOfPath(path: string): Part {
  for (const k of ["academy", "digitals"] as const) {
    const p = PARTS[k].prefix;
    if (path === p || path.startsWith(`${p}/`) || path.startsWith(`${p}?`) || path.startsWith(`${p}#`)) return k;
  }
  return "advisory";
}

/** Which part a host name serves, or null if it isn't one of ours (previews, localhost). */
export function partOfHost(host: string): Part | null {
  if (!ROOT_DOMAIN) return null;
  const h = host.split(":")[0].toLowerCase();
  if (h === PARTS.academy.host) return "academy";
  if (h === PARTS.digitals.host) return "digitals";
  if (h === ROOT_DOMAIN || h === `www.${ROOT_DOMAIN}`) return "advisory";
  return null;
}

/** Internal path → the address people should see (absolute when subdomains are on). */
export function publicUrl(path: string): string {
  if (!ROOT_DOMAIN) return path;
  const part = partOfPath(path);
  if (part === "advisory") return `${PROTO}://${ROOT_DOMAIN}${path === "" ? "/" : path}`;
  const { host, prefix } = PARTS[part];
  const rest = path.slice(prefix.length);
  return `${PROTO}://${host}${rest.startsWith("/") ? rest : `/${rest}`}`;
}

/** Path the browser shows on a sub-site (/courses) → internal path (/academy/courses). */
export function internalPath(browserPath: string, hostPart: Part | null): string {
  if (!hostPart || hostPart === "advisory") return browserPath;
  const { prefix } = PARTS[hostPart];
  if (browserPath === prefix || browserPath.startsWith(`${prefix}/`)) return browserPath;
  return browserPath === "/" ? prefix : `${prefix}${browserPath}`;
}
