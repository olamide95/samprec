import { DashboardShell } from "@/components/dashboard/Shell";
import { Bar, BarRows, Panel, Pill, Ring, Stat, Table, Td, Th } from "@/components/dashboard/ui";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { cohorts, longDate, naira, nairaShort, portfolio } from "@/data/dashboardData";

export default function AcademyDashboard() {
  const sorted = [...cohorts].sort((a, b) => a.start.localeCompare(b.start));
  const fill = Math.round((portfolio.academyEnrolled / portfolio.academySeats) * 100);
  const running = cohorts.filter((c) => c.status === "Running").length;

  const byMode = ["Classroom (Jabi)", "Virtual", "Blended"].map((m) => ({
    label: m,
    value: cohorts.filter((c) => c.mode === m).reduce((t, c) => t + c.enrolled, 0),
    note: `${cohorts.filter((c) => c.mode === m).reduce((t, c) => t + c.enrolled, 0)} learners`,
  }));

  const byInstructor = Object.entries(
    cohorts.reduce<Record<string, number>>((acc, c) => {
      acc[c.instructor] = (acc[c.instructor] ?? 0) + c.enrolled;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({ label, value, note: `${value}` }));

  return (
    <DashboardShell
      title="Samprec Academy"
      lede="Cohorts, seats and booked revenue for the training practice at the Jabi centre and online."
      actions={
        <>
          <MagneticButton href="/academy/schedule" variant="outline" size="sm">
            Public schedule
          </MagneticButton>
          <MagneticButton href="/dashboard/academy" size="sm">
            Open a cohort
          </MagneticButton>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Booked revenue" value={nairaShort(portfolio.academyRevenue)} sub="Confirmed enrolments across all cohorts" />
        <Stat label="Learners enrolled" value={String(portfolio.academyEnrolled)} sub={`Of ${portfolio.academySeats} seats offered`} />
        <Stat label="Cohorts running" value={String(running)} sub={`${cohorts.length - running} scheduled or open`} accent="info" />
        <Stat label="Seats unsold" value={String(portfolio.academySeats - portfolio.academyEnrolled)} sub="Marketing push on the March intakes" accent="warn" />
      </div>

      <div className="mt-4 space-y-4">
        <Panel title="Cohort register" flush>
          <Table minWidth={880}>
            <thead>
              <tr>
                <Th>Code</Th>
                <Th>Programme</Th>
                <Th>Starts</Th>
                <Th>Mode</Th>
                <Th>Fill</Th>
                <Th align="right">Fee</Th>
                <Th align="right">Booked</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-limestone">
                  <Td mono>{c.code}</Td>
                  <Td strong>
                    {c.course}
                    <span className="mt-1 block text-[12px] text-graphite-light">{c.instructor}</span>
                  </Td>
                  <Td mono>{longDate(c.start)}</Td>
                  <Td>{c.mode}</Td>
                  <Td>
                    <span className="flex items-center gap-2.5">
                      <span className="w-16">
                        <Bar
                          value={c.enrolled}
                          max={c.seats}
                          tone={c.enrolled / c.seats > 0.85 ? "ok" : c.enrolled / c.seats < 0.4 ? "warn" : "ink"}
                        />
                      </span>
                      <span className="t-figure text-[12px] text-graphite">
                        {c.enrolled}/{c.seats}
                      </span>
                    </span>
                  </Td>
                  <Td align="right" mono>
                    {naira(c.feeNaira)}
                  </Td>
                  <Td align="right" mono strong>
                    {nairaShort(c.enrolled * c.feeNaira)}
                  </Td>
                  <Td>
                    <Pill>{c.status}</Pill>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>

        <div className="grid gap-4 md:grid-cols-3">
          <Panel title="Capacity">
            <Ring pct={fill} label="Seats taken" caption="Across every scheduled and running cohort." />
          </Panel>
          <Panel title="Learners by mode">
            <BarRows rows={byMode} />
          </Panel>
          <Panel title="Learners by instructor">
            <BarRows rows={byInstructor} tone="brass" />
          </Panel>
        </div>
      </div>
    </DashboardShell>
  );
}
