import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Figure } from "@/components/ui/Figure";
import { Reveal } from "@/components/ui/Reveal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Gallery } from "@/components/projects/Gallery";
import { projectImage } from "@/data/imagery";
import { pageMetadata } from "@/lib/seo";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { getProject, getProjects, getTestimonials } from "@/lib/content";

type Params = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return { title: "Project not found" };
  return pageMetadata({ title: `${p.title}, ${p.location}`, description: p.summary, path: `/projects/${p.slug}` });
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const [project, projects, testimonials] = await Promise.all([getProject(slug), getProjects(), getTestimonials()]);
  if (!project) notFound();

  const idx = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(idx + 1) % projects.length];
  const quote = testimonials.find((t) => t.projectSlug === project.slug);
  const facts: [string, string][] = [
    ["Client", project.client],
    ["Our role", project.role],
    ["Location", project.location],
    ...(project.year ? [["Year", project.year] as [string, string]] : []),
    ["Status", project.status ?? "Completed"],
  ];

  return (
    <article>
      <header className="relative isolate -mt-[114px] flex min-h-[86svh] flex-col justify-end bg-ink pt-[114px] text-white">
        <Figure
          slot={projectImage[project.slug] ?? "heroSecondary"}
          src={project.image}
          tone="deep"
          priority
          sizes="100vw"
          className="absolute inset-0 -z-10 size-full"
        />
        <div className="container-grid pb-14 pt-24">
          <Link href="/projects" className="inline-flex items-center gap-2 text-[14px] text-white/70 hover:text-white">
            <ArrowLeft className="size-4" /> All projects
          </Link>
          <p className="t-label mt-10 text-brass-bright">{project.sector}</p>
          <h1 className="t-display mt-5 max-w-[16ch] text-[clamp(42px,6.4vw,96px)]">{project.title}</h1>
          <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden border-t border-white/15 md:grid-cols-5">
            {facts.map(([k, v]) => (
              <div key={k} className="pr-6 pt-5">
                <dt className="t-label text-white/50">{k}</dt>
                <dd className="mt-2 text-[15px] text-white">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <section className="bg-chalk py-20 md:py-28">
        <div className="container-grid grid gap-14 md:grid-cols-12">
          <aside className="md:col-span-4">
            <div className="md:sticky md:top-36">
              <p className="t-label text-graphite-light">Key facts</p>
              <dl className="mt-5 divide-y divide-rule border-y border-rule">
                {project.highlights.map((h) => (
                  <div key={h.label} className="flex items-baseline justify-between gap-4 py-4">
                    <dt className="text-[14px] text-graphite">{h.label}</dt>
                    <dd className="text-right text-[15px] font-[600] text-ink">{h.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="t-label mt-10 text-graphite-light">Services provided</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.disciplines.map((d) => (
                  <span key={d} className="rounded-full border border-rule px-3 py-1.5 text-[13px] text-ink">
                    {d}
                  </span>
                ))}
              </div>
            </div>
          </aside>
          <div className="md:col-span-7 md:col-start-6">
            <Reveal>
              <p className="t-title text-[clamp(24px,2.4vw,34px)] leading-snug text-ink">{project.summary}</p>
            </Reveal>
            <div className="prose-samprec mt-10">
              {project.narrative.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {project.scope && project.scope.length > 0 && (
              <div className="mt-12">
                <p className="t-label text-graphite-light">Scope of works</p>
                <ol className="mt-5 divide-y divide-rule border-y border-rule">
                  {project.scope.map((item, i) => {
                    const [head, ...rest] = item.split(" — ");
                    return (
                      <li key={item} className="grid grid-cols-[44px_1fr] gap-3 py-5">
                        <span className="t-figure text-[15px] text-brass">{String(i + 1).padStart(2, "0")}</span>
                        <p className="text-[16px] leading-relaxed text-graphite">
                          {rest.length ? (
                            <>
                              <span className="font-[600] text-ink">{head}</span> — {rest.join(" — ")}
                            </>
                          ) : (
                            item
                          )}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
            {project.valueAdded && project.valueAdded.length > 0 && (
              <section className="mt-14 rounded-[3px] bg-ink p-8 text-white md:p-10" aria-labelledby="value-added">
                <p id="value-added" className="t-label text-brass-bright">Samprec value addition</p>
                <ul className="mt-6 space-y-5">
                  {project.valueAdded.map((v) => (
                    <li key={v} className="flex gap-4 text-[16.5px] leading-relaxed text-white/85">
                      <span className="mt-[11px] h-px w-6 shrink-0 bg-brass-bright" aria-hidden />
                      <span>{v}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {quote && (
              <figure className="mt-14 border-l-2 border-brass pl-8">
                {quote.video ? <VideoPlayer url={quote.video} title={`${quote.name} on ${project.title}`} className="mb-6" /> : null}
                {quote.quote?.trim() ? <blockquote className="t-title text-[24px] leading-snug text-ink">“{quote.quote}”</blockquote> : null}
                <figcaption className="mt-5 text-[14px] text-graphite">
                  <span className="font-[600] text-ink">{quote.name}</span>
                  {quote.role || quote.organisation ? `, ${[quote.role, quote.organisation].filter(Boolean).join(", ")}` : ""}
                </figcaption>
              </figure>
            )}
            <div className="mt-12">
              <MagneticButton href="/contact#proposal">Discuss a similar project</MagneticButton>
            </div>
          </div>
        </div>
      </section>

      {project.video ? (
        <section className="bg-chalk pb-24 md:pb-32">
          <div className="container-grid">
            <Reveal>
              <VideoPlayer url={project.video} poster={project.image} title={project.title} />
            </Reveal>
          </div>
        </section>
      ) : null}

      {project.gallery && project.gallery.length > 0 && <Gallery images={project.gallery} title={project.title} />}

      {next && next.slug !== project.slug && (
        <Link href={`/projects/${next.slug}`} className="group relative isolate block overflow-hidden bg-ink text-white">
          <Figure
            slot={projectImage[next.slug] ?? "heroSecondary"}
            src={next.image}
            tone="deep"
            sizes="100vw"
            className="absolute inset-0 -z-10 size-full"
            imgClassName="transition-transform duration-[1600ms] group-hover:scale-105"
          />
          <div className="container-grid flex items-center justify-between py-20">
            <div>
              <p className="t-label text-white/60">Next project</p>
              <p className="t-display mt-3 text-[clamp(32px,4.4vw,64px)]">{next.title}</p>
            </div>
            <ArrowRight className="size-10 transition-transform duration-500 group-hover:translate-x-3" />
          </div>
        </Link>
      )}
    </article>
  );
}
