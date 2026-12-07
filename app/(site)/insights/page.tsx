import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { InsightsList } from "@/components/insights/InsightsList";
import { Newsletter } from "@/components/forms/Newsletter";
import { pageMetadata } from "@/lib/seo";
import { getInsights } from "@/lib/content";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "Insights & Publications",
  description: "Samprec perspectives on Nigerian construction economics, PPP success and failure factors, and regulatory approvals.",
  path: "/insights",
});

export default async function InsightsPage() {
  const articles = await getInsights();
  return (
    <>
      <PageHero
        image="boardroom"
        eyebrow="Insights"
        title="Notes from the cost desk."
        intro="Perspectives on construction economics, infrastructure finance and regulatory approvals in Nigeria."
        aside={
          <div className="rounded-[2px] border border-white/15 bg-white/5 p-6 backdrop-blur">
            <p className="t-label text-white/60">Get new insights by email</p>
            <div className="mt-4"><Newsletter dark /></div>
          </div>
        }
      />
      <section className="bg-limestone py-12 md:py-20">
        <div className="container-grid">
          <InsightsList articles={articles} />
        </div>
      </section>
    </>
  );
}
