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
  description: "Completed and ongoing Samprec engagements across healthcare, hospitality and public infrastructure in Nigeria.",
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
        intro="Hospitals, hotels and public infrastructure — delivered for private developers, donor agencies and government."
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
