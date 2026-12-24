import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MapPin, Phone, Search } from "lucide-react";
import { CourseFinder } from "@/components/academy/CourseFinder";
import { LearningPaths } from "@/components/academy/LearningPaths";
import { CourseCard } from "@/components/academy/CourseCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Accordion } from "@/components/ui/Accordion";
import { Reveal } from "@/components/ui/Reveal";
import { Figure } from "@/components/ui/Figure";
import { Label } from "@/components/ui/kit";
import { academyFaqs, company, courseCategories, leader, learningPaths, offices, telHref } from "@/data/samprecData";
import { getCohorts, getCourses, getTestimonials } from "@/lib/content";
import { Testimonials } from "@/components/home/Testimonials";
import { TrainingGallery } from "@/components/academy/TrainingGallery";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Samprec Academy — PMP, RICS APC, Primavera P6, BIM & AI Training in Abuja",
  description: "Professional training for the built environment in Abuja: PMP, RICS APC, Primavera P6, BIM, AutoCAD & Navisworks and AI for construction. Individual and corporate programmes.",
  path: "/academy",
});

const trackBlurb: Record<string, string> = {
  "Professional Certification": "PMP, RICS APC and professional programmes",
  "Project Controls & Software": "Plan and control with Primavera P6",
  "Digital Construction": "BIM, AutoCAD, Navisworks and AI",
  "Career & Workplace": "Core skills for professional practice",
};

export const revalidate = 60;

export default async function AcademyPage() {
  const [courses, allCohorts, allTestimonials] = await Promise.all([getCourses(), getCohorts(), getTestimonials()]);
  const testimonials = allTestimonials.filter((t) => t.context === "academy");
  const today = new Date().toISOString().slice(0, 10);
  const cohorts = allCohorts.filter((c) => c.startDate >= today);
  const office = offices.find((o) => o.id === "abuja");
  const featured = ["pmp-exam-preparation", "rics-apc-coaching", "oracle-primavera-p6", "bim-essentials", "ai-for-construction", "autodesk-autocad"]
    .map((s) => courses.find((c) => c.slug === s))
    .filter((c): c is (typeof courses)[number] => Boolean(c));
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: academyFaqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <section className="relative isolate bg-ink">
        <Figure
          slot="academyHero"
          tone="deep"
          muted
          priority
          sizes="100vw"
          className="absolute inset-0 size-full"
        />
        <div className="container-grid relative grid gap-x-14 gap-y-12 pb-20 pt-20 md:pb-28 md:pt-28 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Label tone="brass">Samprec Academy — Jabi, Abuja</Label>
            <h1 className="t-display mt-6 text-[clamp(38px,6.4vw,84px)] text-white">
              Learn from practitioners, not textbooks.
            </h1>
            <p className="t-lede mt-8 max-w-[48ch] text-white/70">
              Certification coaching, project controls software and digital construction — taught by
              the people who measure, plan and deliver real projects at Samprec.
            </p>

            <form
              action="/academy/courses"
              className="mt-10 flex max-w-lg items-center rounded-[3px] border border-white/20 bg-white/[0.07] p-1.5 backdrop-blur"
            >
              <Search className="ml-3 size-[18px] text-white/50" aria-hidden />
              <input
                name="q"
                placeholder="What do you want to learn?"
                aria-label="Search courses"
                className="flex-1 bg-transparent px-3 py-2.5 text-[15px] text-white placeholder:text-white/45 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-[2px] bg-brass px-5 py-2.5 text-[14px] text-white transition-colors hover:bg-copper"
                style={{ fontWeight: 620 }}
              >
                Search
              </button>
            </form>

            <div className="mt-5 flex flex-wrap gap-2">
              {["PMP", "Primavera P6", "BIM", "RICS APC", "AI"].map((t) => (
                <Link
                  key={t}
                  href={`/academy/courses?q=${encodeURIComponent(t)}`}
                  className="rounded-[2px] border border-white/20 px-3 py-1 text-[13px] text-white/70 transition-colors hover:border-white hover:text-white"
                >
                  {t}
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 lg:pt-6">
            <div className="rounded-[3px] border border-white/15 bg-ink/70 p-7 backdrop-blur">
              <Label tone="brass">At a glance</Label>
              <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-7">
                <div>
                  <dt className="text-[12.5px] text-white/50">Programmes</dt>
                  <dd className="t-figure mt-1.5 text-[34px] leading-none text-white">{courses.length}</dd>
                </div>
                <div>
                  <dt className="text-[12.5px] text-white/50">Tracks</dt>
                  <dd className="t-figure mt-1.5 text-[34px] leading-none text-white">{courseCategories.length}</dd>
                </div>
                <div>
                  <dt className="text-[12.5px] text-white/50">Learning paths</dt>
                  <dd className="t-figure mt-1.5 text-[34px] leading-none text-white">{learningPaths.length}</dd>
                </div>
                <div>
                  <dt className="text-[12.5px] text-white/50">Next intake</dt>
                  <dd className="t-figure mt-1.5 text-[18px] leading-tight text-white">
                    {cohorts.length ? new Date(`${cohorts[0].startDate}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "On request"}
                  </dd>
                </div>
              </dl>
              <div className="mt-7 border-t border-white/12 pt-5">
                <p className="text-[12.5px] text-white/50">Led by</p>
                <p className="mt-1.5 text-[16px] text-white" style={{ fontWeight: 600 }}>
                  {leader.name}
                </p>
                <p className="t-figure mt-1 text-[12px] text-brass-bright">
                  {leader.credentials.map((c) => c.code).join("  /  ")}
                </p>
              </div>
            </div>

            {office && (
              <div className="mt-4 rounded-[3px] border border-white/15 p-6">
                <p className="flex gap-2.5 text-[14px] text-white/70">
                  <MapPin className="size-4 shrink-0 text-brass-bright" aria-hidden /> {office.address}
                </p>
                <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
                  <Phone className="size-4 text-brass-bright" aria-hidden />
                  {office.phones.map((p) => (
                    <a key={p} href={telHref(p)} className="t-figure text-[13px] text-white/70 hover:text-white">
                      {p}
                    </a>
                  ))}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white py-20 md:py-28">
        <div className="container-grid">
          <SectionHeading index="01" eyebrow="Tracks" title="Four tracks for every stage of a built-environment career." />
          <div className="mt-12 grid border-l border-t border-rule sm:grid-cols-2 lg:grid-cols-4">
            {courseCategories.map((c, i) => (
              <Link key={c} href={`/academy/courses?category=${encodeURIComponent(c)}`} className="group flex min-h-[240px] flex-col justify-between border-b border-r border-rule p-8 transition-colors hover:bg-ink">
                <div className="flex items-start justify-between">
                  <span className="font-mono text-sm text-brass group-hover:text-brass-bright">{String(i + 1).padStart(2, "0")} /</span>
                  <ArrowUpRight className="size-5 text-graphite-light transition-all group-hover:rotate-45 group-hover:text-brass-bright" />
                </div>
                <div>
                  <p className="font-display text-2xl font-semibold tracking-tight group-hover:text-white">{c}</p>
                  <p className="mt-2 text-sm text-graphite-light group-hover:text-white/60">{trackBlurb[c]}</p>
                  <p className="mt-4 font-mono text-xs text-graphite-light group-hover:text-brass-bright">{courses.filter((x) => x.category === c).length} programmes</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="finder" className="bg-limestone py-20 md:py-28">
        <div className="container-grid">
          <Reveal><CourseFinder /></Reveal>
        </div>
      </section>

      <section id="paths" className="bg-limestone pb-20 md:pb-28">
        <div className="container-grid">
          <SectionHeading index="02" eyebrow="Learning paths" title="Sequenced programmes with a clear destination." intro="Follow a path end-to-end, or join at the step that matches your experience." />
          <div className="mt-12"><LearningPaths /></div>
        </div>
      </section>

      <section className="bg-white py-20 md:py-28">
        <div className="container-grid">
          <SectionHeading index="03" eyebrow="Popular programmes" title="Start here." action={<MagneticButton href="/academy/courses" variant="outline">All {courses.length} courses</MagneticButton>} />
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((c, i) => (
              <Reveal key={c.slug} delay={(i % 3) * 0.05}><CourseCard course={c} /></Reveal>
            ))}
          </div>
        </div>
      </section>

      <TrainingGallery />

      <Testimonials items={testimonials} />

      <section className="relative overflow-hidden bg-ink py-20 text-white md:py-28">
        <div className="pointer-events-none absolute inset-0" aria-hidden />
        <div className="container-grid relative grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="t-label text-brass-bright">04 / Corporate</p>
            <h2 className="font-display mt-5 text-4xl font-semibold leading-tight tracking-tight md:text-6xl">Train your whole team — on your projects.</h2>
            <p className="mt-6 max-w-xl text-lg text-white/60">In-house programmes for contractors, consultancies and public institutions, at your premises, ours, or online.</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <MagneticButton href="/academy/corporate">Corporate training</MagneticButton>
            <MagneticButton href="/academy/schedule" variant="ghost-light">See intakes</MagneticButton>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 md:py-28">
        <div className="container-grid grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="t-label text-brass">05 / FAQ</p>
            <h2 className="font-display mt-5 text-4xl font-semibold tracking-tight">Before you enrol.</h2>
            <p className="mt-4 text-graphite-light">Still unsure? Call the Academy or email {company.primaryEmail}.</p>
          </div>
          <div className="lg:col-span-8">
            <Accordion numbered items={academyFaqs.map((f) => ({ title: f.q, body: f.a }))} />
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    </>
  );
}
