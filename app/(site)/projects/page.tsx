import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { ProjectArchive } from "@/components/projects/ProjectArchive";
import { Testimonials } from "@/components/home/Testimonials";
import { EngageCta } from "@/components/home/EngageCta";
import { pageMetadata } from "@/lib/seo";
import { getProjects, getTestimonials } from "@/lib/content";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "Projects & Case Studies",
  description: "Completed and ongoing Samprec commissions across hospitality, oil & gas and commercial property — quantity surveying, cost and project management.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const [projects, testimonials] = await Promise.all([getProjects(), getTestimonials()]);
  return (
    <>
      <PageHero
        image="heroSecondary"
        eyebrow="Projects"
        title={<>Work that stands on <em>its own foundations.</em></>}
        intro="Hotels, oil & gas facilities and institutional buildings — cost, design and project management for private owners, energy companies and government."
      />
      <section className="bg-limestone py-16 md:py-24">
        <div className="container-grid">
          <ProjectArchive projects={projects} />
        </div>
      </section>
      <Testimonials items={testimonials} />
      <EngageCta />
    </>
  );
}
