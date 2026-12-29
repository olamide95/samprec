import { PillarNav } from "@/components/layout/PillarNav";
import { pillarSections } from "@/data/samprecData";

export default function DigitalsLayout({ children }: { children: React.ReactNode }) {
  const d = pillarSections.digitals;
  return (
    <div className="bg-ink">
      <PillarNav theme="digitals" brand={d.brand} links={d.links} cta={d.cta} />
      {children}
    </div>
  );
}
