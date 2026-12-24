import Image from "next/image";
import { Figure } from "@/components/ui/Figure";
import { Reveal } from "@/components/ui/Reveal";
import { Label } from "@/components/ui/kit";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { affiliations } from "./TrustStrip";
import type { TeamMember } from "@/lib/cms/types";

const credentialLogo: Record<string, string> = {
  MRICS: "/brand/affiliations/rics.png",
  MNIQS: "/brand/affiliations/niqs.png",
  FNIQS: "/brand/affiliations/niqs.png",
  PMP: "/brand/affiliations/pmi.png",
  "LEED GA": "/brand/affiliations/usgbc.png",
  "LEED Green Associate": "/brand/affiliations/usgbc.png",
  RQS: "/brand/affiliations/qsrbn.png",
};

export function LeaderSpotlight({ leader }: { leader?: TeamMember }) {
  if (!leader) return null;
  const firstPara = (leader.bio ?? "").split(/\n\n+/)[0];
  return (
    <section className="bg-chalk py-24 md:py-32">
      <div className="container-grid grid items-center gap-14 md:grid-cols-12">
        <Reveal className="md:col-span-5">
          <div className="relative">
            <Figure
              slot="leadConsultant"
              src={leader.photo}
              ratio="aspect-[4/5]"
              light
              sizes="(min-width:768px) 40vw, 100vw"
              className="rounded-[2px]"
            />
            <div className="absolute -bottom-6 -right-4 hidden rounded-[2px] bg-ink px-6 py-5 text-white shadow-[0_30px_60px_-30px_rgba(0,0,0,.5)] md:block">
              <p className="t-label text-brass-bright">Credentials</p>
              <p className="mt-2 text-[15px] font-[600]">{(leader.credentials ?? []).join(" · ")}</p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="md:col-span-6 md:col-start-7">
          <Label tone="brass">Leadership</Label>
          <h2 className="t-display mt-5 text-[clamp(40px,5vw,76px)] text-ink">{leader.name}</h2>
          <p className="mt-3 text-[17px] text-graphite">{leader.title}</p>
          <p className="t-lede mt-8 max-w-[52ch] text-graphite">{firstPara}</p>
          <ul className="mt-10 flex flex-wrap gap-5">
            {(leader.credentials ?? []).map((c) => {
              const logo = credentialLogo[c];
              const body = affiliations.find((a) => logo && a.logo === logo);
              return (
                <li key={c} className="flex items-center gap-3 rounded-full border border-rule py-1.5 pl-1.5 pr-4" title={body?.name}>
                  {logo ? (
                    <Image src={logo} alt="" width={32} height={32} className="size-8 rounded-full object-contain" />
                  ) : (
                    <span className="size-8 rounded-full bg-limestone" />
                  )}
                  <span className="text-[13.5px] font-[600] text-ink">{c}</span>
                </li>
              );
            })}
          </ul>
          <MagneticButton href="/team" variant="outline" className="mt-10">
            Meet the team
          </MagneticButton>
        </Reveal>
      </div>
    </section>
  );
}
