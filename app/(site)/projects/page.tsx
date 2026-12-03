import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { ProjectArchive } from "@/components/projects/ProjectArchive";
import { projects } from "@/data/samprecData";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Projects & Case Studies",
  description: `Selected Samprec engagements: ${projects.map((p) => p.title).join(", ")}.`,
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        image="heroSecondary"
        index="03"
        eyebrow="Portfolio"
        title="Work that stands on its own foundations."
        intro="From a 12-floor hospital in Abuja's Central Business District to a biogas system for the ICRC in Lagos — selected engagements across healthcare, hospitality and public infrastructure."
      />
      <section className="bg-limestone py-16 md:py-24">
        <div className="container-grid">
          <ProjectArchive />
        </div>
      </section>
    </>
  );
}
