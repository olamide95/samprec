import { MagneticButton } from "@/components/ui/MagneticButton";
import { Figure } from "@/components/ui/Figure";
import { Label } from "@/components/ui/kit";
import { company, offices, telHref } from "@/data/samprecData";

/**
 * The closing invitation. A photograph, a single question, and the two things
 * a client can do next — nothing else competing for the decision.
 */
export function EngageCta() {
  return (
    <section className="relative isolate bg-ink">
      <Figure
        slot="ctaInfra"
        tone="deep"
        muted
        sizes="100vw"
        className="absolute inset-0 size-full"
      />
      <div className="container-grid relative grid gap-x-14 gap-y-12 py-24 md:grid-cols-12 md:py-32">
        <div className="md:col-span-7">
          <Label tone="brass">Start a conversation</Label>
          <h2 className="t-display mt-6 text-[clamp(34px,5.6vw,72px)] text-white">
            Have a capital project on the drawing board?
          </h2>
          <p className="t-lede mt-7 max-w-[46ch] text-white/70">
            Tell us the site, the brief and the budget you are working to. We will come back with a
            scope, a team and a programme — not a brochure.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <MagneticButton href="/contact#proposal" variant="brass">
              Request a proposal
            </MagneticButton>
            <MagneticButton href="/contact" variant="ghost-light">
              Contact the practice
            </MagneticButton>
          </div>
        </div>

        <div className="md:col-span-5 md:pt-14">
          <ul className="space-y-7">
            {offices.map((o) => (
              <li key={o.id} className="border-t border-white/15 pt-5">
                <p className="t-sub text-[17px] text-white">{o.name}</p>
                <p className="mt-2 max-w-[34ch] text-[14.5px] leading-snug text-white/60">
                  {o.address}
                </p>
                <p className="mt-2.5 flex flex-wrap gap-x-5">
                  {o.phones.map((ph) => (
                    <a
                      key={ph}
                      href={telHref(ph)}
                      className="t-figure text-[13.5px] text-brass-bright hover:text-white"
                    >
                      {ph}
                    </a>
                  ))}
                </p>
              </li>
            ))}
            <li className="border-t border-white/15 pt-5">
              <p className="text-[14.5px] text-white/60">{company.hours}</p>
              <a
                href={`mailto:${company.primaryEmail}`}
                className="mt-2 inline-block text-[14.5px] text-white hover:text-brass-bright"
              >
                {company.primaryEmail}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
