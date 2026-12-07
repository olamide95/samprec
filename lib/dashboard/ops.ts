import type { Row } from "./data";
import { daysUntil, today } from "./format";

/** Assignments running on a given day. */
export const activeOn = (a: Row, day = today()) =>
  a.status !== "Released" && a.status !== "Completed" && String(a.startDate ?? "") <= day && (!a.endDate || String(a.endDate) >= day);

/** Share of a person's time booked today, as a percentage of their capacity. */
export function utilisation(staff: Row, assignments: Row[], day = today()) {
  const booked = assignments.filter((a) => a.staffId === staff.id && activeOn(a, day)).reduce((s, a) => s + Number(a.allocation ?? 100), 0);
  const cap = Number(staff.capacity ?? 100) || 100;
  return Math.round((booked / cap) * 100);
}

export const isTemporary = (s: Row) => ["Temporary", "Contract", "Consultant"].includes(String(s.type));

export interface CalEvent {
  date: string;
  title: string;
  kind: "Milestone" | "Valuation" | "Task" | "Cohort" | "Contract end" | "Assignment end" | "Job closes" | "Follow-up";
  href: string;
  meta?: string;
}

export function collectEvents(d: { engagements: Row[]; tasks: Row[]; cohorts: Row[]; staff: Row[]; assignments: Row[]; jobs: Row[]; briefs: Row[]; courses: Row[] }): CalEvent[] {
  const out: CalEvent[] = [];
  const eng = new Map(d.engagements.map((e) => [e.id, e]));
  const staff = new Map(d.staff.map((s) => [s.id, s]));
  for (const e of d.engagements) {
    for (const m of (e.milestones as Row[] | undefined) ?? []) if (m?.date && !m.done) out.push({ date: String(m.date), title: String(m.title ?? "Milestone"), kind: "Milestone", href: `/dashboard/engagement?id=${e.id}`, meta: String(e.title) });
    if (e.nextValuation) out.push({ date: String(e.nextValuation), title: `Valuation — ${e.title}`, kind: "Valuation", href: `/dashboard/engagement?id=${e.id}`, meta: String(e.client ?? "") });
  }
  for (const t of d.tasks) if (t.due && t.status !== "Done") out.push({ date: String(t.due), title: String(t.title), kind: "Task", href: `/dashboard/tasks?open=${t.id}`, meta: t.engagementId ? String(eng.get(String(t.engagementId))?.title ?? "") : undefined });
  for (const c of d.cohorts) {
    const course = d.courses.find((x) => x.slug === c.courseSlug || x.id === c.courseSlug);
    if (c.startDate) out.push({ date: String(c.startDate), title: `Cohort starts — ${course?.title ?? c.courseSlug}`, kind: "Cohort", href: `/dashboard/cohorts?open=${c.id}`, meta: String(c.mode ?? "") });
  }
  for (const s of d.staff) if (s.endDate && s.status !== "Ended") out.push({ date: String(s.endDate), title: `Contract ends — ${s.name}`, kind: "Contract end", href: `/dashboard/staff?open=${s.id}`, meta: String(s.type ?? "") });
  for (const a of d.assignments)
    if (a.endDate && a.status !== "Released" && a.status !== "Completed")
      out.push({ date: String(a.endDate), title: `${staff.get(String(a.staffId))?.name ?? "Someone"} rolls off`, kind: "Assignment end", href: `/dashboard/engagement?id=${a.engagementId}`, meta: String(eng.get(String(a.engagementId))?.title ?? "") });
  for (const j of d.jobs) if (j.closingDate && j.published) out.push({ date: String(j.closingDate), title: `Applications close — ${j.title}`, kind: "Job closes", href: `/dashboard/jobs?open=${j.id}` });
  for (const b of d.briefs) if (b.nextActionDate && !["Won", "Lost"].includes(String(b.status))) out.push({ date: String(b.nextActionDate), title: `${b.nextAction || "Follow up"} — ${b.organisation || b.name}`, kind: "Follow-up", href: `/dashboard/briefs?open=${b.id}` });
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

export const upcoming = (events: CalEvent[], days = 21) => events.filter((e) => {
  const n = daysUntil(e.date);
  return n >= -7 && n <= days;
});
