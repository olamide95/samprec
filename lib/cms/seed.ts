/* ============================================================================
 * Starter content — what the site shows before anything is published from the
 * dashboard, and what "Import starter content" copies into Firestore.
 * Built from the firm's own material in data/*.ts. Testimonials and job
 * openings start empty on purpose: they must come from real people and real
 * vacancies, entered in the dashboard.
 * ========================================================================== */

import {
  cohorts as seedCohorts,
  courses as seedCourses,
  digitalSolutions,
  leader,
  projects as seedProjects,
} from "@/data/samprecData";
import { projectImage } from "@/data/imagery";
import { importedComments, importedInsights } from "@/data/insightsImport";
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

/** The firm's published articles, imported from the old WordPress site. */
export const insights: Article[] = importedInsights.map((a, i) => ({ ...a, order: i + 1 }));

/** Approved reader comments from the old site. */
export const comments = importedComments;

export const testimonials: Testimonial[] = [
  { id: "academy-1", name: "QS M. Abba Tor", role: "Past President", organisation: "Nigerian Institute of Quantity Surveyors", quote: "Beginning from conceptualisation and initiation up to closure requires sound knowledge of project management. I can testify that Samprec Academy, the training arm of Samprec Consultants Ltd, is committed to training people who carry out project management functions, duties and activities in both the public and private sectors of the economy.", context: "academy", order: 1, published: true },
  { id: "academy-2", name: "QS Kawu B. A.", role: "Senior Quantity Surveyor", organisation: "Newpro Quants Consultants", quote: "As a chartered quantity surveyor with almost 20 years of practice, I thought project management was more or less a clever application of my site management experience. I am glad I took a PM training programme before the certification exam, because Samprec Academy changed my perspective completely \u2014 modern project management is far broader than I thought. The programme was affordable and the explanations were in depth. I am now better equipped to pass the PMP examination. Five stars to Samprec Academy.", context: "academy", order: 2, published: true },
  { id: "academy-3", name: "QS Abubakar Wakili", role: "Senior Consultant", organisation: "Newpro Quants Consultants, Abuja", quote: "Having read a Master of Technology in Quantity Surveying, I found it was not enough for the challenges of a dynamic construction world. I enrolled for PMP training at Samprec Academy. The training was intensive and fit for purpose, exposed me to knowledge far beyond site activities, and broadened my horizon in my present role. I recommend Samprec Academy to anyone interested in PMP training.", context: "academy", order: 3, published: true },
  { id: "academy-4", name: "Arc. Gbenga Adebiyi", role: "Real Estate Professional", organisation: "Abuja", quote: "Being a participant in the Samprec project management class was rewarding \u2014 a milestone that laid a solid foundation and still guides my practice today. Thanks to the depth of the sessions, my role in the built environment has evolved tremendously. Any forward-thinking professional in the built environment should take a project management session at Samprec Academy.", context: "academy", order: 4, published: true },
];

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
