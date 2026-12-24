import "server-only";
import { cache } from "react";
import { COL } from "./firebase/config";
import { getDocument, queryPublished } from "./firebase/rest";
import * as seed from "./cms/seed";
import { offices as baseOffices, type Office } from "@/data/samprecData";
import type {
  Article,
  ArticleComment,
  Client,
  CmsCohort,
  CmsCourse,
  CmsSolution,
  Job,
  Project,
  SiteSettings,
  Slide,
  TeamMember,
  Testimonial,
} from "./cms/types";

/* ============================================================================
 * The website's content API.
 * ----------------------------------------------------------------------------
 * Reads published records from Firestore. Until the dashboard has published
 * anything (settings/site.cmsLive is false and a collection is empty), the
 * starter content in lib/cms/seed.ts is shown so the site is never blank.
 * ========================================================================== */

const byOrder = <T extends { order?: number }>(a: T, b: T) => (a.order ?? 999) - (b.order ?? 999);

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const live = await getDocument<SiteSettings>(`${COL.settings}/site`);
  return { ...seed.settings, ...(live ?? {}), stats: live?.stats?.length ? live.stats : seed.settings.stats };
});

/** The three offices, with contact people and phone numbers set in Site settings. */
export const getOffices = cache(async (): Promise<Office[]> => {
  const s = await getSettings();
  return baseOffices.map((o) => {
    const c = s.offices?.find((x) => x.id === o.id);
    if (!c) return o;
    return {
      ...o,
      contactName: c.contactName || undefined,
      contactTitle: c.contactTitle || undefined,
      contactPhoto: c.contactPhoto || undefined,
      phones: c.phones?.filter(Boolean).length ? c.phones.filter(Boolean) : o.phones,
      email: c.email || o.email,
    };
  });
});

async function collection<T extends { order?: number }>(name: string, fallback: T[], sort = byOrder<T>): Promise<T[]> {
  const [rows, settings] = await Promise.all([queryPublished<T>(name), getSettings()]);
  if (rows && (rows.length > 0 || settings.cmsLive)) return [...rows].sort(sort);
  return [...fallback].sort(sort);
}

const byDateDesc = (a: { date?: string }, b: { date?: string }) => (b.date ?? "").localeCompare(a.date ?? "");

export const getSlides = cache(() => collection<Slide>(COL.slides, seed.slides));
export const getProjects = cache(() => collection<Project>(COL.projects, seed.projects));
export const getTestimonials = cache(() => collection<Testimonial>(COL.testimonials, seed.testimonials));
export const getClients = cache(() => collection<Client>(COL.clients, seed.clients));
export const getInsights = cache(() => collection<Article>(COL.insights, seed.insights, byDateDesc));
export const getAllComments = cache(() => collection<ArticleComment>(COL.comments, seed.comments, (a, b) => a.date.localeCompare(b.date)));
export const getComments = async (slug: string) => (await getAllComments()).filter((c) => c.articleSlug === slug);
export const getTeam = cache(() => collection<TeamMember>(COL.team, seed.team));
export const getJobs = cache(() => collection<Job>(COL.jobs, seed.jobs));
export const getCourses = cache(() => collection<CmsCourse>(COL.courses, seed.courses));
export const getCohorts = cache(async () =>
  (await collection<CmsCohort>(COL.cohorts, seed.cohorts)).sort((a, b) => a.startDate.localeCompare(b.startDate)),
);
export const getSolutions = cache(() =>
  collection<CmsSolution>(COL.solutions, seed.solutions, (a, b) => (a.order ?? Number(a.index)) - (b.order ?? Number(b.index))),
);

export const getProject = async (slug: string) => (await getProjects()).find((p) => p.slug === slug);
export const getInsight = async (slug: string) => (await getInsights()).find((a) => a.slug === slug);
export const getCourseBySlug = async (slug: string) => (await getCourses()).find((c) => c.slug === slug);
export const getSolutionBySlug = async (slug: string) => (await getSolutions()).find((s) => s.slug === slug);
export const getJob = async (slug: string) => (await getJobs()).find((j) => j.slug === slug);

export const getLeadership = cache(async () => (await getTeam()).filter((m) => m.group === "Leadership"));
