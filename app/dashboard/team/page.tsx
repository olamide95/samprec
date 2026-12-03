import { DashboardShell } from "@/components/dashboard/Shell";
import { Bar, BarRows, Panel, Stat, Table, Td, Th } from "@/components/dashboard/ui";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { commissions, portfolio, team } from "@/data/dashboardData";

export default function TeamDashboard() {
  const sorted = [...team].sort((a, b) => b.utilisation - a.utilisation);

  const byDiscipline = Object.entries(
    team.reduce<Record<string, number>>((acc, m) => {
      acc[m.discipline] = (acc[m.discipline] ?? 0) + 1;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({ label, value, note: `${value}` }));

  const stretched = team.filter((m) => m.utilisation >= 90);

  return (
    <DashboardShell
      title="Team"
      lede="Who is carrying what. Utilisation is measured against chargeable hours booked to live commissions."
      actions={
        <>
          <MagneticButton href="/dashboard/calendar" variant="outline" size="sm">
            Resource plan
          </MagneticButton>
          <MagneticButton href="/dashboard/team" size="sm">
            Add a person
          </MagneticButton>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="People" value={String(team.length)} sub="Across the Utako and Jabi offices" />
        <Stat label="Average utilisation" value={`${portfolio.avgUtilisation}%`} sub="Target band is 75–85%" accent={portfolio.avgUtilisation > 85 ? "warn" : "ok"} />
        <Stat label="Over 90%" value={String(stretched.length)} sub="Rebalance before the January intakes" accent="risk" />
        <Stat label="Commissions per head" value={(commissions.length / team.filter((t) => t.commissions > 0).length).toFixed(1)} sub="Among fee-earning staff" />
      </div>

      <div className="mt-4 space-y-4">
        <Panel title="Practice roster" flush>
          <Table minWidth={760}>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Role</Th>
                <Th>Discipline</Th>
                <Th>Office</Th>
                <Th align="right">Commissions</Th>
                <Th>Utilisation</Th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((m) => (
                <tr key={m.id} className="transition-colors hover:bg-limestone">
                  <Td strong>{m.name}</Td>
                  <Td>{m.role}</Td>
                  <Td>{m.discipline}</Td>
                  <Td>{m.office}</Td>
                  <Td align="right" mono>
                    {m.commissions || "—"}
                  </Td>
                  <Td>
                    <span className="flex items-center gap-2.5">
                      <span className="w-24">
                        <Bar
                          value={m.utilisation}
                          tone={m.utilisation >= 90 ? "risk" : m.utilisation >= 75 ? "ok" : "warn"}
                        />
                      </span>
                      <span className="t-figure text-[12px] text-graphite">{m.utilisation}%</span>
                    </span>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>

        <div className="grid gap-4 md:grid-cols-2">
          <Panel title="Headcount by discipline">
            <BarRows rows={byDiscipline} />
          </Panel>
          <Panel title="Where the pressure is">
            <ul className="space-y-4">
              {stretched.map((m) => (
                <li key={m.id} className="border-b border-rule pb-4 last:border-b-0 last:pb-0">
                  <p className="text-[14px] text-ink" style={{ fontVariationSettings: '"wdth" 98, "wght" 580' }}>
                    {m.name}
                  </p>
                  <p className="mt-1 text-[12.5px] text-graphite-light">
                    {m.utilisation}% on {m.commissions} commissions — {m.role}
                  </p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </DashboardShell>
  );
}
