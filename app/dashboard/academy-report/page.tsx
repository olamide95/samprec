"use client";

import { ChartColumn, Download, Printer } from "lucide-react";
import { useMemo, useState } from "react";
import { BarList, Columns } from "@/components/dashboard/charts";
import { Badge, Btn, Card, Empty, PageHeader, Spinner, Stat, inputCls } from "@/components/dashboard/ui";
import { can, useAuth } from "@/lib/dashboard/auth";
import { useCollection, type Row } from "@/lib/dashboard/data";
import { naira, shortDate, today } from "@/lib/dashboard/format";
import { formatMoney } from "@/lib/pricing";

/* ============================================================================
 * Academy report — enrolments, conversion, revenue by currency, courses,
 * cohorts and where learners come from, for any date range. Print it to PDF
 * or download the rows as CSV.
 * ========================================================================== */

const s = (v: unknown) => (v == null ? "" : String(v));
const CONVERTED = ["Confirmed", "Paid", "Attended"];
const PAID = ["Paid", "Attended"];

function isoDay(v: unknown) {
  const t = s(v);
  return t.length >= 10 ? t.slice(0, 10) : "";
}

function startOfYear() {
  return `${new Date().getFullYear()}-01-01`;
}

/** Amount and currency of an enrolment, whichever way it was recorded. */
function money(r: Row): { amount: number; currency: string } | null {
  const amount = Number(r.amount ?? r.amountNaira ?? 0);
  if (!amount) return null;
  return { amount, currency: s(r.currency) || "NGN" };
}

export default function AcademyReportPage() {
  const { profile } = useAuth();
  const allowed = can(profile?.role, ["academy", "editor", "viewer"]);
  const enrolments = useCollection(allowed ? "enrolments" : null);
  const courses = useCollection(allowed ? "courses" : null);
  const cohorts = useCollection(allowed ? "cohorts" : null);
  const [from, setFrom] = useState(startOfYear());
  const [to, setTo] = useState(today());
  const [course, setCourse] = useState("All");

  const rows = useMemo(
    () =>
      enrolments.rows.filter((r) => {
        const d = isoDay(r.createdAt);
        return (!from || d >= from) && (!to || d <= to) && (course === "All" || s(r.course).includes(course));
      }),
    [enrolments.rows, from, to, course],
  );

  const report = useMemo(() => {
    const converted = rows.filter((r) => CONVERTED.includes(s(r.status)));
    const paid = rows.filter((r) => PAID.includes(s(r.status)) || r.paid);
    const seats = converted.reduce((n, r) => n + (Number(r.seats) || 1), 0);
    const revenue = new Map<string, number>();
    for (const r of paid) {
      const m = money(r);
      if (m) revenue.set(m.currency, (revenue.get(m.currency) ?? 0) + m.amount);
    }
    const byCourse = new Map<string, { total: number; converted: number; paid: number; attended: number; ngn: number }>();
    for (const r of rows) {
      const k = s(r.course) || "Unspecified";
      const x = byCourse.get(k) ?? { total: 0, converted: 0, paid: 0, attended: 0, ngn: 0 };
      x.total += 1;
      if (CONVERTED.includes(s(r.status))) x.converted += 1;
      if (PAID.includes(s(r.status)) || r.paid) {
        x.paid += 1;
        const m = money(r);
        if (m?.currency === "NGN") x.ngn += m.amount;
      }
      if (r.status === "Attended") x.attended += 1;
      byCourse.set(k, x);
    }
    const byType = new Map<string, number>();
    for (const r of rows) {
      const t = s(r.type).replace("academy-", "") || "manual";
      byType.set(t, (byType.get(t) ?? 0) + 1);
    }
    const byCountry = new Map<string, number>();
    for (const r of rows) byCountry.set(s(r.country) || "Not recorded", (byCountry.get(s(r.country) || "Not recorded") ?? 0) + 1);
    const months = new Map<string, { total: number; converted: number }>();
    for (const r of rows) {
      const m = isoDay(r.createdAt).slice(0, 7) || "—";
      const x = months.get(m) ?? { total: 0, converted: 0 };
      x.total += 1;
      if (CONVERTED.includes(s(r.status))) x.converted += 1;
      months.set(m, x);
    }
    return { converted, paid, seats, revenue, byCourse, byType, byCountry, months };
  }, [rows]);

  const cohortRows = useMemo(
    () =>
      cohorts.rows
        .filter((c) => (!from || s(c.startDate) >= from) && (!to || s(c.startDate) <= to))
        .map((c) => {
          const enrolled = enrolments.rows.filter((r) => r.cohortId === c.id && CONVERTED.includes(s(r.status))).reduce((n, r) => n + (Number(r.seats) || 1), 0);
          const title = s(courses.rows.find((k) => k.slug === c.courseSlug)?.title) || s(c.courseSlug);
          const seats = Number(c.seats) || 0;
          return { c, title, enrolled, seats, fill: seats ? Math.round((enrolled / seats) * 100) : null };
        })
        .sort((a, b) => s(a.c.startDate).localeCompare(s(b.c.startDate))),
    [cohorts.rows, enrolments.rows, courses.rows, from, to],
  );

  if (!allowed) return <Empty icon={<ChartColumn className="size-5" />} title="Academy team only" text="Ask an administrator for the Academy coordinator role." />;
  if (enrolments.loading) return <Spinner />;

  const conversion = rows.length ? Math.round((report.converted.length / rows.length) * 100) : 0;
  const revenueText = report.revenue.size ? Array.from(report.revenue.entries()).map(([c, a]) => formatMoney(a, c)).join(" + ") : "—";
  const courseNames = Array.from(new Set(courses.rows.map((c) => s(c.title)).filter(Boolean))).sort();

  const exportCsv = () => {
    const head = ["Received", "Name", "Email", "Phone", "Organisation", "Course", "Intake", "Type", "Status", "Seats", "Country", "Currency", "Amount", "Payment ref"];
    const lines = rows.map((r) => [isoDay(r.createdAt), s(r.name), s(r.email), s(r.phone), s(r.organisation), s(r.course), s(r.intake), s(r.type), s(r.status), s(r.seats || 1), s(r.country), s(r.currency || (r.amountNaira ? "NGN" : "")), s(r.amount ?? r.amountNaira ?? ""), s(r.paymentRef)]);
    const csv = [head, ...lines].map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: `samprec-academy-${from}-to-${to}.csv` }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="print:text-[11px]">
      <PageHeader
        crumbs={[{ label: "Academy" }, { label: "Academy report" }]}
        title="Academy report"
        description={`Samprec Academy · ${shortDate(from)} – ${shortDate(to)}${course !== "All" ? ` · ${course}` : ""}`}
        actions={
          <div className="flex gap-2 print:hidden">
            <Btn variant="secondary" onClick={exportCsv}>
              <Download className="size-4" /> CSV
            </Btn>
            <Btn variant="primary" onClick={() => window.print()}>
              <Printer className="size-4" /> Print / PDF
            </Btn>
          </div>
        }
      />

      <Card className="mb-6 print:hidden">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-[12.5px] font-[650] text-ink">From</span>
            <input type="date" className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12.5px] font-[650] text-ink">To</span>
            <input type="date" className={inputCls} value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12.5px] font-[650] text-ink">Course</span>
            <select className={inputCls} value={course} onChange={(e) => setCourse(e.target.value)}>
              <option>All</option>
              {courseNames.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>
      </Card>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Enrolments & requests" value={rows.length} hint={Array.from(report.byType.entries()).map(([t, n]) => `${n} ${t}`).join(" · ") || "—"} />
        <Stat label="Confirmed or paid" value={report.converted.length} hint={`${conversion}% conversion`} tone={conversion < 30 && rows.length > 5 ? "warn" : undefined} />
        <Stat label="Seats sold" value={report.seats} />
        <Stat label="Paid enrolments" value={report.paid.length} />
        <Stat label="Revenue received" value={<span className="text-[20px]">{revenueText}</span>} hint="Paid and attended enrolments" />
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card title="Enrolments by month">
          {report.months.size ? (
            <Columns
              data={Array.from(report.months.entries()).sort().map(([m, x]) => ({ label: m, values: [x.total - x.converted, x.converted] }))}
              series={[
                { name: "Not yet converted", color: "var(--color-rule)" },
                { name: "Confirmed / paid", color: "var(--color-brass)" },
              ]}
            />
          ) : (
            <p className="py-8 text-center text-[13px] text-graphite">No enrolments in this period.</p>
          )}
        </Card>
        <Card title="Where learners are from">
          <BarList data={Array.from(report.byCountry.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([label, value]) => ({ label, value }))} />
        </Card>
      </div>

      <Card className="mb-6" pad={false} title="By course">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="border-b border-rule bg-limestone/50 text-[11.5px] uppercase tracking-[0.06em] text-graphite">
              <tr>
                <th className="px-5 py-2.5 font-[650]">Course</th>
                <th className="px-3 py-2.5 text-right font-[650]">Requests</th>
                <th className="px-3 py-2.5 text-right font-[650]">Confirmed</th>
                <th className="px-3 py-2.5 text-right font-[650]">Paid</th>
                <th className="px-3 py-2.5 text-right font-[650]">Attended</th>
                <th className="px-3 py-2.5 text-right font-[650]">Conversion</th>
                <th className="px-5 py-2.5 text-right font-[650]">Revenue (₦)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {Array.from(report.byCourse.entries())
                .sort((a, b) => b[1].total - a[1].total)
                .map(([k, x]) => (
                  <tr key={k}>
                    <td className="px-5 py-2.5 font-[600] text-ink">{k}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{x.total}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{x.converted}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{x.paid}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{x.attended}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{x.total ? Math.round((x.converted / x.total) * 100) : 0}%</td>
                    <td className="px-5 py-2.5 text-right tabular-nums">{x.ngn ? naira(x.ngn) : "—"}</td>
                  </tr>
                ))}
              {!report.byCourse.size && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-graphite">No enrolments in this period.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card pad={false} title="Cohorts starting in this period">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[13px]">
            <thead className="border-b border-rule bg-limestone/50 text-[11.5px] uppercase tracking-[0.06em] text-graphite">
              <tr>
                <th className="px-5 py-2.5 font-[650]">Cohort</th>
                <th className="px-3 py-2.5 font-[650]">Starts</th>
                <th className="px-3 py-2.5 font-[650]">Delivery</th>
                <th className="px-3 py-2.5 text-right font-[650]">Enrolled / seats</th>
                <th className="px-5 py-2.5 font-[650]">Fill</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {cohortRows.map(({ c, title, enrolled, seats, fill }) => (
                <tr key={c.id}>
                  <td className="px-5 py-2.5 font-[600] text-ink">{title}</td>
                  <td className="px-3 py-2.5">{shortDate(c.startDate)}</td>
                  <td className="px-3 py-2.5">{s(c.mode) || "—"}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">
                    {enrolled} / {seats || "—"}
                  </td>
                  <td className="px-5 py-2.5">{fill === null ? "—" : <Badge tone={fill >= 80 ? "ok" : fill >= 40 ? "warn" : "risk"}>{fill}%</Badge>}</td>
                </tr>
              ))}
              {!cohortRows.length && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-graphite">No cohorts start in this period.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="mt-6 hidden text-[11px] text-graphite print:block">Generated {new Date().toLocaleString("en-GB")} · Samprec Consultants Limited · Samprec Academy</p>
    </div>
  );
}
