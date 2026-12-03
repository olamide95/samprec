import { clientTypes, company } from "@/data/samprecData";
import { Label, Measure } from "@/components/ui/kit";

/**
 * The claim, stated plainly, immediately under the hero — then who it is made
 * to. A client list is information, so it is set as a schedule rather than as
 * a row of grey logos.
 */
export function Positioning() {
  return (
    <section className="bg-limestone pb-16 pt-20 md:pb-20 md:pt-28">
      <div className="container-grid">
        <div className="grid gap-x-14 gap-y-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="t-title text-[clamp(25px,2.9vw,40px)] text-ink">
              An indigenous Nigerian consultancy built for the whole of a capital project —
              from the first feasibility figure to the final account.
            </p>
          </div>
          <div className="md:col-span-5 md:pt-2">
            <p className="text-[16.5px] leading-[1.7] text-graphite">{company.about}</p>
            <p className="mt-5 text-[15px] text-graphite-light">{company.ownership}</p>
          </div>
        </div>

        <div className="mt-16">
          <Measure />
          <div className="grid gap-x-14 gap-y-5 pt-6 md:grid-cols-12">
            <Label className="md:col-span-3">Commissioned by</Label>
            <ul className="flex flex-wrap gap-x-10 gap-y-3 md:col-span-9">
              {clientTypes.map((c) => (
                <li
                  key={c}
                  className="text-[17px] text-ink"
                  style={{ fontVariationSettings: '"wdth" 94, "wght" 560' }}
                >
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
