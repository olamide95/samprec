import Link from "next/link";
import { Figure } from "@/components/ui/Figure";
import { Reveal } from "@/components/ui/Reveal";
import { Label } from "@/components/ui/kit";
import { formatDate } from "@/data/samprecData";
import { imagery, type ImageKey } from "@/data/imagery";
import type { Article } from "@/lib/cms/types";

export function InsightsPreview({ articles }: { articles: Article[] }) {
  if (!articles.length) return null;
  const [lead, ...rest] = articles.slice(0, 3);
  const key = (a: Article) => (a.imageKey && a.imageKey in imagery ? a.imageKey : "boardroom") as ImageKey;

  return (
    <section className="bg-chalk py-24 md:py-32">
      <div className="container-grid">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Label tone="brass">Insights</Label>
            <h2 className="t-title mt-5 max-w-[18ch] text-[clamp(34px,4.4vw,64px)] text-ink">
              Notes from the <em className="text-brass">cost desk.</em>
            </h2>
          </div>
          <Link href="/insights" className="link-rule self-start text-[15px] text-ink md:self-auto">
            All insights
          </Link>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <Link href={`/insights/${lead.slug}`} className="group block">
              <Figure
                slot={key(lead)}
                src={lead.cover}
                ratio="aspect-[16/10]"
                sizes="(min-width:1024px) 55vw, 100vw"
                className="rounded-[2px]"
                imgClassName="transition-transform duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
              />
              <p className="mt-6 text-[13px] text-graphite">
                <span className="font-[600] text-brass">{lead.category}</span> · {formatDate(lead.date)} · {lead.readMinutes} min read
              </p>
              <h3 className="t-title mt-3 text-[clamp(26px,2.6vw,38px)] text-ink transition-colors group-hover:text-brass">{lead.title}</h3>
              <p className="mt-4 max-w-[60ch] text-[16px] leading-relaxed text-graphite">{lead.excerpt}</p>
            </Link>
          </Reveal>
          <div className="flex flex-col gap-10 lg:col-span-5">
            {rest.map((a, i) => (
              <Reveal key={a.slug} delay={0.08 * (i + 1)}>
                <Link href={`/insights/${a.slug}`} className="group grid grid-cols-[140px_1fr] gap-6 sm:grid-cols-[180px_1fr]">
                  <Figure
                    slot={key(a)}
                    src={a.cover}
                    ratio="aspect-square"
                    sizes="180px"
                    className="rounded-[2px]"
                    imgClassName="transition-transform duration-[1200ms] group-hover:scale-[1.06]"
                  />
                  <div>
                    <p className="text-[12.5px] text-graphite">
                      <span className="font-[600] text-brass">{a.category}</span> · {a.readMinutes} min
                    </p>
                    <h3 className="t-title mt-2 text-[21px] leading-snug text-ink transition-colors group-hover:text-brass">{a.title}</h3>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
