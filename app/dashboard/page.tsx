"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, Briefcase, CheckCircle2, Circle, Clock, FilePlus2, Newspaper, UserPlus, Users } from "lucide-react";
import { useMemo } from "react";
import { BarList, Columns, Ring } from "@/components/dashboard/charts";
import { Avatar, Badge, Btn, Card, PageHeader, Stat } from "@/components/dashboard/ui";
import { can, useAuth } from "@/lib/dashboard/auth";
import { useCollection, useDocument, type Row } from "@/lib/dashboard/data";
import { ago, daysUntil, naira, shortDate, today } from "@/lib/dashboard/format";
import { activeOn, collectEvents, isTemporary, upcoming, utilisation } from "@/lib/dashboard/ops";
import { STAGES } from "@/lib/dashboard/registry";
import { cn } from "@/lib/utils";

const weekStart = (d: Date) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
};

export default function Overview() {
  const { profile } = useAuth();
  const engagements = useCollection("engagements").rows;
  const staff = useCollection("staff").rows;
  const assignments = useCollection("assignments").rows;
  const tasks = useCollection("tasks").rows;
  const enquiries = useCollection("enquiries").rows;
  const enrolments = useCollection("enrolments").rows;
  const briefs = useCollection("briefs").rows;
  const applications = useCollection("applications").rows;
  const cohorts = useCollection("cohorts").rows;
  const courses = useCollection("courses").rows;
  const jobs = useCollection("jobs").rows;
  const projects = useCollection("projects").rows;
  const settings = useDocument("settings/site").data;

  const m = useMemo(() => {
    const active = engagements.filter((e) => e.status === "Active");
    const portfolio = active.reduce((s, e) => s + Number(e.contractSum ?? 0), 0);
    const fees = engagements.filter((e) => ["Active", "Completed"].includes(String(e.status))).reduce((s, e) => s + Number(e.feeNaira ?? 0), 0);
    const outstanding = engagements.reduce((s, e) => s + Math.max(0, Number(e.invoiced ?? 0) - Number(e.received ?? 0)), 0);
    const tempOnSite = staff.filter((s) => isTemporary(s) && s.status !== "Ended" && assignments.some((a) => a.staffId === s.id && activeOn(a)));
    const ending = staff.filter((s) => s.endDate && s.status !== "Ended" && daysUntil(s.endDate) <= 14 && daysUntil(s.endDate) >= -3);
    const openTasks = tasks.filter((t) => t.status !== "Done");
    const overdue = openTasks.filter((t) => t.due && daysUntil(t.due) < 0);
    const newInbox = [...enquiries, ...enrolments, ...briefs, ...applications].filter((r) => r.status === "New" || r.status === "Submitted");
    const people = staff.filter((s) => s.status !== "Ended");
    const util = people.length ? Math.round(people.reduce((s, p) => s + Math.min(150, utilisation(p, assignments)), 0) / people.length) : 0;
    const highRisk = active.filter((e) => e.risk === "High");
    return { active, portfolio, fees, outstanding, tempOnSite, ending, openTasks, overdue, newInbox, util, people, highRisk };
  }, [engagements, staff, assignments, tasks, enquiries, enrolments, briefs, applications]);

  const byStage = STAGES.slice(0, -1).map((st) => {
    const rows = m.active.filter((e) => e.stage === st);
    return { label: st, value: rows.length, sub: rows.length ? naira(rows.reduce((s, e) => s + Number(e.contractSum ?? 0), 0), true) : "" };
  });

  const weeks = useMemo(() => {
    const start = weekStart(new Date());
    return Array.from({ length: 8 }, (_, i) => {
      const from = new Date(start);
      from.setDate(from.getDate() - (7 - i) * 7);
      const to = new Date(from);
      to.setDate(to.getDate() + 7);
      const inWeek = (r: Row) => {
        const t = r.createdAt ? new Date(String(r.createdAt)).getTime() : 0;
        return t >= from.getTime() && t < to.getTime();
      };
      return {
        label: from.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
        values: [enquiries.filter(inWeek).length, enrolments.filter(inWeek).length, briefs.filter(inWeek).length, applications.filter(inWeek).length],
      };
    });
  }, [enquiries, enrolments, briefs, applications]);

  const events = useMemo(() => upcoming(collectEvents({ engagements, tasks, cohorts, staff, assignments, jobs, briefs, courses }), 21).slice(0, 9), [engagements, tasks, cohorts, staff, assignments, jobs, briefs, courses]);
  const tag = (rows: Row[], k: string, h: string): (Row & { _k: string; _h: string })[] => rows.map((r) => ({ ...r, _k: k, _h: h }));
  const recent = [...tag(enquiries, "Enquiry", "enquiries"), ...tag(enrolments, "Enrolment", "enrolments"), ...tag(briefs, "Digitals", "briefs"), ...tag(applications, "Application", "applications")]
    .sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")))
    .slice(0, 7);

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const isAdminOrEditor = can(profile?.role, ["editor"]);

  const setup = [
    { done: Boolean(settings?.cmsLive), label: "Import the starter website content", href: "/dashboard/settings" },
    { done: staff.length > 0, label: "Add your people — permanent and temporary", href: "/dashboard/staff?new=1" },
    { done: engagements.length > 0, label: "Record your live engagements", href: "/dashboard/engagements?new=1" },
    { done: projects.some((p) => p.image), label: "Upload real photographs to your projects", href: "/dashboard/projects" },
  ];
  const setupLeft = setup.filter((s) => !s.done).length;

  return (
    <div>
      <PageHeader
        title={`${greet}, ${String(profile?.name ?? "").split(" ")[0]}`}
        description={`${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} — here is the practice today.`}
        actions={
          <>
            {can(profile?.role, ["operations"]) && (
              <Btn href="/dashboard/engagements?new=1">
                <Briefcase className="size-4" /> New engagement
              </Btn>
            )}
            {isAdminOrEditor && (
              <Btn variant="primary" href="/dashboard/projects?new=1">
                <FilePlus2 className="size-4" /> Add project to website
              </Btn>
            )}
          </>
        }
      />

      {setupLeft > 0 && can(profile?.role, ["editor", "operations"]) && (
        <Card className="mb-6 border-brass/30 bg-brass-pale/40" title={`Finish setting up — ${setup.length - setupLeft} of ${setup.length} done`}>
          <ul className="grid gap-2 sm:grid-cols-2">
            {setup.map((s) => (
              <li key={s.label}>
                <Link href={s.href} className="flex items-center gap-2.5 rounded-lg bg-white px-3 py-2.5 text-[13.5px] ring-1 ring-rule transition hover:ring-ink/25">
                  {s.done ? <CheckCircle2 className="size-4 text-ok" /> : <Circle className="size-4 text-graphite-light" />}
                  <span className={cn(s.done && "text-graphite line-through")}>{s.label}</span>
                  {!s.done && <ArrowRight className="ml-auto size-4 text-graphite" />}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Active engagements" value={m.active.length} hint={`${naira(m.portfolio, true)} under management`} href="/dashboard/engagements" />
        <Stat label="Fee income (contracted)" value={naira(m.fees, true)} hint={m.outstanding ? `${naira(m.outstanding, true)} invoiced, unpaid` : "Nothing outstanding"} tone={m.outstanding ? "warn" : undefined} />
        <Stat label="Temporary staff on site" value={m.tempOnSite.length} hint={m.ending.length ? `${m.ending.length} contract${m.ending.length > 1 ? "s" : ""} ending within 14 days` : "No contracts ending soon"} tone={m.ending.length ? "warn" : undefined} href="/dashboard/staffing" />
        <Stat label="Waiting in the inbox" value={m.newInbox.length} hint={`${m.overdue.length} overdue task${m.overdue.length === 1 ? "" : "s"}`} tone={m.newInbox.length ? "risk" : undefined} href="/dashboard/enquiries" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Active engagements by lifecycle stage" action={<Link href="/dashboard/engagements" className="text-[13px] font-[600] text-brass">All engagements</Link>}>
          {m.active.length ? (
            <BarList data={byStage} />
          ) : (
            <p className="py-8 text-center text-[14px] text-graphite">No active engagements yet.</p>
          )}
          {m.highRisk.length > 0 && (
            <div className="mt-5 rounded-lg bg-risk/5 p-3">
              <p className="flex items-center gap-2 text-[13px] font-[650] text-risk">
                <AlertTriangle className="size-4" /> Flagged high risk
              </p>
              <ul className="mt-2 space-y-1">
                {m.highRisk.map((e) => (
                  <li key={e.id}>
                    <Link href={`/dashboard/engagement?id=${e.id}`} className="text-[13px] text-ink hover:underline">
                      {String(e.title)} — {String(e.client ?? "")}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
        <Card title="Team utilisation" action={<Link href="/dashboard/staffing" className="text-[13px] font-[600] text-brass">Staffing board</Link>}>
          <div className="flex items-center gap-5">
            <Ring value={m.util} label="booked today" />
            <div className="text-[13px] text-graphite">
              <p>
                <b className="text-ink">{m.people.length}</b> people on the register
              </p>
              <p>
                <b className="text-ink">{m.people.filter(isTemporary).length}</b> temporary or contract
              </p>
              <p>
                <b className="text-ink">{m.people.filter((p) => !assignments.some((a) => a.staffId === p.id && activeOn(a))).length}</b> unassigned today
              </p>
            </div>
          </div>
          {m.ending.length > 0 && (
            <div className="mt-5 border-t border-rule pt-4">
              <p className="mb-2 text-[12.5px] font-[650] text-ink">Contracts ending soon</p>
              <ul className="space-y-2">
                {m.ending.slice(0, 4).map((s) => (
                  <li key={s.id} className="flex items-center gap-2.5">
                    <Avatar name={s.name} src={s.photo} size={26} />
                    <Link href={`/dashboard/staff?open=${s.id}`} className="flex-1 truncate text-[13px] hover:underline">
                      {String(s.name)}
                    </Link>
                    <span className={cn("text-[12px] tabular-nums", daysUntil(s.endDate) < 0 ? "text-risk" : "text-warn")}>{shortDate(s.endDate)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Next three weeks" action={<Link href="/dashboard/calendar" className="text-[13px] font-[600] text-brass">Calendar</Link>} pad={false}>
          {events.length ? (
            <ul className="divide-y divide-rule">
              {events.map((e, i) => {
                const d = daysUntil(e.date);
                return (
                  <li key={i}>
                    <Link href={e.href} className="flex items-start gap-3 px-5 py-3 hover:bg-limestone/60">
                      <div className={cn("w-12 shrink-0 text-center", d < 0 ? "text-risk" : d <= 2 ? "text-warn" : "text-ink")}>
                        <p className="text-[18px] font-[700] leading-none tabular-nums">{new Date(`${e.date.slice(0, 10)}T00:00:00`).getDate()}</p>
                        <p className="mt-0.5 text-[10.5px] uppercase tracking-wide">{new Date(`${e.date.slice(0, 10)}T00:00:00`).toLocaleDateString("en-GB", { month: "short" })}</p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] text-ink">{e.title}</p>
                        <p className="truncate text-[12px] text-graphite">
                          {e.kind}
                          {e.meta ? ` · ${e.meta}` : ""}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-[13.5px] text-graphite">Nothing scheduled.</p>
          )}
        </Card>

        <Card title="Website inbox — last 8 weeks">
          <Columns
            data={weeks}
            series={[
              { name: "Enquiries", color: "var(--color-ink)" },
              { name: "Enrolments", color: "var(--color-brass)" },
              { name: "Digitals", color: "var(--color-info)" },
              { name: "Applications", color: "var(--color-graphite-light)" },
            ]}
          />
        </Card>

        <Card title="Latest from the website" pad={false}>
          {recent.length ? (
            <ul className="divide-y divide-rule">
              {recent.map((r) => (
                <li key={`${r._h}-${r.id}`}>
                  <Link href={`/dashboard/${r._h}?open=${r.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-limestone/60">
                    <Avatar name={r.name ?? r.organisation} size={30} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] text-ink">{String(r.name ?? r.organisation ?? r.email ?? "—")}</p>
                      <p className="truncate text-[12px] text-graphite">
                        {r._k} · {ago(r.createdAt)}
                      </p>
                    </div>
                    <Badge>{String(r.status ?? "")}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-[13.5px] text-graphite">Enquiries, enrolments and applications will appear here.</p>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/dashboard/staff?new=1", icon: UserPlus, label: "Add a person", text: "Permanent, temporary or contract" },
          { href: "/dashboard/assignments?new=1", icon: Users, label: "Assign to a project", text: "Book someone onto an engagement" },
          { href: "/dashboard/insights?new=1", icon: Newspaper, label: "Write an insight", text: "Publish to the Insights page" },
          { href: "/dashboard/tasks", icon: Clock, label: "Task board", text: `${m.openTasks.length} open, ${m.overdue.length} overdue` },
        ].map((q) => (
          <Link key={q.href} href={q.href} className="group flex items-center gap-3 rounded-xl border border-rule bg-white p-4 transition hover:border-ink/25">
            <span className="flex size-10 items-center justify-center rounded-lg bg-limestone text-ink transition group-hover:bg-ink group-hover:text-white">
              <q.icon className="size-[18px]" />
            </span>
            <span>
              <span className="block text-[14px] font-[650] text-ink">{q.label}</span>
              <span className="block text-[12.5px] text-graphite">{q.text}</span>
            </span>
          </Link>
        ))}
      </div>
      <p className="mt-8 text-center text-[12px] text-graphite-light">Data updates live · {today()}</p>
    </div>
  );
}
