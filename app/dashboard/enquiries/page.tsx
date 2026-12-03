import { DashboardShell } from "@/components/dashboard/Shell";
import { BarRows, Panel, Pill, Stat, Table, Td, Th } from "@/components/dashboard/ui";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { enquiries, longDate, nairaShort } from "@/data/dashboardData";

const stages = ["New", "Qualifying", "Proposal sent", "Won", "Closed"] as const;

export default function EnquiriesPage() {
  const pipelineValue = enquiries
    .filter((e) => e.status !== "Closed" && e.status !== "Won")
    .reduce((t, e) => t + (e.value ?? 0), 0);
  const wonValue = enquiries.filter((e) => e.status === "Won").reduce((t, e) => t + (e.value ?? 0), 0);

  const byPractice = ["Consultants", "Digitals", "Academy"].map((p) => ({
    label: p,
    value: enquiries.filter((e) => e.practice === p).length,
    note: `${enquiries.filter((e) => e.practice === p).length} enquiries`,
  }));

  return (
    <DashboardShell
      title="Enquiries"
      lede="Everything that arrives through the website, the WhatsApp line and the office — qualified, owned and tracked to a decision."
      actions={
        <>
          <MagneticButton href="/dashboard/enquiries" variant="outline" size="sm">
            Assign owners
          </MagneticButton>
          <MagneticButton href="/dashboard/enquiries" size="sm">
            Log an enquiry
          </MagneticButton>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Open enquiries" value={String(enquiries.filter((e) => e.status !== "Closed" && e.status !== "Won").length)} sub="Across the three practices" />
        <Stat label="Unqualified pipeline" value={nairaShort(pipelineValue)} sub="Estimated fee value, unweighted" accent="info" />
        <Stat label="Won this quarter" value={nairaShort(wonValue)} sub="Two instructions confirmed" accent="ok" />
        <Stat label="Oldest unanswered" value="2 days" sub="Nile Capital Partners — cost plan" accent="warn" />
      </div>

      <div className="mt-4 space-y-4">
        <Panel title="Inbox" flush>
          <Table minWidth={940}>
            <thead>
              <tr>
                <Th>Ref</Th>
                <Th>Enquiry</Th>
                <Th>Practice</Th>
                <Th>Received</Th>
                <Th>Owner</Th>
                <Th align="right">Value</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((e) => (
                <tr key={e.id} className="transition-colors hover:bg-limestone">
                  <Td mono>{e.id}</Td>
                  <Td strong>
                    {e.subject}
                    <span className="mt-1 block text-[12px] text-graphite-light">
                      {e.name} — {e.organisation}
                    </span>
                  </Td>
                  <Td>{e.practice}</Td>
                  <Td mono>{longDate(e.received)}</Td>
                  <Td>{e.owner}</Td>
                  <Td align="right" mono>
                    {e.value ? nairaShort(e.value) : "—"}
                  </Td>
                  <Td>
                    <Pill>{e.status}</Pill>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>

        <div className="grid gap-4 md:grid-cols-2">
          <Panel title="By practice">
            <BarRows rows={byPractice} />
          </Panel>
          <Panel title="Stage board">
            <ul className="space-y-2.5">
              {stages.map((s) => {
                const items = enquiries.filter((e) => e.status === s);
                return (
                  <li key={s} className="flex items-center justify-between gap-3 border-b border-rule pb-2.5 last:border-b-0">
                    <Pill>{s}</Pill>
                    <span className="t-figure text-[13px] text-ink">{items.length}</span>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>
    </DashboardShell>
  );
}
