import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { Accordion } from "@/components/ui/Accordion";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { CourseCard } from "@/components/academy/CourseCard";
import { CourseActions } from "@/components/academy/CourseActions";
import { company, formatNaira, learningPaths } from "@/data/samprecData";
import { getCohorts, getCourseBySlug, getCourses } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getCourses()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCourseBySlug(slug);
  if (!c) return { title: "Course not found" };
  return pageMetadata({ title: `${c.title} — Samprec Academy`, description: c.description, path: `/academy/courses/${c.slug}` });
}

export default async function CoursePage({ params }: Params) {
  const { slug } = await params;
  const [course, courses, cohorts] = await Promise.all([getCourseBySlug(slug), getCourses(), getCohorts()]);
  if (!course) notFound();

  const next = cohorts.filter((c) => c.courseSlug === course.slug && c.status !== "Full").sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
  const paths = learningPaths.filter((p) => p.steps.includes(course.slug));
  const related = courses.filter((c) => c.slug !== course.slug && (c.category === course.category || c.roles.some((r) => course.roles.includes(r)))).slice(0, 3);

  const ld = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.description,
    provider: { "@type": "Organization", name: `Samprec Academy — ${company.name}`, sameAs: company.siteUrl },
    ...(course.feeNaira ? { offers: { "@type": "Offer", price: course.feeNaira, priceCurrency: "NGN" } } : {}),
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-rule bg-white">
        <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <div className="container-grid relative py-12 md:py-16">
          <Link href="/academy/courses" className="inline-flex items-center gap-2 text-sm text-graphite-light hover:text-ink print:hidden"><ArrowLeft className="size-4" /> All courses</Link>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="rounded-[3px] bg-ink px-2.5 py-1.5 font-mono text-sm font-semibold text-brass-bright">{course.code}</span>
            <span className="t-label text-graphite-light">{course.category} · {course.level}</span>
          </div>
          <h1 className="font-display mt-6 max-w-4xl text-4xl font-semibold leading-[1.02] tracking-tight md:text-6xl">{course.title}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-graphite">{course.description}</p>
        </div>
      </section>

      <section className="bg-limestone py-14 md:py-20">
        <div className="container-grid grid gap-10 lg:grid-cols-12">
          <div className="space-y-14 lg:col-span-8">
            <div>
              <p className="t-label text-brass">01 / What you&apos;ll achieve</p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {course.outcomes.map((o) => (
                  <li key={o} className="flex gap-3 rounded-[3px] bg-white p-5 ring-1 ring-rule">
                    <Check className="mt-0.5 size-5 shrink-0 text-brass" aria-hidden /> <span className="text-[15px]">{o}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="t-label text-brass">02 / Curriculum</p>
              <div className="mt-4 rounded-[3px] bg-white px-6 ring-1 ring-rule">
                <Accordion
                  numbered
                  items={course.modules.map((m) => ({
                    title: m.title,
                    body: (
                      <ul className="space-y-1.5">
                        {m.points.map((p) => (
                          <li key={p} className="flex gap-2.5"><span className="mt-2.5 h-px w-3 shrink-0 bg-brass" />{p}</li>
                        ))}
                      </ul>
                    ),
                  }))}
                />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-[3px] bg-white p-7 ring-1 ring-rule">
                <p className="t-label text-brass">03 / Who it&apos;s for</p>
                <p className="mt-4 text-[15px] leading-relaxed">{course.audience}</p>
              </div>
              <div className="rounded-[3px] bg-white p-7 ring-1 ring-rule">
                <p className="t-label text-brass">04 / Prerequisites</p>
                <p className="mt-4 text-[15px] leading-relaxed">{course.prerequisites}</p>
              </div>
              {course.certification && (
                <div className="rounded-[3px] bg-ink p-7 text-white sm:col-span-2">
                  <p className="t-label text-brass-bright">Certification</p>
                  <p className="mt-3 text-[15px]">{course.certification} Participants also receive a Samprec Academy certificate of completion.</p>
                </div>
              )}
            </div>

            {paths.length > 0 && (
              <div>
                <p className="t-label text-brass">05 / Part of</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {paths.map((p) => (
                    <Link key={p.id} href="/academy#paths" className="rounded-[3px] bg-white px-5 py-4 ring-1 ring-rule hover:ring-brass">
                      <span className="block font-semibold">{p.title}</span>
                      <span className="block text-xs text-graphite-light">Step {p.steps.indexOf(course.slug) + 1} of {p.steps.length} · {p.outcome}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="space-y-4 lg:sticky lg:top-[200px]">
              <div className="rounded-[3px] bg-white p-7 ring-1 ring-rule">
                <p className="t-label text-graphite-light">Fee</p>
                <p className="font-mono mt-1 text-3xl font-semibold">{course.feeNaira ? formatNaira(course.feeNaira) : "On request"}</p>
                <dl className="mt-6 divide-y divide-rule border-y border-rule text-sm">
                  <div className="flex justify-between py-3"><dt className="text-graphite-light">Next intake</dt><dd className="font-medium">{next ? new Date(next.startDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Dates TBC"}</dd></div>
                  <div className="flex justify-between py-3"><dt className="text-graphite-light">Duration</dt><dd className="font-medium">{course.duration ?? "Confirmed on enrolment"}</dd></div>
                  <div className="flex justify-between py-3"><dt className="text-graphite-light">Mode</dt><dd className="font-medium">{course.mode ?? "Classroom · Virtual · In-house"}</dd></div>
                  <div className="flex justify-between py-3"><dt className="text-graphite-light">Modules</dt><dd className="font-medium">{course.outlinePending ? "On request" : course.modules.length}</dd></div>
                </dl>
                <div className="mt-6 space-y-3 print:hidden">
                  <MagneticButton href={`/academy/enrol?course=${course.slug}`} className="w-full justify-center">{course.outlinePending ? "Register interest" : "Enrol now"}</MagneticButton>
                  <CourseActions title={course.title} />
                </div>
              </div>
              <Link href="/academy/corporate" className="block rounded-[3px] bg-brass-pale p-6 ring-1 ring-rule hover:ring-brass print:hidden">
                <p className="font-semibold">Training a team?</p>
                <p className="mt-1 text-sm text-graphite">Run this programme in-house for your organisation</p>
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-white py-16 print:hidden">
          <div className="container-grid">
            <p className="t-label text-graphite-light">You may also like</p>
            <div className="mt-6 grid gap-6 md:grid-cols-3">{related.map((c) => <CourseCard key={c.slug} course={c} />)}</div>
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
