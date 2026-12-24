import { Figure } from "@/components/ui/Figure";
import { Markdown } from "@/components/ui/Markdown";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { TeamMember } from "@/lib/cms/types";

/** Photo when there is one; otherwise a clean monogram tile rather than someone else's picture. */
function Portrait({ m, lead }: { m: TeamMember; lead?: boolean }) {
  if (m.photo) {
    return <Figure slot={lead ? "leadConsultant" : "team"} src={m.photo} ratio="aspect-[4/5]" light sizes={lead ? "(min-width:768px) 40vw, 100vw" : "25vw"} className="rounded-[2px]" />;
  }
  const initials = m.name.replace(/^(dr|engr|mr|mrs|ms|qs|arc)\.?\s+/i, "").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="flex aspect-[4/5] items-center justify-center rounded-[2px] bg-[linear-gradient(150deg,#2a241c,#15130f)]" role="img" aria-label={m.name}>
      <span className={`t-display text-brass ${lead ? "text-[96px]" : "text-[64px]"}`}>{initials}</span>
    </div>
  );
}

/** The founder and the wider team, as edited in Website › Team. Used on About and on /team. */
export function TeamSection({ team }: { team: TeamMember[] }) {
  const leaders = team.filter((m) => m.group === "Leadership");
  const others = team.filter((m) => m.group !== "Leadership");
  return (
      <section id="team" className="scroll-mt-24 bg-chalk py-24 md:py-32">
      <span id="leadership" className="block scroll-mt-24" aria-hidden />
        <div className="container-grid">
          <SectionHeading eyebrow="Meet the team" title="Chartered, certified, and on your project." />
          {leaders.map((m, i) => (
            <div key={m.id ?? m.name} className="mt-16 grid gap-12 md:grid-cols-12">
              <Reveal className={i % 2 ? "md:order-2 md:col-span-5 md:col-start-8" : "md:col-span-5"}>
                <Portrait m={m} lead />
              </Reveal>
              <Reveal delay={0.08} className={i % 2 ? "md:col-span-6" : "md:col-span-6 md:col-start-7"}>
                <p className="t-label text-brass">{m.title}</p>
                <h3 className="t-display mt-4 text-[clamp(38px,4.6vw,64px)] text-ink">{m.name}</h3>
                {m.bio && <Markdown source={m.bio} className="mt-8 space-y-5 text-[17px] leading-relaxed text-graphite" />}
                {m.credentials && m.credentials.length > 0 && (
                  <ul className="mt-9 flex flex-wrap gap-2">
                    {m.credentials.map((c) => (
                      <li key={c} className="rounded-full bg-limestone px-4 py-2 text-[13.5px] font-[600] text-ink">
                        {c}
                      </li>
                    ))}
                  </ul>
                )}
              </Reveal>
            </div>
          ))}

          {others.length > 0 && (
            <div className="mt-24 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((m, i) => (
                <Reveal key={m.id ?? m.name} delay={(i % 4) * 0.05}>
                  <Portrait m={m} />
                  <p className="t-title mt-5 text-[22px] text-ink">{m.name}</p>
                  <p className="mt-1 text-[14px] text-graphite">{m.title}</p>
                  {m.credentials && m.credentials.length > 0 && <p className="mt-2 text-[12.5px] font-[600] text-brass">{m.credentials.join(" · ")}</p>}
                  {m.bio && (
                    <details className="group mt-3">
                      <summary className="cursor-pointer list-none text-[13px] font-[600] text-ink underline decoration-brass underline-offset-4">Read profile</summary>
                      <Markdown source={m.bio} className="mt-3 space-y-3 text-[14px] leading-relaxed text-graphite" />
                    </details>
                  )}
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
  );
}
