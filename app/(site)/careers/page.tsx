import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { ApplicationForm } from "@/components/careers/ApplicationForm";
import { formatDate } from "@/data/samprecData";
import { pageMetadata } from "@/lib/seo";
import { getJobs } from "@/lib/content";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "Careers",
  description: "Join Samprec Consultants — quantity surveyors, project managers, engineers and site professionals, permanent or project-based.",
  path: "/careers",
});

export default async function CareersPage() {
  const jobs = await getJobs();
  return (
    <>
      <PageHero
        image="team"
        eyebrow="Careers"
        title={<>Do the work <em>you put your name to.</em></>}
        intro="We hire chartered and aspiring professionals for permanent roles, and build project teams with specialists engaged for the life of a job."
      />

      <section className="bg-chalk py-20 md:py-28">
        <div className="container-grid">
          <div className="flex items-end justify-between gap-6 border-b border-ink pb-5">
            <h2 className="t-title text-[clamp(28px,3vw,42px)] text-ink">Open roles</h2>
            <span className="text-[14px] text-graphite">{jobs.length} {jobs.length === 1 ? "opening" : "openings"}</span>
          </div>
          {jobs.length === 0 ? (
            <p className="max-w-[60ch] py-12 text-[17px] leading-relaxed text-graphite">
              There are no advertised openings right now. We still want to hear from good people — send a general
              application below and we will keep you in mind for permanent roles and project teams.
            </p>
          ) : (
            <ul>
              {jobs.map((j, i) => (
                <Reveal key={j.slug} delay={i * 0.04}>
                  <li className="border-b border-rule">
                    <Link href={`/careers/${j.slug}`} className="group grid gap-3 py-8 md:grid-cols-12 md:items-center">
                      <div className="md:col-span-6">
                        <p className="t-title text-[26px] text-ink transition-colors group-hover:text-brass">{j.title}</p>
                        <p className="mt-2 text-[15px] text-graphite">{j.summary}</p>
                      </div>
                      <p className="text-[14px] text-graphite md:col-span-2">{j.type}</p>
                      <p className="text-[14px] text-graphite md:col-span-2">{j.location}</p>
                      <p className="flex items-center justify-between text-[14px] text-graphite md:col-span-2">
                        {j.closingDate ? `Closes ${formatDate(j.closingDate)}` : "Open until filled"}
                        <ArrowUpRight className="size-5 text-graphite-light transition group-hover:rotate-45 group-hover:text-brass" />
                      </p>
                    </Link>
                  </li>
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section id="apply" className="bg-limestone py-20 md:py-28">
        <div className="container-grid grid gap-14 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="t-label text-brass">General application</p>
            <h2 className="t-title mt-5 text-[clamp(28px,3vw,42px)] text-ink">Join our talent pool.</h2>
            <p className="mt-5 text-[16px] leading-relaxed text-graphite">
              Many of our engagements need extra hands for a defined period — site supervisors, M&amp;E specialists,
              measurers and facilitators. Tell us you are available for project-based work and we will call when a
              project fits.
            </p>
            <Link href="/careers/portal" className="mt-8 block rounded-[3px] border border-rule bg-chalk p-5 transition hover:border-brass">
              <span className="t-label text-brass">Careers profile</span>
              <span className="mt-2 block text-[17px] font-semibold text-ink">Create a profile and track your applications</span>
              <span className="mt-1 block text-[14px] text-graphite">Keep your CV and cover letter on file, apply in one click, and get an email whenever your status changes.</span>
            </Link>
          </div>
          <div className="rounded-[2px] bg-chalk p-6 md:col-span-8 md:p-10">
            <ApplicationForm />
          </div>
        </div>
      </section>
    </>
  );
}
