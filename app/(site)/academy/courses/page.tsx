import type { Metadata } from "next";
import { Suspense } from "react";
import { CourseCatalog } from "@/components/academy/CourseCatalog";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Course Catalogue — Samprec Academy",
  description: `Search Samprec Academy programmes in certification, project controls, digital construction and workplace skills.`,
  path: "/academy/courses",
});

export default function CoursesPage() {
  return (
    <>
      <section className="border-b border-rule bg-chalk">
        <div className="container-grid py-14 md:py-20">
          <p className="t-label text-brass">Academy · Catalogue</p>
          <h1 className="t-display mt-5 text-[clamp(40px,5.6vw,80px)]">Course <em>catalogue</em></h1>
          <p className="mt-4 max-w-2xl text-lg text-graphite">Filter by track and level, or search for a skill, software or certification.</p>
        </div>
      </section>
      <section className="bg-limestone py-12 md:py-16">
        <div className="container-grid">
          <Suspense fallback={<p className="text-graphite-light">Loading catalogue…</p>}>
            <CourseCatalog />
          </Suspense>
        </div>
      </section>
    </>
  );
}
