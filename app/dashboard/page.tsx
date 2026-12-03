import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/Shell";
import { AreaChart, BarRows, Panel, Pill, Ring, Stat, Table, Td, Th, Bar } from "@/components/dashboard/ui";
import { MagneticButton } from "@/components/ui/MagneticButton";
import {
  cashflow,
  commissions,
  deadlines,
  enquiries,
  nairaShort,
  portfolio,
  shortDate,
  stageDistribution,
} from "@/data/dashboardData";

export default function DashboardOverview() {
  const watch = commissions
    .filter((c) => c.status === "At risk" || c.status === "Watch")
    .sort((a, b) => b.contractSum - a.contractSum);

  const upcoming = [...deadlines].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
  const latest = enquiries.slice(0, 5);
  const seatFill = Math.round((portfolio.academyEnrolled / portfolio.academySeats) * 100);

  return (
    <DashboardShell
      title="Practice overview"
      lede="Everything the firm is carrying this month — commissions, money certified, people and the two business lines — on one screen."
      actions={
        <>
          <MagneticButton href="/dashboard/valuations" variant="outline" size="sm">
            Valuation run
          </MagneticButton>
          <MagneticButton href="/dashboard/commissions" size="sm">
            New commission
          </MagneticButton>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Portfolio under management"
          value={nairaShort(portfolio.contractValue)}
          sub={`${portfolio.active} active commissions, ${commissions.length} on the register`}
          trend={{ dir: "up", text: "8.4%" }}
        />
        <Stat
          label="Certified to date"
          value={nairaShort(portfolio.certified)}
          sub={`${Math.round((portfolio.certified / portfolio.contractValue) * 100)}% of portfolio value`}
          trend={{ dir: "up", text: "₦821m in Nov" }}
        />
        <Stat
          label="Fee income (contracted)"
          value={nairaShort(portfolio.feeIncome)}
          sub="Across all live commissions at agreed fee bases"
          trend={{ dir: "up", text: "3 new this quarter" }}
        />
        <Stat
          label="Past due from clients"
          value={nairaShort(portfolio.overdueValue)}
          sub="Two certificates beyond their payment date"
          accent="risk"
          trend={{ dir: "down", text: "chase today" }}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel
          title="Value certified by month (₦m)"
          className="xl:col-span-2"
          action={
            <div className="flex items-center gap-4 text-[12px] text-graphite-light">
              <span className="flex items-center gap-1.5">
                <span className="h-[2px] w-4 bg-pine" aria-hidden /> Certified
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-[2px] w-4 border-t-2 border-dashed border-brass" aria-hidden /> Fees invoiced
              </span>
            </div>
          }
        >
          <AreaChart
            data={cashflow}
            valueKey="certified"
            compareKey="invoiced"
            format={(n) => `₦${n}m`}
            height={210}
          />
        </Panel>

        <Panel title="Academy capacity">
          <Ring
            pct={seatFill}
            label={`${portfolio.academyEnrolled} of ${portfolio.academySeats} seats taken`}
            caption={`Across 8 scheduled cohorts. Booked revenue ${nairaShort(portfolio.academyRevenue)}.`}
          />
          <div className="mt-6 border-t border-rule pt-5">
            <p className="text-[12.5px] text-graphite-light">Digitals pipeline</p>
            <p className="t-figure mt-2 text-[22px] text-ink">{nairaShort(portfolio.digitalsPipeline)}</p>
            <p className="mt-1.5 text-[12.5px] text-graphite-light">
              {nairaShort(portfolio.digitalsWeighted)} weighted by probability
            </p>
            <div className="mt-3">
              <Bar
                value={portfolio.digitalsWeighted}
                max={portfolio.digitalsPipeline}
                tone="brass"
                height={5}
              />
            </div>
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Commissions by lifecycle stage">
          <BarRows
            rows={stageDistribution.map((s) => ({
              label: s.stage,
              value: s.count,
              note: s.count === 0 ? "—" : `${s.count} · ${nairaShort(s.value)}`,
            }))}
          />
        </Panel>

        <Panel
          title="Needs attention"
          className="xl:col-span-2"
          flush
          action={
            <Link href="/dashboard/commissions" className="link-rule text-[13px] text-ink">
              All commissions
            </Link>
          }
        >
          <Table minWidth={680}>
            <thead>
              <tr>
                <Th>Commission</Th>
                <Th>Stage</Th>
                <Th align="right">Contract sum</Th>
                <Th align="right">Progress</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {watch.map((c) => (
                <tr key={c.id}>
                  <Td strong>
                    {c.title}
                    <span className="mt-1 block text-[12px] text-graphite-light">
                      {c.client} — {c.lead}
                    </span>
                  </Td>
                  <Td>{c.stage}</Td>
                  <Td align="right" mono>
                    {nairaShort(c.contractSum)}
                  </Td>
                  <Td align="right" mono>
                    {c.progressPct}%
                  </Td>
                  <Td>
                    <Pill>{c.status}</Pill>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel
          title="Next deadlines"
          flush
          action={
            <Link href="/dashboard/calendar" className="link-rule text-[13px] text-ink">
              Full calendar
            </Link>
          }
        >
          <ul>
            {upcoming.map((d) => (
              <li
                key={d.id}
                className="flex items-start gap-4 border-b border-rule px-5 py-3.5 last:border-b-0"
              >
                <span className="t-figure w-14 shrink-0 pt-0.5 text-[12.5px] text-brass">
                  {shortDate(d.date)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] text-ink">{d.title}</span>
                  <span className="mt-1 block text-[12px] text-graphite-light">{d.owner}</span>
                </span>
                <Pill>{d.kind}</Pill>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="Latest enquiries"
          flush
          action={
            <Link href="/dashboard/enquiries" className="link-rule text-[13px] text-ink">
              All enquiries
            </Link>
          }
        >
          <ul>
            {latest.map((e) => (
              <li
                key={e.id}
                className="flex items-start gap-4 border-b border-rule px-5 py-3.5 last:border-b-0"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] text-ink">{e.subject}</span>
                  <span className="mt-1 block text-[12px] text-graphite-light">
                    {e.organisation} — {e.practice}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <Pill>{e.status}</Pill>
                  {e.value && (
                    <span className="t-figure mt-1.5 block text-[12px] text-graphite">
                      {nairaShort(e.value)}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </DashboardShell>
  );
}
