import type { MetadataRoute } from "next";
import { publicUrl } from "@/lib/domains";
import { getCourses, getInsights, getJobs, getProjects, getSolutions } from "@/lib/content";

export const revalidate = 3600;

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://samprecconsultants.com";
/** Each page at its live address (sub-sites on their own subdomains). */
const abs = (p: string) => { const u = publicUrl(p); return u.startsWith("http") ? u : `${site}${p}`; };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, courses, solutions, insights, jobs] = await Promise.all([getProjects(), getCourses(), getSolutions(), getInsights(), getJobs()]);
  const pages = [
    "", "/about", "/services", "/projects", "/insights", "/contact", "/careers", "/team",
    "/digitals", "/digitals/solutions", "/digitals/demos", "/digitals/assessment", "/digitals/start",
    "/academy", "/academy/courses", "/academy/schedule", "/academy/corporate", "/academy/enrol",
  ].map((p) => ({ url: abs(p), changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.8 }));
  const detail = (path: string) => ({ url: abs(path), changeFrequency: "yearly" as const, priority: 0.6 });
  return [
    ...pages,
    ...projects.map((p) => detail(`/projects/${p.slug}`)),
    ...courses.map((c) => ({ ...detail(`/academy/courses/${c.slug}`), priority: 0.7 })),
    ...solutions.map((d) => ({ ...detail(`/digitals/solutions/${d.slug}`), priority: 0.7 })),
    ...insights.map((a) => ({ ...detail(`/insights/${a.slug}`), lastModified: a.date })),
    ...jobs.map((j) => ({ ...detail(`/careers/${j.slug}`), changeFrequency: "weekly" as const })),
  ];
}
