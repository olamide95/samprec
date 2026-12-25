import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { ServiceTabs } from "@/components/services/ServiceTabs";
import { clientTypes } from "@/data/samprecData";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Services — Quantity Surveying, Project Management, M&E & PPP",
  description:
    "Quantity surveying and cost management, project and programme management, M&E cost management, design management, infrastructure finance and PPP advisory, procurement and facility management.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHero
        image="servicesHero"
        index="02"
        eyebrow="Core consultancy"
        title="Comprehensive consultancy, discipline by discipline."
        intro="Samprec offers comprehensive consultancy services in traditional quantity surveying, project and programme management, architectural and civil/structural design management, M&E cost management, infrastructure and real estate finance, construction and procurement management, facility management and environmental management consultancy."
        aside={
          <div className="rounded-[3px] border border-rule bg-limestone p-6">
            <p className="t-label text-graphite-light">For</p>
            <p className="mt-3 text-sm leading-relaxed text-graphite">{clientTypes.join(" · ")}</p>
          </div>
        }
      />
      <section className="bg-limestone py-16 md:py-24">
        <div className="container-grid">
          <ServiceTabs />
        </div>
      </section>
    </>
  );
}
