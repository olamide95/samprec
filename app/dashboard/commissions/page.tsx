import { DashboardShell } from "@/components/dashboard/Shell";
import { Bar, BarRows, Panel, Pill, Stat, Table, Td, Th } from "@/components/dashboard/ui";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { commissions, longDate, nairaShort, portfolio, stageDistribution } from "@/data/dashboardData";

export default function CommissionsPage() {
  const sorted = [...commissions].sort((a, b) => b.contractSum - a.contractSum);
  const byLead = Object.entries(
    commissions.reduce<Record<string, number>>((acc, c) => {
      acc[c.lead] = (acc[c.lead] ?? 0) + c.contractSum;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  return (
    <DashboardShell
      title="Commissions"
      lede="The live register. Every engagement the practice is accountable for, with the cost position and the next action against each one."
      actions={
        <>
          <MagneticButton href="/dashboard/valuations" variant="outline" size="sm">
            Export register
          </MagneticButton>
          <MagneticButton href="/dashboard/commissions" size="sm">
            New commission
          </MagneticButton>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Register value"
          value={nairaShort(portfolio.contractValue)}
          sub="Contract sums plus approved variations"
        />
        <Stat
          label="Certified"
          value={nairaShort(portfolio.certified)}
          sub={`${Math.round((portfolio.certified / portfolio.contractValue) * 100)}% of register value`}
        />
        <Stat
          label="Active"
          value={String(portfolio.active)}
          sub={`${commissions.length - portfolio.active} closed or in final account`}
        />
        <Stat
          label="Flagged"
          value={String(portfolio.atRisk)}
          sub="Watch or at-risk, reviewed weekly"
          accent="warn"
        />
      </div>

      <div className="mt-4 space-y-4">
        <Panel title="Register" flush>
          <Table minWidth={1040}>
            <thead>
              <tr>
                <Th>Ref</Th>
                <Th>Commission</Th>
                <Th>Stage</Th>
                <Th align="right">Contract sum</Th>
                <Th align="right">Certified</Th>
                <Th align="right">Variations</Th>
                <Th>Progress</Th>
                <Th>Next valuation</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-limestone">
                  <Td mono>{c.id}</Td>
                  <Td strong>
                    {c.title}
                    <span className="mt-1 block text-[12px] text-graphite-light">
                      {c.client} — {c.city} — {c.lead}
                    </span>
                  </Td>
                  <Td>{c.stage}</Td>
                  <Td align="right" mono>
                    {nairaShort(c.contractSum)}
                  </Td>
                  <Td align="right" mono>
                    {c.certified ? nairaShort(c.certified) : "—"}
                  </Td>
                  <Td align="right" mono>
                    {c.variations ? nairaShort(c.variations) : "—"}
                  </Td>
                  <Td>
                    <span className="flex items-center gap-2.5">
                      <span className="w-20">
                        <Bar
                          value={c.progressPct}
                          tone={c.status === "At risk" ? "risk" : c.status === "Watch" ? "warn" : "ink"}
                        />
                      </span>
                      <span className="t-figure text-[12px] text-graphite">{c.progressPct}%</span>
                    </span>
                  </Td>
                  <Td mono>{longDate(c.nextValuation)}</Td>
                  <Td>
                    <Pill>{c.status}</Pill>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>

        <div className="grid gap-4 md:grid-cols-2">
          <Panel title="By stage">
            <BarRows
              rows={stageDistribution.map((s) => ({
                label: s.stage,
                value: s.count,
                note: `${s.count}`,
              }))}
            />
          </Panel>
          <Panel title="Value by lead consultant">
            <BarRows
              rows={byLead.map(([lead, value]) => ({
                label: lead,
                value,
                note: nairaShort(value),
              }))}
              tone="brass"
            />
          </Panel>
        </div>
      </div>
    </DashboardShell>
  );
}
