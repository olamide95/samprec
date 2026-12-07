import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Figure } from "@/components/ui/Figure";
import { Markdown } from "@/components/ui/Markdown";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { LifecycleTimeline } from "@/components/about/LifecycleTimeline";
import { Testimonials } from "@/components/home/Testimonials";
import { affiliations } from "@/components/home/TrustStrip";
import { clientTypes, company, differentiators } from "@/data/samprecData";
import { pageMetadata } from "@/lib/seo";
import { getClients, getTeam, getTestimonials } from "@/lib/content";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "About Us — Indigenous Consultancy & Project Lifecycle",
  description: `${company.ownership} ${company.vision}`,
  path: "/about",
});

export default async function AboutPage() {
  const [team, clients, testimonials] = await Promise.all([getTeam(), getClients(), getTestimonials()]);
  const leaders = team.filter((m) => m.group === "Leadership");
  const others = team.filter((m) => m.group !== "Leadership");

  return (
    <>
      <PageHero
        image="aboutHero"
        eyebrow="About Samprec"
        title={<>Indigenous, independent, <em>accountable end to end.</em></>}
        intro={company.intro}
      />

      <section className="bg-chalk py-24 md:py-32">
        <div className="container-grid">
          <div className="grid gap-14 md:grid-cols-12">
            <Reveal className="md:col-span-7">
              <p className="t-label text-brass">Our vision</p>
              <p className="t-title mt-6 text-[clamp(28px,3.2vw,46px)] text-ink">“{company.vision}”</p>
            </Reveal>
            <Reveal delay={0.08} className="md:col-span-4 md:col-start-9">
              <p className="text-[16px] leading-relaxed text-graphite">{company.about}</p>
              <p className="mt-6 border-t border-rule pt-6 text-[14px] leading-relaxed text-graphite-light">{company.ownership}</p>
            </Reveal>
          </div>

          <div className="mt-20 grid border-l border-t border-rule sm:grid-cols-2 lg:grid-cols-3">
            {differentiators.map((d, i) => (
              <Reveal key={d.title} delay={(i % 3) * 0.05} className="border-b border-r border-rule p-8 md:p-10">
                <p className="t-title text-[24px] text-ink">{d.title}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-graphite">{d.text}</p>
              </Reveal>
            ))}
          </div>

          <div className="mt-16 flex flex-col gap-5 md:flex-row md:items-center">
            <p className="t-label shrink-0 text-graphite-light">Who we serve</p>
            <ul className="flex flex-wrap gap-2">
              {clientTypes.map((c) => (
                <li key={c} className="rounded-full border border-rule px-4 py-2 text-[14px] text-ink">
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="lifecycle" className="bg-ink py-24 md:py-32">
        <div className="container-grid">
          <SectionHeading dark eyebrow="Project lifecycle" title="Six stages. One accountable consultant." intro="We can lead or support any stage — or carry a project from feasibility to handover." />
          <div className="mt-16">
            <LifecycleTimeline />
          </div>
        </div>
      </section>

      <section id="leadership" className="bg-chalk py-24 md:py-32">
        <div className="container-grid">
          <SectionHeading eyebrow="Leadership" title="Chartered, certified, and on your project." />
          {leaders.map((m, i) => (
            <div key={m.id ?? m.name} className="mt-16 grid gap-12 md:grid-cols-12">
              <Reveal className={i % 2 ? "md:order-2 md:col-span-5 md:col-start-8" : "md:col-span-5"}>
                <Figure slot="leadConsultant" src={m.photo} ratio="aspect-[4/5]" light sizes="(min-width:768px) 40vw, 100vw" className="rounded-[2px]" />
              </Reveal>
              <Reveal delay={0.08} className={i % 2 ? "md:col-span-6" : "md:col-span-6 md:col-start-7"}>
                <p className="t-label text-brass">{m.title}</p>
                <h3 className="t-display mt-4 text-[clamp(38px,4.6vw,64px)] text-ink">{m.name}</h3>
                {m.bio && <Markdown source={m.bio} className="mt-8 space-y-5 text-[17px] leading-relaxed text-graphite" />}
                {m.credentials && m.credentials.length > 0 && (
                  <ul className="mt-9 flex flex-wrap gap-2">
                    {m.credentials.map((c) => (
                      <li key={c} className="rounded-full bg-limestone px-4 py-2 text-[13.5px] font-[600] text-ink">
                        {c}
                      </li>
                    ))}
                  </ul>
                )}
              </Reveal>
            </div>
          ))}

          {others.length > 0 && (
            <div className="mt-24 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((m, i) => (
                <Reveal key={m.id ?? m.name} delay={(i % 4) * 0.05}>
                  <Figure slot="team" src={m.photo} ratio="aspect-[4/5]" light sizes="25vw" className="rounded-[2px]" />
                  <p className="t-title mt-5 text-[22px] text-ink">{m.name}</p>
                  <p className="mt-1 text-[14px] text-graphite">{m.title}</p>
                  {m.credentials && m.credentials.length > 0 && <p className="mt-2 text-[12.5px] font-[600] text-brass">{m.credentials.join(" · ")}</p>}
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-y border-rule bg-limestone py-20">
        <div className="container-grid">
          <p className="t-label text-graphite-light">Professional bodies</p>
          <ul className="mt-8 grid gap-px overflow-hidden rounded-[2px] border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-5">
            {affiliations.map((a) => (
              <li key={a.code} className="flex flex-col gap-4 bg-chalk p-7">
                <Image src={a.logo} alt="" width={56} height={56} className="size-14 object-contain" />
                <div>
                  <p className="text-[15px] font-[650] text-ink">{a.code}</p>
                  <p className="mt-1 text-[13px] leading-snug text-graphite">{a.name}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="clients" className="bg-chalk py-24 md:py-32">
        <div className="container-grid">
          <SectionHeading eyebrow="Clients" title="Organisations that have trusted us with their capital." />
          <ul className="mt-14 grid grid-cols-2 border-l border-t border-rule md:grid-cols-4">
            {clients.map((c) => (
              <li key={c.id ?? c.name} className="flex min-h-[150px] flex-col items-center justify-center gap-3 border-b border-r border-rule p-6 text-center">
                {c.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.logo} alt={c.name} className="h-12 w-auto max-w-[150px] object-contain" />
                ) : (
                  <span className="t-title text-[20px] leading-tight text-ink">{c.name}</span>
                )}
                {c.sector && <span className="text-[12px] text-graphite-light">{c.sector}</span>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Testimonials items={testimonials} />

      <section className="bg-limestone py-20">
        <div className="container-grid flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="t-label text-brass">Careers</p>
            <p className="t-title mt-4 max-w-[24ch] text-[clamp(28px,3vw,42px)] text-ink">Surveyors, engineers and project people — permanent or by project.</p>
          </div>
          <MagneticButton href="/careers">See open roles</MagneticButton>
        </div>
      </section>
    </>
  );
}
