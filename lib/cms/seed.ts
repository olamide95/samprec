/* ============================================================================
 * Starter content — what the site shows before anything is published from the
 * dashboard, and what "Import starter content" copies into Firestore.
 * Built from the firm's own material in data/*.ts. Testimonials and job
 * openings start empty on purpose: they must come from real people and real
 * vacancies, entered in the dashboard.
 * ========================================================================== */

import {
  articles as seedArticles,
  cohorts as seedCohorts,
  courses as seedCourses,
  digitalSolutions,
  leader,
  projects as seedProjects,
} from "@/data/samprecData";
import { articleImage, projectImage } from "@/data/imagery";
import type {
  Article,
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
} from "./types";

export const settings: SiteSettings = {
  cmsLive: false,
  stats: [
    { value: "6", label: "Lifecycle stages covered, feasibility to handover" },
    { value: "5", label: "Digital solutions in production" },
    { value: "9", label: "Academy programmes" },
    { value: "2", label: "Offices in Abuja — Utako and Jabi" },
  ],
};

export const slides: Slide[] = [
  {
    id: "consultancy",
    kicker: "Cost & project consultancy",
    title: "Every naira measured. *Every stage delivered.*",
    text: "Quantity surveying, project management and PPP advisory for capital projects across Nigeria.",
    imageKey: "heroTower",
    ctaLabel: "See our work",
    ctaHref: "/projects",
    order: 1,
    published: true,
  },
  {
    id: "limi",
    kicker: "Project · Central Business District, Abuja",
    title: "Twelve floors of hospital, *overseen end to end.*",
    text: "Development oversight for Limi Hospital — one of Abuja's foremost hospitals since 1982.",
    imageKey: "projectLimi",
    ctaLabel: "Read the project",
    ctaHref: "/projects/limi-hospital-cbd-abuja",
    order: 2,
    published: true,
  },
  {
    id: "digitals",
    kicker: "Samprec Digitals",
    title: "Software for the way *construction actually runs.*",
    text: "ERP, e-procurement, BIM and point-cloud tools for contractors, consultants and government.",
    imageKey: "digitalsHero",
    ctaLabel: "Try the live demos",
    ctaHref: "/digitals/demos",
    order: 3,
    published: true,
  },
  {
    id: "academy",
    kicker: "Samprec Academy",
    title: "Learn from the people *who do the work.*",
    text: "PMP, RICS APC, Primavera P6 and BIM programmes at our Jabi training centre and online.",
    imageKey: "academyHero",
    ctaLabel: "Browse courses",
    ctaHref: "/academy/courses",
    order: 4,
    published: true,
  },
];

export const projects: Project[] = seedProjects.map((p, i) => ({
  ...p,
  id: p.slug,
  status: "Completed" as const,
  order: i + 1,
  published: true,
}));

/** Structured seed articles → markdown, the format the dashboard edits. */
export const insights: Article[] = seedArticles.map((a, i) => ({
  slug: a.slug,
  id: a.slug,
  title: a.title,
  category: a.category,
  excerpt: a.excerpt,
  author: a.author,
  date: a.date,
  readMinutes: a.readMinutes,
  imageKey: articleImage[a.slug],
  body: a.body.map((b) => [b.heading ? `## ${b.heading}` : "", ...b.paragraphs].filter(Boolean).join("\n\n")).join("\n\n"),
  order: i + 1,
  published: true,
}));

export const testimonials: Testimonial[] = [];

export const clients: Client[] = [
  { id: "limi-hospital", name: "Limi Hospital", sector: "Healthcare", order: 1, published: true },
  { id: "icrc", name: "International Committee of the Red Cross", sector: "Donor agency", order: 2, published: true },
  { id: "grandeur-projects", name: "Grandeur Projects Ltd", sector: "Architecture", order: 3, published: true },
];

export const team: TeamMember[] = [
  {
    id: "ayodele-faleye",
    name: leader.name,
    title: leader.title,
    group: "Leadership",
    credentials: leader.credentials.map((c) => c.code),
    bio: leader.bio.join("\n\n"),
    photo: "/team/ayodele-faleye.jpg",
    order: 1,
    published: true,
  },
];

export const jobs: Job[] = [];

export const courses: CmsCourse[] = seedCourses.map((c, i) => ({ ...c, id: c.slug, order: i + 1, published: true }));
export const cohorts: CmsCohort[] = seedCohorts.map((c) => ({ ...c, published: true }));
export const solutions: CmsSolution[] = digitalSolutions.map((s, i) => ({ ...s, id: s.slug, order: i + 1, published: true }));

export { projectImage };
