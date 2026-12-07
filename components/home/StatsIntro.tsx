import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { MagneticButton } from "@/components/ui/MagneticButton";
import type { Stat } from "@/lib/cms/types";

export function StatsIntro({ stats }: { stats: Stat[] }) {
  return (
    <section className="bg-limestone py-24 md:py-32">
      <div className="container-grid">
        <div className="grid gap-12 md:grid-cols-12">
          <Reveal className="md:col-span-8">
            <p className="t-title text-[clamp(28px,3.3vw,48px)] text-ink">
              An indigenous Nigerian practice that stays with a capital project from the{" "}
              <em className="text-brass">first feasibility figure</em> to the final account.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col justify-end gap-6 md:col-span-4">
            <p className="text-[16px] leading-relaxed text-graphite">
              Quantity surveying, project management, M&amp;E cost control and PPP advisory — with
              software and training from the same desk.
            </p>
            <MagneticButton href="/about" variant="outline" className="self-start">
              About the firm
            </MagneticButton>
          </Reveal>
        </div>

        <dl className="mt-20 grid grid-cols-2 border-t border-rule md:grid-cols-4">
          {stats.slice(0, 4).map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06} className="border-b border-rule py-8 pr-6 md:border-b-0 md:border-r md:pl-8 md:first:pl-0 md:last:border-r-0">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <CountUp value={s.value} className="t-num block text-[clamp(52px,6vw,88px)] text-ink" />
                <span className="mt-4 block max-w-[24ch] text-[14px] leading-snug text-graphite">{s.label}</span>
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
