import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Figure } from "@/components/ui/Figure";
import { Reveal } from "@/components/ui/Reveal";
import { Label, Measure } from "@/components/ui/kit";
import { projects } from "@/data/samprecData";
import { projectImage } from "@/data/imagery";
import { cn } from "@/lib/utils";

/**
 * Projects get the space photographs need. Rows alternate so the page keeps a
 * rhythm, and each one carries the figures a client actually asks about.
 */
export function FeaturedProjects() {
  const featured = projects.filter((p) => p.featured);

  return (
    <section className="bg-limestone py-20 md:py-28">
      <div className="container-grid">
        <SectionHeading
          eyebrow="Selected commissions"
          title="Healthcare, hospitality and public infrastructure."
          intro="Three engagements that show the range: a 12-floor hospital in the CBD, a hotel in Maitama, and a donor-funded sanitation system inside an operational custodial centre."
          action={
            <MagneticButton href="/projects" variant="outline">
              Project archive
            </MagneticButton>
          }
        />

        <div className="mt-14 space-y-16 md:space-y-24">
          {featured.map((p, i) => {
            const flip = i % 2 === 1;
            return (
              <Reveal key={p.slug}>
                <article className="grid items-center gap-x-14 gap-y-8 lg:grid-cols-12">
                  <Link
                    href={`/projects/${p.slug}`}
                    className={cn(
                      "group block lg:col-span-7",
                      flip && "lg:order-2",
                    )}
                    tabIndex={-1}
                    aria-hidden
                  >
                    <Figure
                      slot={projectImage[p.slug] ?? "heroSecondary"}
                      ratio="aspect-[16/11]"
                      muted
                      sizes="(min-width:1024px) 58vw, 100vw"
                      className="rounded-[3px]"
                      imgClassName="transition-transform duration-[1100ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.035]"
                    />
                  </Link>

                  <div className={cn("lg:col-span-5", flip && "lg:order-1")}>
                    <Label tone="brass">{p.sector}</Label>
                    <h3 className="t-title mt-4 text-[clamp(25px,3vw,40px)] text-ink">
                      <Link href={`/projects/${p.slug}`} className="link-rule">
                        {p.title}
                      </Link>
                    </h3>
                    <p className="mt-3 text-[15px] text-graphite-light">{p.location}</p>
                    <p className="mt-5 max-w-[48ch] text-[16.5px] leading-[1.7] text-graphite">
                      {p.summary}
                    </p>

                    <div className="mt-8">
                      <Measure />
                      <dl className="grid grid-cols-2 gap-x-8 gap-y-5 pt-5">
                        {p.highlights.slice(0, 4).map((h) => (
                          <div key={h.label}>
                            <dt className="text-[12.5px] text-graphite-light">{h.label}</dt>
                            <dd className="t-figure mt-1.5 text-[17px] text-ink">{h.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
