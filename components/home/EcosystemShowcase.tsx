import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Figure } from "@/components/ui/Figure";
import { Reveal } from "@/components/ui/Reveal";
import { Label } from "@/components/ui/kit";
import { courses, digitalSolutions, services } from "@/data/samprecData";
import type { ImageKey } from "@/data/imagery";

const practices: {
  id: string;
  name: string;
  href: string;
  lead: string;
  image: ImageKey;
  items: string[];
  count: string;
}[] = [
  {
    id: "corporate",
    name: "Samprec Consultants",
    href: "/services",
    lead: "Cost, project, design and finance consultancy across the full construction lifecycle.",
    image: "measuring",
    items: services.slice(0, 4).map((s) => s.short),
    count: `${services.length} service lines`,
  },
  {
    id: "digitals",
    name: "Samprec Digitals",
    href: "/digitals",
    lead: "Technology for construction and public procurement — from BIM and point clouds to bespoke ERP.",
    image: "digitalsBim",
    items: digitalSolutions.slice(0, 4).map((d) => d.title),
    count: `${digitalSolutions.length} solutions`,
  },
  {
    id: "academy",
    name: "Samprec Academy",
    href: "/academy",
    lead: "Professional training that turns practitioners into certified, software-fluent leaders.",
    image: "academyClassroom",
    items: courses.slice(0, 4).map((c) => c.title),
    count: `${courses.length} programmes`,
  },
];

/**
 * Three practices, three photographs. Each panel is a door into a part of the
 * firm — the whole card is the link, and nothing is hidden behind hover.
 */
export function EcosystemShowcase() {
  return (
    <section className="bg-limestone pb-20 md:pb-28">
      <div className="container-grid">
        <SectionHeading
          eyebrow="One firm, three practices"
          title="Consultancy, technology and training under one standard of practice."
          intro="Clients rarely need only one of these. Keeping them in the same practice means the cost plan, the model and the people running the job all speak the same language."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {practices.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.07}>
              <Link
                href={p.href}
                className="group flex h-full flex-col overflow-hidden rounded-[3px] border border-rule bg-chalk transition-colors duration-300 hover:border-ink/35"
              >
                <Figure
                  slot={p.image}
                  ratio="aspect-[16/10]"
                  tone="shade"
                  muted
                  sizes="(min-width:1024px) 33vw, 100vw"
                  imgClassName="transition-transform duration-[900ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.04]"
                >
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <Label tone="brass">{p.count}</Label>
                    <h3 className="t-sub mt-2.5 text-[23px] text-white">{p.name}</h3>
                  </div>
                </Figure>

                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[15.5px] leading-[1.65] text-graphite">{p.lead}</p>
                  <ul className="mt-6 flex-1 space-y-0">
                    {p.items.map((it) => (
                      <li
                        key={it}
                        className="border-t border-rule py-2.5 text-[14.5px] text-ink last:border-b"
                      >
                        {it}
                      </li>
                    ))}
                  </ul>
                  <span className="link-rule mt-6 inline-block self-start text-[14px] text-ink">
                    Go to {p.name.replace("Samprec ", "")}
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
