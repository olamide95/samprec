"use client";

import { Download, Gauge } from "lucide-react";
import { useMemo, useState } from "react";
import { Avatar, Badge, Btn, Card, Empty, PageHeader, Spinner, Stat } from "@/components/dashboard/ui";
import { can, useAuth } from "@/lib/dashboard/auth";
import { useCollection } from "@/lib/dashboard/data";
import { shortDate, today } from "@/lib/dashboard/format";
import { ratingValue } from "@/lib/dashboard/registry";
import { cn } from "@/lib/utils";

/* ============================================================================
 * Performance overview — HR's view across the firm: who has a supervisor,
 * when each person was last reviewed, follow-ups due, corrective actions open,
 * mandatory training and policy read-receipts.
 * ========================================================================== */

const s = (v: unknown) => (v == null ? "" : String(v));

function toCsv(rows: (string | number)[][]) {
  return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
}

export default function PerformancePage() {
  const { profile } = useAuth();
  const allowed = can(profile?.role, ["hr", "operations"]);
  const staff = useCollection(allowed ? "staff" : null);
  const reviews = useCollection(allowed ? "reviews" : null);
  const trainings = useCollection(allowed ? "trainings" : null);
  const progress = useCollection(allowed ? "trainingProgress" : null);
  const documents = useCollection(allowed ? "documents" : null);
  const acks = useCollection(allowed ? "documentAcks" : null);
  const [unit, setUnit] = useState("All");

  const mandatory = trainings.rows.filter((t) => t.status === "Live" && t.mandatory);
  const mustRead = documents.rows.filter((d) => d.status === "Active" && d.mustAcknowledge);

  const people = useMemo(() => {
    const active = staff.rows.filter((p) => p.status !== "Ended" && (unit === "All" || p.department === unit));
    return active
      .map((p) => {
        const email = s(p.email).toLowerCase();
        const rs = reviews.rows.filter((r) => r.staffId === p.id).sort((a, b) => s(b.date).localeCompare(s(a.date)));
        const formal = rs.find((r) => ["Performance review", "Probation review"].includes(s(r.type)) && r.status !== "Draft");
        const lastRated = rs.find((r) => ratingValue(r.overall));
        const followUp = rs.map((r) => s(r.followUpDate)).filter(Boolean).sort()[0];
        const openCorrective = rs.filter((r) => r.type === "Corrective action" && r.status !== "Closed").length;
        const trainingDone = mandatory.filter((t) => progress.rows.some((x) => x.trainingId === t.id && s(x.email) === email && x.completedAt)).length;
        const readDone = mustRead.filter((d) => acks.rows.some((a) => a.documentId === d.id && s(a.email) === email)).length;
        return { p, rs, formal, lastRated, followUp, openCorrective, trainingDone, readDone };
      })
      .sort((a, b) => s(a.p.name).localeCompare(s(b.p.name)));
  }, [staff.rows, reviews.rows, progress.rows, acks.rows, mandatory, mustRead, unit]);

  if (!allowed) return <Empty icon={<Gauge className="size-5" />} title="HR and operations only" text="Ask an administrator for the HR & people manager role." />;
  if (staff.loading || reviews.loading) return <Spinner />;

  const units = ["All", ...Array.from(new Set(staff.rows.map((p) => s(p.department)).filter(Boolean))).sort()];
  const withSupervisor = people.filter((x) => x.p.supervisor).length;
  const yearAgo = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
  const overdue = people.filter((x) => !x.formal || s(x.formal.date) < yearAgo).length;
  const ratings = people.map((x) => ratingValue(x.lastRated?.overall)).filter((n): n is number => n !== null);
  const avg = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : "—";
  const corrective = people.reduce((n, x) => n + x.openCorrective, 0);
  const trainingPct = people.length && mandatory.length ? Math.round((people.reduce((n, x) => n + x.trainingDone, 0) / (people.length * mandatory.length)) * 100) : null;

  const exportCsv = () => {
    const csv = toCsv([
      ["Name", "Title", "Unit", "Supervisor", "Last formal review", "Overall", "Follow-up", "Open corrective actions", `Mandatory training (of ${mandatory.length})`, `Policies read (of ${mustRead.length})`],
      ...people.map((x) => [s(x.p.name), s(x.p.title), s(x.p.department), s(x.p.supervisorName), x.formal ? s(x.formal.date) : "", s(x.lastRated?.overall), x.followUp ?? "", x.openCorrective, x.trainingDone, x.readDone]),
    ]);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `samprec-performance-${today()}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: "People" }, { label: "Performance overview" }]}
        title="Performance overview"
        description="Supervisors, reviews, follow-ups, corrective actions, mandatory training and policy read-receipts — for everyone on the payroll."
        actions={
          <div className="flex gap-2">
            <select value={unit} onChange={(e) => setUnit(e.target.value)} className="h-9 rounded-lg border border-rule bg-white px-2.5 text-[13px] font-[600]">
              {units.map((u) => <option key={u}>{u}</option>)}
            </select>
            <Btn variant="secondary" onClick={exportCsv}>
              <Download className="size-4" /> CSV
            </Btn>
            <Btn variant="primary" href="/dashboard/reviews">
              All reviews
            </Btn>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="People" value={people.length} hint={`${withSupervisor} with a supervisor`} tone={withSupervisor < people.length ? "warn" : "ok"} href="/dashboard/staff" />
        <Stat label="No formal review in 12 months" value={overdue} tone={overdue ? "warn" : "ok"} />
        <Stat label="Average overall rating" value={avg} hint="Latest rated review, out of 5" />
        <Stat label="Open corrective actions" value={corrective} tone={corrective ? "risk" : "ok"} />
        <Stat label="Mandatory training done" value={trainingPct === null ? "—" : `${trainingPct}%`} hint={`${mandatory.length} mandatory module${mandatory.length === 1 ? "" : "s"}`} tone={trainingPct !== null && trainingPct < 80 ? "warn" : "ok"} />
      </div>

      <Card pad={false} title={`${people.length} people`}>
        {people.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-[13px]">
              <thead className="border-b border-rule bg-limestone/50 text-[11.5px] uppercase tracking-[0.06em] text-graphite">
                <tr>
                  <th className="px-5 py-2.5 font-[650]">Person</th>
                  <th className="px-3 py-2.5 font-[650]">Supervisor</th>
                  <th className="px-3 py-2.5 font-[650]">Last formal review</th>
                  <th className="px-3 py-2.5 font-[650]">Overall</th>
                  <th className="px-3 py-2.5 font-[650]">Follow-up</th>
                  <th className="px-3 py-2.5 font-[650]">Corrective</th>
                  <th className="px-3 py-2.5 font-[650]">Training</th>
                  <th className="px-3 py-2.5 font-[650]">Policies read</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {people.map((x) => {
                  const stale = !x.formal || s(x.formal.date) < yearAgo;
                  const due = x.followUp && x.followUp <= today();
                  return (
                    <tr key={x.p.id} className="hover:bg-limestone/40">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={x.p.name} src={x.p.photo} size={30} />
                          <div>
                            <p className="font-[650] text-ink">{s(x.p.name)}</p>
                            <p className="text-[12px] text-graphite">{s(x.p.title)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">{x.p.supervisorName ? s(x.p.supervisorName) : <Badge tone="warn">None set</Badge>}</td>
                      <td className={cn("px-3 py-3", stale && "text-warn")}>{x.formal ? shortDate(x.formal.date) : "Never"}</td>
                      <td className="px-3 py-3">{x.lastRated ? s(x.lastRated.overall).replace(/ — .*/, "") + " / 5" : "—"}</td>
                      <td className={cn("px-3 py-3", due && "font-[650] text-risk")}>{x.followUp ? shortDate(x.followUp) : "—"}</td>
                      <td className="px-3 py-3">{x.openCorrective ? <Badge tone="risk">{x.openCorrective} open</Badge> : "—"}</td>
                      <td className="px-3 py-3 tabular-nums">{mandatory.length ? `${x.trainingDone}/${mandatory.length}` : "—"}</td>
                      <td className="px-3 py-3 tabular-nums">{mustRead.length ? `${x.readDone}/${mustRead.length}` : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No people yet" text="Add staff in Operations › People and set each person's supervisor." />
        )}
      </Card>
    </div>
  );
}

