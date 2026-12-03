import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Positioning } from "@/components/home/Positioning";
import { EcosystemShowcase } from "@/components/home/EcosystemShowcase";
import { LifecycleRail } from "@/components/home/LifecycleRail";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { CredentialsBar } from "@/components/home/CredentialsBar";
import { InsightsPreview } from "@/components/home/InsightsPreview";
import { EngageCta } from "@/components/home/EngageCta";
import { company } from "@/data/samprecData";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Quantity Surveying, Project Management & PPP Advisory in Abuja",
    description: `${company.intro} Consultancy, Samprec Digitals and Samprec Academy.`,
    path: "/",
  }),
  title: { absolute: `${company.name} — Quantity Surveying, Project Management & PPP Advisory` },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <Positioning />
      <EcosystemShowcase />
      <LifecycleRail />
      <ServicesGrid />
      <FeaturedProjects />
      <CredentialsBar />
      <InsightsPreview />
      <EngageCta />
    </>
  );
}
