/* ============================================================================
 * Content records as stored in Firestore and rendered by the website.
 * Every publishable record carries `published` and `order`.
 * ========================================================================== */

import type { Course, Cohort, DigitalSolution, Project as SeedProject } from "@/data/samprecData";

export interface Publishable {
  id?: string;
  published?: boolean;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Slide extends Publishable {
  kicker: string;
  title: string;
  text: string;
  image?: string;
  /** Uploaded video file; plays silently behind the slide instead of the photograph. */
  video?: string;
  /** Registry key from data/imagery.ts, used when no uploaded image. */
  imageKey?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface Project extends Omit<SeedProject, "sector" | "city">, Publishable {
  sector: string;
  city: string;
  status?: "Completed" | "Ongoing";
  year?: string;
  gallery?: string[];
  /** Uploaded video or YouTube / Vimeo link, shown on the project page. */
  video?: string;
}

export interface Article extends Publishable {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  author: string;
  date: string;
  readMinutes: number;
  /** Markdown. */
  body: string;
  cover?: string;
  imageKey?: string;
}

export interface ArticleComment extends Publishable {
  articleSlug: string;
  name: string;
  email?: string;
  body: string;
  /** YYYY-MM-DD */
  date: string;
  status?: "New" | "Approved" | "Rejected";
}

export interface Testimonial extends Publishable {
  /** Written quote; may be blank when the testimonial is a video. */
  quote: string;
  /** Uploaded video or YouTube / Vimeo link. */
  video?: string;
  name: string;
  role?: string;
  organisation?: string;
  photo?: string;
  projectSlug?: string;
  /** "academy" shows it on the Academy pages as well. */
  context?: "firm" | "academy";
}

export interface Client extends Publishable {
  name: string;
  logo?: string;
  sector?: string;
  url?: string;
}

export interface TeamMember extends Publishable {
  name: string;
  title: string;
  group: "Leadership" | "Team" | "Associates";
  credentials?: string[];
  bio?: string;
  photo?: string;
  linkedin?: string;
}

export interface Job extends Publishable {
  slug: string;
  title: string;
  type: "Full-time" | "Contract" | "Project-based" | "Internship" | "NYSC";
  location: string;
  department?: string;
  summary: string;
  /** Markdown. */
  description: string;
  closingDate?: string;
}

export interface Stat {
  value: string;
  label: string;
}

/** Contact person and phone overrides for an office, edited in Site settings. */
export interface OfficeContact {
  id: string;
  contactName?: string;
  contactTitle?: string;
  contactPhoto?: string;
  phones?: string[];
  email?: string;
}

export interface SiteSettings {
  cmsLive?: boolean;
  offices?: OfficeContact[];
  stats: Stat[];
  announcement?: string;
  announcementHref?: string;
  primaryPhone?: string;
  primaryEmail?: string;
  whatsapp?: string;
  linkedin?: string;
  instagram?: string;
  x?: string;
  facebook?: string;
  academyLinkedin?: string;
  academyInstagram?: string;
  academyFacebook?: string;
  academyX?: string;
  academyThreads?: string;
}

export type CmsCourse = Course & Publishable;
export type CmsCohort = Cohort & Publishable;
export type CmsSolution = DigitalSolution & Publishable;
