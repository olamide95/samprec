import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Markdown } from "@/components/ui/Markdown";
import { ApplicationForm } from "@/components/careers/ApplicationForm";
import { company, formatDate } from "@/data/samprecData";
import { pageMetadata } from "@/lib/seo";
import { getJob, getJobs } from "@/lib/content";

type Params = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getJobs()).map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const j = await getJob(slug);
  if (!j) return { title: "Role not found" };
  return pageMetadata({ title: `${j.title} — Careers`, description: j.summary, path: `/careers/${j.slug}` });
}

export default async function JobPage({ params }: Params) {
  const { slug } = await params;
  const job = await getJob(slug);
  if (!job) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.createdAt ?? new Date().toISOString(),
    validThrough: job.closingDate,
    employmentType: { "Full-time": "FULL_TIME", Contract: "CONTRACTOR", "Project-based": "TEMPORARY", Internship: "INTERN", NYSC: "INTERN" }[job.type],
    hiringOrganization: { "@type": "Organization", name: company.name, sameAs: company.siteUrl },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.location, addressCountry: "NG" } },
  };

  return (
    <article className="bg-chalk">
      <header className="container-grid pb-10 pt-14 md:pt-20">
        <Link href="/careers" className="inline-flex items-center gap-2 text-[14px] text-graphite hover:text-ink">
          <ArrowLeft className="size-4" /> All roles
        </Link>
        <p className="t-label mt-12 text-brass">{job.department ?? "Careers"}</p>
        <h1 className="t-display mt-5 max-w-[18ch] text-[clamp(40px,5.6vw,80px)] text-ink">{job.title}</h1>
        <ul className="mt-8 flex flex-wrap gap-2">
          {[job.type, job.location, job.closingDate ? `Closes ${formatDate(job.closingDate)}` : "Open until filled"].map((x) => (
            <li key={x} className="rounded-full border border-rule px-4 py-2 text-[14px] text-ink">
              {x}
            </li>
          ))}
        </ul>
      </header>
      <div className="container-grid grid gap-14 pb-24 md:grid-cols-12">
        <Markdown source={job.description} className="prose-samprec md:col-span-7" />
        <aside id="apply" className="md:col-span-5">
          <div className="rounded-[2px] bg-limestone p-6 md:sticky md:top-36 md:p-8">
            <p className="t-title text-[26px] text-ink">Apply for this role</p>
            <div className="mt-6">
              <ApplicationForm role={job.title} jobSlug={job.slug} />
            </div>
          </div>
        </aside>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </article>
  );
}
