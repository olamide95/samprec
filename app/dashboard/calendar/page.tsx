import { DashboardShell } from "@/components/dashboard/Shell";
import { Panel, Pill, Stat } from "@/components/dashboard/ui";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { commissionById, deadlines, longDate } from "@/data/dashboardData";

const monthLabel = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export default function CalendarDashboard() {
  const sorted = [...deadlines].sort((a, b) => a.date.localeCompare(b.date));

  const months = sorted.reduce<Record<string, typeof deadlines>>((acc, d) => {
    const key = monthLabel(d.date);
    (acc[key] ??= []).push(d);
    return acc;
  }, {});

  const thisWeek = sorted.filter((d) => d.date <= "2026-12-10");
  const valuationsDue = sorted.filter((d) => d.kind === "Valuation").length;

  return (
    <DashboardShell
      title="Calendar"
      lede="The practice diary: valuation dates, approval submissions, tender milestones and cohort starts, in the order they fall."
      actions={
        <>
          <MagneticButton href="/dashboard" variant="outline" size="sm">
            Back to overview
          </MagneticButton>
          <MagneticButton href="/dashboard/calendar" size="sm">
            Add a date
          </MagneticButton>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="This week" value={String(thisWeek.length)} sub="Items falling before 10 December" accent="warn" />
        <Stat label="Valuations due" value={String(valuationsDue)} sub="Interim certificates to be prepared" />
        <Stat label="Approvals in flight" value={String(sorted.filter((d) => d.kind === "Approval").length)} sub="With the FCT authorities" accent="info" />
        <Stat label="Cohorts opening" value={String(sorted.filter((d) => d.kind === "Cohort").length)} sub="January intakes at Jabi" accent="ok" />
      </div>

      <div className="mt-4 space-y-4">
        {Object.entries(months).map(([month, items]) => (
          <Panel key={month} title={month} flush>
            <ol>
              {items.map((d) => {
                const c = d.commission ? commissionById(d.commission) : undefined;
                return (
                  <li
                    key={d.id}
                    className="grid grid-cols-[88px_1fr_auto] items-start gap-4 border-b border-rule px-5 py-4 last:border-b-0 md:grid-cols-[120px_1fr_200px_auto]"
                  >
                    <span className="t-figure pt-0.5 text-[12.5px] text-brass">{longDate(d.date)}</span>
                    <span className="min-w-0">
                      <span className="block text-[14px] text-ink" style={{ fontVariationSettings: '"wdth" 98, "wght" 560' }}>
                        {d.title}
                      </span>
                      {c && (
                        <span className="mt-1 block text-[12.5px] text-graphite-light">
                          {c.title} — {c.client}
                        </span>
                      )}
                    </span>
                    <span className="hidden text-[13px] text-graphite md:block">{d.owner}</span>
                    <Pill>{d.kind}</Pill>
                  </li>
                );
              })}
            </ol>
          </Panel>
        ))}
      </div>
    </DashboardShell>
  );
}
