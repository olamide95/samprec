import type { Metadata } from "next";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { StatsIntro } from "@/components/home/StatsIntro";
import { TrustStrip } from "@/components/home/TrustStrip";
import { ServicesShowcase } from "@/components/home/ServicesShowcase";
import { ProjectsCarousel } from "@/components/home/ProjectsCarousel";
import { Practices } from "@/components/home/Practices";
import { Testimonials } from "@/components/home/Testimonials";
import { LeaderSpotlight } from "@/components/home/LeaderSpotlight";
import { InsightsPreview } from "@/components/home/InsightsPreview";
import { EngageCta } from "@/components/home/EngageCta";
import { company } from "@/data/samprecData";
import { pageMetadata } from "@/lib/seo";
import { getClients, getCourses, getInsights, getLeadership, getProjects, getSettings, getSlides, getTestimonials } from "@/lib/content";

export const revalidate = 60;

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Quantity Surveying, Project Management & PPP Advisory in Abuja",
    description: `${company.intro} Consultancy, Samprec Digitals and Samprec Academy.`,
    path: "/",
  }),
  title: { absolute: `${company.name} — Quantity Surveying, Project Management & PPP Advisory` },
};

export default async function HomePage() {
  const [slides, settings, clients, projects, testimonials, leaders, insights, courses] = await Promise.all([
    getSlides(),
    getSettings(),
    getClients(),
    getProjects(),
    getTestimonials(),
    getLeadership(),
    getInsights(),
    getCourses(),
  ]);

  // The Academy figure always matches the number of courses actually listed on the Academy pages.
  const stats = settings.stats.map((s) => (/academy programme/i.test(s.label) ? { ...s, value: String(courses.length) } : s));

  return (
    <>
      <HeroCarousel slides={slides} />
      <StatsIntro stats={stats} />
      <TrustStrip clients={clients} />
      <ServicesShowcase />
      <ProjectsCarousel projects={projects} />
      <Practices />
      <Testimonials items={testimonials} />
      <LeaderSpotlight leader={leaders[0]} />
      <InsightsPreview articles={insights} />
      <EngageCta />
    </>
  );
}
