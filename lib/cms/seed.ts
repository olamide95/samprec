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
    { value: "3", label: "Offices — Abuja, Indianapolis and Maputo" },
  ],
};

export const slides: Slide[] = [
  {
    id: "consultancy",
    kicker: "Quantity surveying & project advisory",
    title: "Every naira measured. *Every stage delivered.*",
    text: "Quantity surveying, project management and PPP advisory for capital projects across Nigeria.",
    imageKey: "heroTower",
    ctaLabel: "See our work",
    ctaHref: "/projects",
    order: 1,
    published: true,
  },
  {
    id: "harvard-continental",
    kicker: "Project · Ile-Ife, Osun State",
    title: "A hotel expansion, *delivered in one year.*",
    text: "Design, cost and project management for Harvard Continental Hotel — a 1,200-seat auditorium and 31.8% more rooms.",
    image: "/projects/harvard-continental-1.jpg",
    ctaLabel: "Read the project",
    ctaHref: "/projects/harvard-continental-hotel-ile-ife",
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
  status: p.status ?? ("Completed" as const),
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

const clientList: [string, string, string][] = [
  ["sahara-group", "Sahara Group", "Energy"],
  ["hilton", "Hilton Hotels & Resorts", "Hospitality"],
  ["niger-state-ministry-of-investment", "Niger State Ministry of Investment, Commerce and Industry", "Government"],
  ["harvard-continental", "Harvard Continental Hotel", "Hospitality"],
  ["limi-hospital", "The Limi Hospital", "Healthcare"],
  ["icrc", "International Committee of the Red Cross", "Humanitarian"],
  ["bayelsa-state-government", "Bayelsa State Government", "Government"],
  ["national-judicial-council", "National Judicial Council", "Government"],
  ["national-judicial-institute", "National Judicial Institute", "Government"],
  ["niprd", "National Institute for Pharmaceutical Research and Development", "Government"],
  ["nscdc", "Nigeria Security and Civil Defence Corps", "Government"],
  ["family-homes-funds", "Family Homes Funds Limited", "Housing finance"],
  ["double-j-properties", "Double J Properties Ltd", "Real estate"],
];

export const clients: Client[] = clientList.map(([id, name, sector], i) => ({
  id,
  name,
  sector,
  logo: `/clients/${id}.png`,
  order: i + 1,
  published: true,
}));

/** Projects shown before the 2026 portfolio; hidden when the new portfolio is loaded. */
export const retiredProjectIds = ["limi-hospital-cbd-abuja", "the-address-hotel-maitama", "biogas-ikoyi-correctional-facility"];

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
