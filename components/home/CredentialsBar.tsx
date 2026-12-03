import Link from "next/link";
import { leader, differentiators } from "@/data/samprecData";
import { Figure } from "@/components/ui/Figure";
import { Reveal } from "@/components/ui/Reveal";
import { Label, Measure } from "@/components/ui/kit";

/**
 * Credentials are the product in a consultancy, so they are set as evidence:
 * a face, four letters that mean something, and what each one certifies.
 */
export function CredentialsBar() {
  return (
    <section className="bg-pine py-20 text-white md:py-28">
      <div className="container-grid">
        <div className="grid gap-x-14 gap-y-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <Figure
              slot="leadConsultant"
              ratio="aspect-[4/5]"
              tone="shade"
              muted
              sizes="(min-width:1024px) 40vw, 100vw"
              className="rounded-[3px]"
            >
              <div className="absolute inset-x-0 bottom-0 p-7">
                <p className="t-sub text-[26px] text-white">{leader.name}</p>
                <p className="mt-1.5 text-[15px] text-white/60">{leader.title}</p>
              </div>
            </Figure>
          </Reveal>

          <div className="lg:col-span-7 lg:pt-4">
            <Label tone="brass">Accountable to recognised standards</Label>
            <h2 className="t-title mt-5 text-[clamp(27px,3.4vw,46px)] text-white">
              Chartered in Nigeria and internationally, on the same desk.
            </h2>

            <dl className="mt-10 grid gap-x-10 sm:grid-cols-2">
              {leader.credentials.map((c, i) => (
                <Reveal key={c.code} delay={i * 0.05}>
                  <div className="border-t border-white/12 py-5">
                    <dt className="t-figure text-[21px] text-brass-bright">{c.code}</dt>
                    <dd className="mt-2 text-[14px] leading-snug text-white/60">{c.label}</dd>
                  </div>
                </Reveal>
              ))}
            </dl>

            <div className="mt-10">
              <Measure dark />
              <ul className="grid gap-x-10 gap-y-4 pt-6 sm:grid-cols-2">
                {differentiators.map((d) => (
                  <li key={d.title} className="flex gap-3.5">
                    <span aria-hidden className="mt-[11px] h-px w-5 shrink-0 bg-brass" />
                    <span>
                      <span className="block text-[15.5px] text-white" style={{ fontVariationSettings: '"wdth" 98, "wght" 580' }}>
                        {d.title}
                      </span>
                      <span className="mt-1 block text-[14px] leading-snug text-white/55">
                        {d.text}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <Link href="/about#leadership" className="link-rule mt-9 inline-block text-[15px] text-brass-bright">
              Read the leadership profile
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
