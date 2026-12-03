import { DashboardShell } from "@/components/dashboard/Shell";
import { BarRows, Panel, Pill, Stat, Table, Td, Th } from "@/components/dashboard/ui";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { commissionById, longDate, naira, nairaShort, valuations } from "@/data/dashboardData";

export default function ValuationsPage() {
  const sorted = [...valuations].sort((a, b) => b.issued.localeCompare(a.issued));
  const sum = (s: string) =>
    valuations.filter((v) => v.status === s).reduce((t, v) => t + v.netDue, 0);

  const byStatus = ["Draft", "Issued", "Certified", "Paid", "Overdue"].map((s) => ({
    label: s,
    value: sum(s),
    note: sum(s) ? nairaShort(sum(s)) : "—",
  }));

  const retention = valuations.reduce((t, v) => t + v.retention, 0);

  return (
    <DashboardShell
      title="Valuations & certificates"
      lede="Interim certificates across the portfolio — what has been valued, what has been certified, and what the client still owes."
      actions={
        <>
          <MagneticButton href="/dashboard/valuations" variant="outline" size="sm">
            Chase overdue
          </MagneticButton>
          <MagneticButton href="/dashboard/valuations" size="sm">
            Raise certificate
          </MagneticButton>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Certified this cycle" value={nairaShort(sum("Certified"))} sub="Awaiting client payment run" />
        <Stat label="Issued, not yet certified" value={nairaShort(sum("Issued"))} sub="With the client's QS for agreement" accent="info" />
        <Stat label="Past due" value={nairaShort(sum("Overdue"))} sub="Beyond the 28-day payment period" accent="risk" />
        <Stat label="Retention held" value={nairaShort(retention)} sub="Released in two moieties at completion" accent="warn" />
      </div>

      <div className="mt-4 space-y-4">
        <Panel title="Certificate register" flush>
          <Table minWidth={960}>
            <thead>
              <tr>
                <Th>Certificate</Th>
                <Th>Commission</Th>
                <Th>Period</Th>
                <Th align="right">Gross</Th>
                <Th align="right">Retention</Th>
                <Th align="right">Net due</Th>
                <Th>Payment due</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((v) => {
                const c = commissionById(v.commissionId);
                return (
                  <tr key={v.id} className="transition-colors hover:bg-limestone">
                    <Td mono strong>
                      {v.id}
                    </Td>
                    <Td>
                      {c?.title ?? v.commissionId}
                      <span className="mt-1 block text-[12px] text-graphite-light">{c?.client}</span>
                    </Td>
                    <Td mono>{v.period}</Td>
                    <Td align="right" mono>
                      {naira(v.gross)}
                    </Td>
                    <Td align="right" mono>
                      {naira(v.retention)}
                    </Td>
                    <Td align="right" mono strong>
                      {naira(v.netDue)}
                    </Td>
                    <Td mono>{longDate(v.due)}</Td>
                    <Td>
                      <Pill>{v.status}</Pill>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Panel>

        <div className="grid gap-4 md:grid-cols-2">
          <Panel title="Net due by status">
            <BarRows rows={byStatus} format={nairaShort} />
          </Panel>
          <Panel title="Payment discipline">
            <p className="text-[13.5px] leading-relaxed text-graphite">
              Two certificates on The Address Hotel and Guzape Terraces are beyond the 28-day
              period. Both clients were sent a reminder on the standard template; escalate to the
              lead consultant if unpaid by Friday.
            </p>
            <div className="mt-5 border-t border-rule pt-4">
              <p className="text-[12.5px] text-graphite-light">Average days to payment</p>
              <p className="t-figure mt-2 text-[24px] text-ink">34 days</p>
              <p className="mt-1.5 text-[12.5px] text-graphite-light">Against a 28-day contract period</p>
            </div>
          </Panel>
        </div>
      </div>
    </DashboardShell>
  );
}
