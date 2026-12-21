import type { Metadata } from "next";
import { CareersPortal } from "@/components/careers/CareersPortal";
import { PageHero } from "@/components/ui/PageHero";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Careers profile",
    description: "Create your Samprec careers profile, keep your CV and cover letter on file, and track every application.",
    path: "/careers/portal",
  }),
  robots: { index: false },
};

export default function CareersPortalPage() {
  return (
    <>
      <PageHero
        image="team"
        eyebrow="Careers profile"
        title={<>Apply once. <em>Follow every step.</em></>}
        intro="Keep your CV and cover letter on file, apply for roles in one click, and see where each application stands — we email you whenever it moves."
      />
      <section className="bg-chalk py-20 md:py-24">
        <div className="container-grid max-w-[1040px]">
          <CareersPortal />
        </div>
      </section>
    </>
  );
}
