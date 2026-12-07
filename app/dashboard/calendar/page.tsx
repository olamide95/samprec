"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { Btn, Card, PageHeader } from "@/components/dashboard/ui";
import { useCollection } from "@/lib/dashboard/data";
import { shortDate, today } from "@/lib/dashboard/format";
import { collectEvents, type CalEvent } from "@/lib/dashboard/ops";
import { cn } from "@/lib/utils";

const kindColor: Record<CalEvent["kind"], string> = {
  Milestone: "bg-ink text-white",
  Valuation: "bg-brass text-white",
  Task: "bg-info/15 text-info",
  Cohort: "bg-ok/15 text-ok",
  "Contract end": "bg-risk/15 text-risk",
  "Assignment end": "bg-warn/15 text-warn",
  "Job closes": "bg-limestone-dim text-graphite",
  "Follow-up": "bg-brass/15 text-brass",
};

export default function CalendarPage() {
  const data = {
    engagements: useCollection("engagements").rows,
    tasks: useCollection("tasks").rows,
    cohorts: useCollection("cohorts").rows,
    staff: useCollection("staff").rows,
    assignments: useCollection("assignments").rows,
    jobs: useCollection("jobs").rows,
    briefs: useCollection("briefs").rows,
    courses: useCollection("courses").rows,
  };
  const events = useMemo(() => collectEvents(data), [data.engagements, data.tasks, data.cohorts, data.staff, data.assignments, data.jobs, data.briefs, data.courses]); // eslint-disable-line react-hooks/exhaustive-deps
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [kinds, setKinds] = useState<Set<CalEvent["kind"]>>(new Set(Object.keys(kindColor) as CalEvent["kind"][]));

  const days = useMemo(() => {
    const first = new Date(cursor);
    const start = new Date(first);
    start.setDate(1 - ((first.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [cursor]);
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const byDay = useMemo(() => {
    const m = new Map<string, CalEvent[]>();
    for (const e of events) if (kinds.has(e.kind)) m.set(e.date.slice(0, 10), [...(m.get(e.date.slice(0, 10)) ?? []), e]);
    return m;
  }, [events, kinds]);
  const t = today();
  const monthEvents = events.filter((e) => kinds.has(e.kind) && e.date.slice(0, 7) === key(cursor).slice(0, 7));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: "Overview" }, { label: "Calendar" }]}
        title={cursor.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
        description="Milestones, valuations, tasks, cohort starts, contract ends and follow-ups — gathered from every list."
        actions={
          <>
            <Btn size="sm" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} aria-label="Previous month">
              <ChevronLeft className="size-4" />
            </Btn>
            <Btn size="sm" onClick={() => setCursor(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>
              This month
            </Btn>
            <Btn size="sm" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} aria-label="Next month">
              <ChevronRight className="size-4" />
            </Btn>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap gap-1.5">
        {(Object.keys(kindColor) as CalEvent["kind"][]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() =>
              setKinds((s) => {
                const n = new Set(s);
                if (n.has(k)) n.delete(k);
                else n.add(k);
                return n;
              })
            }
            className={cn("rounded-full px-3 py-1 text-[12.5px] font-[600] transition", kinds.has(k) ? kindColor[k] : "bg-white text-graphite-light ring-1 ring-rule line-through")}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Card pad={false}>
          <div className="grid grid-cols-7 border-b border-rule bg-limestone/40 text-[11.5px] font-[600] text-graphite">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="px-2 py-2">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((d) => {
              const k = key(d);
              const list = byDay.get(k) ?? [];
              const inMonth = d.getMonth() === cursor.getMonth();
              return (
                <div key={k} className={cn("min-h-[108px] border-b border-r border-rule p-1.5 [&:nth-child(7n)]:border-r-0", !inMonth && "bg-limestone/40")}>
                  <p className={cn("mb-1 flex size-6 items-center justify-center rounded-full text-[12px] tabular-nums", k === t ? "bg-brass font-[700] text-white" : inMonth ? "text-ink" : "text-graphite-light")}>{d.getDate()}</p>
                  <ul className="space-y-1">
                    {list.slice(0, 3).map((e, i) => (
                      <li key={i}>
                        <Link href={e.href} title={`${e.title}${e.meta ? ` — ${e.meta}` : ""}`} className={cn("block truncate rounded px-1.5 py-0.5 text-[11px] font-[600]", kindColor[e.kind])}>
                          {e.title}
                        </Link>
                      </li>
                    ))}
                    {list.length > 3 && <li className="px-1.5 text-[11px] text-graphite">+{list.length - 3} more</li>}
                  </ul>
                </div>
              );
            })}
          </div>
        </Card>
        <Card title={`This month · ${monthEvents.length}`} pad={false}>
          {monthEvents.length ? (
            <ul className="max-h-[680px] divide-y divide-rule overflow-y-auto">
              {monthEvents.map((e, i) => (
                <li key={i}>
                  <Link href={e.href} className="block px-4 py-3 hover:bg-limestone/60">
                    <p className="text-[12px] tabular-nums text-graphite">
                      {shortDate(e.date)} · <span className={cn("rounded px-1 py-0.5 text-[11px] font-[600]", kindColor[e.kind])}>{e.kind}</span>
                    </p>
                    <p className="mt-1 text-[13.5px] text-ink">{e.title}</p>
                    {e.meta && <p className="text-[12px] text-graphite">{e.meta}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-10 text-center text-[13.5px] text-graphite">Nothing this month.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
