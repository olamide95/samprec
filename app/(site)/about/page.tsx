import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Blueprint } from "@/components/ui/Blueprint";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { LifecycleTimeline } from "@/components/about/LifecycleTimeline";
import { clientTypes, company, differentiators, leader } from "@/data/samprecData";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";

export const metadata: Metadata = pageMetadata({
  title: "About Us — Indigenous Consultancy & Project Lifecycle",
  description: `${company.ownership} ${company.vision}`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHero
        image="aboutHero"
        index="01"
        eyebrow="About Samprec"
        title="An indigenous firm, built for the whole lifecycle."
        intro={company.intro}
        aside={
          <div className="rounded-[3px] border border-rule bg-limestone p-6">
            <p className="t-label text-graphite-light">Registration</p>
            <p className="mt-3 text-sm leading-relaxed text-graphite">{company.ownership}</p>
          </div>
        }
      />

      <section className="bg-white py-20 md:py-28">
        <div className="container-grid">
          <SectionHeading index="01" eyebrow="Philosophy" title="Environmentally responsive. Economic. Professionally accountable." intro={company.about} />
          <div className="mt-14 grid gap-6 md:grid-cols-12">
            <Reveal className="md:col-span-7">
              <div className="h-full rounded-[3px] bg-ink p-10 text-white">
                <p className="t-label text-brass-bright">Our vision</p>
                <p className="font-display mt-6 text-3xl font-medium leading-snug tracking-tight md:text-4xl">“{company.vision}”</p>
              </div>
            </Reveal>
            <Reveal delay={0.08} className="md:col-span-5">
              <div className="h-full rounded-[3px] border border-rule p-10">
                <p className="t-label text-brass">Who we serve</p>
                <ol className="mt-6 divide-y divide-rule">
                  {clientTypes.map((c, i) => (
                    <li key={c} className="flex items-baseline gap-4 py-3">
                      <span className="font-mono text-xs text-graphite-light">{String(i + 1).padStart(2, "0")}</span>
                      <span className="font-display text-lg font-medium">{c}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>
          </div>

          <div className="mt-6 grid border-l border-t border-rule sm:grid-cols-2 lg:grid-cols-3">
            {differentiators.map((d, i) => (
              <Reveal key={d.title} delay={(i % 3) * 0.05} className="border-b border-r border-rule p-8">
                <p className="font-mono text-xs text-brass">{String(i + 1).padStart(2, "0")} /</p>
                <p className="font-display mt-6 text-xl font-semibold tracking-tight">{d.title}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-graphite-light">{d.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="lifecycle" className="relative overflow-hidden bg-ink py-20 md:py-28">
        <div className="pointer-events-none absolute inset-0" aria-hidden />
        <div className="container-grid relative">
          <SectionHeading dark index="02" eyebrow="Project lifecycle" title="Six stages. One accountable consultant." intro="Samprec can lead or support any stage — or carry a project end-to-end from feasibility to handover." />
          <div className="mt-16">
            <LifecycleTimeline />
          </div>
        </div>
      </section>

      <section id="leadership" className="bg-white py-20 md:py-28">
        <div className="container-grid">
          <SectionHeading index="03" eyebrow="Leadership" title="Led by a chartered, certified practitioner." />
          <div className="mt-14 grid gap-10 md:grid-cols-12">
            <Reveal className="md:col-span-5">
              <div className="relative overflow-hidden rounded-[3px] border border-rule">
                {leader.image ? (
                  <div className="relative aspect-[4/5]">
                    <Image src={leader.image} alt={leader.name} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
                  </div>
                ) : (
                  <div className="relative">
                    <Blueprint variant="section" className="aspect-[4/5]" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="font-display text-8xl font-semibold text-white/90">AF</span>
                    </div>
                  </div>
                )}
              </div>
            </Reveal>
            <Reveal delay={0.08} className="md:col-span-7">
              <p className="t-label text-brass">{leader.title}</p>
              <h3 className="font-display mt-3 text-4xl font-semibold tracking-tight md:text-5xl">{leader.name}</h3>
              <div className="mt-8 space-y-5 text-lg leading-relaxed text-graphite">
                {leader.bio.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <ul className="mt-10 grid gap-px overflow-hidden rounded-[3px] border border-rule bg-rule sm:grid-cols-2">
                {leader.credentials.map((c) => (
                  <li key={c.code} className="bg-white p-5">
                    <p className="font-mono text-lg font-semibold text-brass">{c.code}</p>
                    <p className="mt-1 text-sm text-graphite-light">{c.label}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-10">
                <MagneticButton href="/contact#proposal">Book a consultation</MagneticButton>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
