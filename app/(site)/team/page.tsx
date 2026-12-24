import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { TeamSection } from "@/components/about/TeamSection";
import { pageMetadata } from "@/lib/seo";
import { getTeam } from "@/lib/content";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "Meet the Team",
  description: "The chartered quantity surveyors, project managers and specialists accountable for every Samprec engagement.",
  path: "/team",
});

export default async function TeamPage() {
  const team = await getTeam();
  return (
    <>
      <PageHero
        image="team"
        eyebrow="Meet the team"
        title={<>The people <em>behind the numbers.</em></>}
        intro="Chartered, certified and hands-on — the professionals accountable for your project from feasibility to handover."
      />
      <TeamSection team={team} />
      <section className="border-t border-rule bg-limestone py-16">
        <div className="container-grid flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <p className="t-title max-w-xl text-[28px] text-ink">Want to work with us? We hire for permanent roles and project teams.</p>
          <MagneticButton href="/careers">See careers</MagneticButton>
        </div>
      </section>
    </>
  );
}
