import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Figure } from "@/components/ui/Figure";
import { Reveal } from "@/components/ui/Reveal";
import { Label, Meta } from "@/components/ui/kit";
import { articles, formatDate } from "@/data/samprecData";
import { articleImage } from "@/data/imagery";

export function InsightsPreview() {
  return (
    <section className="bg-chalk py-20 md:py-28">
      <div className="container-grid">
        <SectionHeading
          eyebrow="From the cost desk"
          title="What we are watching in Nigerian construction."
          action={
            <MagneticButton href="/insights" variant="outline">
              All insights
            </MagneticButton>
          }
        />

        <div className="mt-14 grid gap-x-10 gap-y-12 md:grid-cols-3">
          {articles.map((a, i) => (
            <Reveal key={a.slug} delay={i * 0.06}>
              <article>
                <Link href={`/insights/${a.slug}`} className="group block">
                  <Figure
                    slot={articleImage[a.slug] ?? "boardroom"}
                    ratio="aspect-[16/10]"
                    muted
                    sizes="(min-width:768px) 32vw, 100vw"
                    className="rounded-[3px]"
                    imgClassName="transition-transform duration-[900ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.04]"
                  />
                  <div className="mt-6">
                    <Label tone="brass">{a.category}</Label>
                    <h3 className="t-sub mt-3.5 text-[22px] leading-snug text-ink group-hover:text-moss">
                      {a.title}
                    </h3>
                  </div>
                </Link>
                <p className="mt-3.5 text-[15.5px] leading-[1.65] text-graphite">{a.excerpt}</p>
                <div className="mt-5">
                  <Meta items={[formatDate(a.date), `${a.readMinutes} minute read`]} />
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
