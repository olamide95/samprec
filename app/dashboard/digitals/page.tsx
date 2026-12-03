import { DashboardShell } from "@/components/dashboard/Shell";
import { Bar, BarRows, Panel, Pill, Stat, Table, Td, Th } from "@/components/dashboard/ui";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { deals, longDate, nairaShort, portfolio } from "@/data/dashboardData";

const stageOrder = ["Discovery", "Scoping", "Proposal", "Negotiation", "Delivery"] as const;

export default function DigitalsDashboard() {
  const sorted = [...deals].sort((a, b) => b.value - a.value);

  const bySolution = Object.entries(
    deals.reduce<Record<string, number>>((acc, d) => {
      acc[d.solution] = (acc[d.solution] ?? 0) + d.value;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({ label, value, note: nairaShort(value) }));

  const byStage = stageOrder.map((s) => ({
    label: s,
    value: deals.filter((d) => d.stage === s).reduce((t, d) => t + d.value, 0),
    note: `${deals.filter((d) => d.stage === s).length} · ${nairaShort(
      deals.filter((d) => d.stage === s).reduce((t, d) => t + d.value, 0),
    )}`,
  }));

  return (
    <DashboardShell
      title="Samprec Digitals"
      lede="The technology practice: deals in play, what each is worth, and the next thing that has to happen on it."
      actions={
        <>
          <MagneticButton href="/digitals/demos" variant="outline" size="sm">
            Live demos
          </MagneticButton>
          <MagneticButton href="/dashboard/digitals" size="sm">
            Add a deal
          </MagneticButton>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Pipeline" value={nairaShort(portfolio.digitalsPipeline)} sub={`${deals.length} opportunities in play`} />
        <Stat label="Weighted" value={nairaShort(portfolio.digitalsWeighted)} sub="By stated probability of award" accent="info" />
        <Stat label="In delivery" value={nairaShort(deals.filter((d) => d.stage === "Delivery").reduce((t, d) => t + d.value, 0))} sub="Contracted and being built" accent="ok" />
        <Stat label="Actions this week" value={String(deals.filter((d) => d.nextDate <= "2026-12-12").length)} sub="Meetings, demos and submissions due" accent="warn" />
      </div>

      <div className="mt-4 space-y-4">
        <Panel title="Pipeline" flush>
          <Table minWidth={900}>
            <thead>
              <tr>
                <Th>Ref</Th>
                <Th>Client</Th>
                <Th>Solution</Th>
                <Th align="right">Value</Th>
                <Th>Probability</Th>
                <Th>Next step</Th>
                <Th>Stage</Th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((d) => (
                <tr key={d.id} className="transition-colors hover:bg-limestone">
                  <Td mono>{d.id}</Td>
                  <Td strong>
                    {d.client}
                    <span className="mt-1 block text-[12px] text-graphite-light">{d.owner}</span>
                  </Td>
                  <Td>{d.solution}</Td>
                  <Td align="right" mono strong>
                    {nairaShort(d.value)}
                  </Td>
                  <Td>
                    <span className="flex items-center gap-2.5">
                      <span className="w-14">
                        <Bar value={d.probability} tone={d.probability >= 70 ? "ok" : d.probability >= 40 ? "ink" : "warn"} />
                      </span>
                      <span className="t-figure text-[12px] text-graphite">{d.probability}%</span>
                    </span>
                  </Td>
                  <Td>
                    {d.nextStep}
                    <span className="t-figure mt-1 block text-[12px] text-brass">{longDate(d.nextDate)}</span>
                  </Td>
                  <Td>
                    <Pill>{d.stage}</Pill>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>

        <div className="grid gap-4 md:grid-cols-2">
          <Panel title="Value by stage">
            <BarRows rows={byStage} />
          </Panel>
          <Panel title="Value by solution">
            <BarRows rows={bySolution} tone="brass" />
          </Panel>
        </div>
      </div>
    </DashboardShell>
  );
}
