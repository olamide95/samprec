import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Figure } from "@/components/ui/Figure";
import { Reveal } from "@/components/ui/Reveal";
import { Label } from "@/components/ui/kit";
import type { ImageKey } from "@/data/imagery";

const practices: { name: string; line: string; points: string[]; href: string; image: ImageKey }[] = [
  {
    name: "Advisory",
    line: "Quantity surveying, cost and project advisory for capital projects.",
    points: ["Quantity surveying", "Project management", "PPP advisory"],
    href: "/services",
    image: "measuring",
  },
  {
    name: "Digitals",
    line: "Software, BIM and data built by people who price buildings.",
    points: ["Bespoke ERP", "e-Procurement", "Point-cloud surveys"],
    href: "/digitals",
    image: "digitalsBim",
  },
  {
    name: "Academy",
    line: "Certification and software training for the built environment.",
    points: ["PMP & RICS APC", "Primavera P6", "BIM & AI"],
    href: "/academy",
    image: "academyClassroom",
  },
];

export function Practices() {
  return (
    <section className="bg-limestone pb-24 md:pb-32">
      <div className="container-grid">
        <div className="flex flex-col justify-between gap-6 border-t border-rule pt-16 md:flex-row md:items-end">
          <div>
            <Label tone="brass">One firm, three practices</Label>
            <h2 className="t-title mt-5 max-w-[20ch] text-[clamp(34px,4.4vw,64px)] text-ink">
              The cost plan, the software and the training <em className="text-brass">speak the same language.</em>
            </h2>
          </div>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {practices.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.08}>
              <Link href={p.href} className="group relative block overflow-hidden rounded-[2px] text-white">
                <Figure
                  slot={p.image}
                  ratio="aspect-[3/4]"
                  tone="deep"
                  sizes="(min-width:768px) 33vw, 100vw"
                  imgClassName="transition-transform duration-[1400ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.07]"
                />
                <div className="absolute inset-0 flex flex-col justify-between p-7">
                  <div className="flex items-start justify-between">
                    <span className="t-label text-white/70">Samprec</span>
                    <span className="flex size-11 items-center justify-center rounded-full border border-white/30 transition-all duration-500 group-hover:rotate-45 group-hover:border-brass-bright group-hover:bg-brass-bright group-hover:text-ink">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </div>
                  <div>
                    <h3 className="t-display text-[clamp(40px,4vw,60px)]">{p.name}</h3>
                    <p className="mt-3 max-w-[30ch] text-[15px] leading-relaxed text-white/75">{p.line}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {p.points.map((x) => (
                        <li key={x} className="rounded-full border border-white/25 px-3 py-1 text-[12px] text-white/85">
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
