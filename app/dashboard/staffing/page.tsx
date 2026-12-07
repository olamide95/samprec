"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Avatar, Btn, Card, PageHeader, Spinner } from "@/components/dashboard/ui";
import { useCollection, type Row } from "@/lib/dashboard/data";
import { daysUntil, shortDate, today } from "@/lib/dashboard/format";
import { activeOn, isTemporary, utilisation } from "@/lib/dashboard/ops";
import { cn } from "@/lib/utils";

const WEEKS = 12;
const palette = ["#15130f", "#9e5b24", "#2d5d86", "#2f6b4f", "#7a4e8c", "#a8741c", "#57534b", "#b8702f"];

const iso = (d: Date) => d.toISOString().slice(0, 10);
const monday = (d: Date) => {
  const x = new Date(d);
  x.setHours(12, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
};

type Filter = "Everyone" | "Permanent" | "Temporary & contract" | "Unassigned";

export default function Staffing() {
  const { rows: staff, loading } = useCollection("staff");
  const { rows: assignments } = useCollection("assignments");
  const { rows: engagements } = useCollection("engagements");
  const [offset, setOffset] = useState(-1);
  const [filter, setFilter] = useState<Filter>("Everyone");

  const start = useMemo(() => {
    const m = monday(new Date());
    m.setDate(m.getDate() + offset * 7);
    return m;
  }, [offset]);
  const end = useMemo(() => {
    const e = new Date(start);
    e.setDate(e.getDate() + WEEKS * 7);
    return e;
  }, [start]);
  const span = end.getTime() - start.getTime();
  const pos = (d: string) => Math.max(0, Math.min(100, ((new Date(`${d}T12:00:00`).getTime() - start.getTime()) / span) * 100));

  const engColor = useMemo(() => new Map(engagements.map((e, i) => [e.id, palette[i % palette.length]])), [engagements]);
  const engMap = useMemo(() => new Map(engagements.map((e) => [e.id, e])), [engagements]);

  const people = useMemo(() => {
    const live = staff.filter((s) => s.status !== "Ended");
    const withUtil = live.map((s) => ({ s, util: utilisation(s, assignments), mine: assignments.filter((a) => a.staffId === s.id && a.status !== "Released") }));
    const f = withUtil.filter(({ s, util }) =>
      filter === "Everyone" ? true : filter === "Permanent" ? !isTemporary(s) && ["Permanent", "NYSC", "Intern"].includes(String(s.type)) : filter === "Unassigned" ? util === 0 : isTemporary(s),
    );
    return f.sort((a, b) => String(a.s.name).localeCompare(String(b.s.name)));
  }, [staff, assignments, filter]);

  const available = staff.filter((s) => s.status !== "Ended" && utilisation(s, assignments) === 0);
  const rollingOff = assignments
    .filter((a) => activeOn(a) && a.endDate && daysUntil(a.endDate) <= 14)
    .sort((a, b) => String(a.endDate).localeCompare(String(b.endDate)));
  const staffMap = new Map(staff.map((s) => [s.id, s]));
  const todayPos = pos(today());

  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i * 7);
    return d;
  });

  return (
    <div>
      <PageHeader
        crumbs={[{ label: "Operations" }, { label: "Staffing board" }]}
        title="Staffing board"
        description="Who is on which engagement over the next twelve weeks — permanent staff and the temporary people you bring in for a project."
        actions={
          <>
            <Btn href="/dashboard/staff?new=1">
              <Plus className="size-4" /> Add person
            </Btn>
            <Btn variant="primary" href="/dashboard/assignments?new=1">
              <Plus className="size-4" /> New assignment
            </Btn>
          </>
        }
      />

      <div className="mb-4 grid gap-4 md:grid-cols-3">
        <Card title={`Available now · ${available.length}`} pad={false}>
          <ul className="max-h-48 divide-y divide-rule overflow-y-auto">
            {available.length ? (
              available.map((s) => (
                <li key={s.id} className="flex items-center gap-2.5 px-4 py-2">
                  <Avatar name={s.name} src={s.photo} size={26} />
                  <Link href={`/dashboard/staff?open=${s.id}`} className="flex-1 truncate text-[13px] hover:underline">
                    {String(s.name)}
                  </Link>
                  <span className="text-[12px] text-graphite">{String(s.discipline ?? s.type ?? "")}</span>
                </li>
              ))
            ) : (
              <li className="px-4 py-6 text-center text-[13px] text-graphite">Everyone is booked.</li>
            )}
          </ul>
        </Card>
        <Card title={`Rolling off within 14 days · ${rollingOff.length}`} pad={false}>
          <ul className="max-h-48 divide-y divide-rule overflow-y-auto">
            {rollingOff.length ? (
              rollingOff.map((a) => {
                const s = staffMap.get(String(a.staffId));
                return (
                  <li key={a.id} className="flex items-center gap-2.5 px-4 py-2">
                    <Avatar name={s?.name} src={s?.photo} size={26} />
                    <Link href={`/dashboard/engagement?id=${a.engagementId}`} className="min-w-0 flex-1 truncate text-[13px] hover:underline">
                      {String(s?.name ?? "")} <span className="text-graphite">· {String(engMap.get(String(a.engagementId))?.title ?? "")}</span>
                    </Link>
                    <span className="text-[12px] tabular-nums text-warn">{shortDate(a.endDate)}</span>
                  </li>
                );
              })
            ) : (
              <li className="px-4 py-6 text-center text-[13px] text-graphite">No one rolls off soon.</li>
            )}
          </ul>
        </Card>
        <Card title="Temporary contracts ending" pad={false}>
          <ul className="max-h-48 divide-y divide-rule overflow-y-auto">
            {staff.filter((s) => isTemporary(s) && s.endDate && s.status !== "Ended" && daysUntil(s.endDate) <= 30).length ? (
              staff
                .filter((s) => isTemporary(s) && s.endDate && s.status !== "Ended" && daysUntil(s.endDate) <= 30)
                .sort((a, b) => String(a.endDate).localeCompare(String(b.endDate)))
                .map((s) => (
                  <li key={s.id} className="flex items-center gap-2.5 px-4 py-2">
                    <Avatar name={s.name} src={s.photo} size={26} />
                    <Link href={`/dashboard/staff?open=${s.id}`} className="flex-1 truncate text-[13px] hover:underline">
                      {String(s.name)}
                    </Link>
                    <span className={cn("text-[12px] tabular-nums", daysUntil(s.endDate) < 0 ? "text-risk" : "text-warn")}>{shortDate(s.endDate)}</span>
                  </li>
                ))
            ) : (
              <li className="px-4 py-6 text-center text-[13px] text-graphite">None in the next 30 days.</li>
            )}
          </ul>
        </Card>
      </div>

      <Card pad={false}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule p-3">
          <div className="flex flex-wrap gap-1.5">
            {(["Everyone", "Permanent", "Temporary & contract", "Unassigned"] as Filter[]).map((f) => (
              <button key={f} type="button" onClick={() => setFilter(f)} className={cn("rounded-full px-3 py-1.5 text-[13px] font-[600] ring-1", filter === f ? "bg-ink text-white ring-ink" : "bg-white text-graphite ring-rule")}>
                {f}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Btn size="sm" onClick={() => setOffset((o) => o - 4)} aria-label="Earlier">
              <ChevronLeft className="size-4" />
            </Btn>
            <Btn size="sm" onClick={() => setOffset(-1)}>
              Today
            </Btn>
            <Btn size="sm" onClick={() => setOffset((o) => o + 4)} aria-label="Later">
              <ChevronRight className="size-4" />
            </Btn>
          </div>
        </div>

        {loading ? (
          <Spinner />
        ) : people.length === 0 ? (
          <p className="px-5 py-14 text-center text-[14px] text-graphite">No people match. Add staff in People, then book them onto engagements.</p>
        ) : (
          <div className="overflow-x-auto">
            <div className="min-w-[980px]">
              <div className="grid grid-cols-[280px_1fr] border-b border-rule bg-limestone/40 text-[11.5px] text-graphite">
                <div className="px-4 py-2 font-[600]">Person · booked today</div>
                <div className="relative grid" style={{ gridTemplateColumns: `repeat(${WEEKS}, minmax(0,1fr))` }}>
                  {weeks.map((w) => (
                    <div key={iso(w)} className="border-l border-rule px-1.5 py-2 tabular-nums">
                      {w.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    </div>
                  ))}
                </div>
              </div>
              {people.map(({ s, util, mine }) => {
                const lanes: Row[][] = [];
                for (const a of mine.sort((x, y) => String(x.startDate).localeCompare(String(y.startDate)))) {
                  const lane = lanes.find((l) => l.every((b) => (b.endDate ? String(b.endDate) : "9999") < String(a.startDate)));
                  if (lane) lane.push(a);
                  else lanes.push([a]);
                }
                const h = Math.max(1, lanes.length) * 26 + 16;
                return (
                  <div key={s.id} className="grid grid-cols-[280px_1fr] border-b border-rule last:border-0">
                    <div className="flex items-center gap-2.5 px-4 py-2">
                      <Avatar name={s.name} src={s.photo} size={30} />
                      <div className="min-w-0 flex-1">
                        <Link href={`/dashboard/staff?open=${s.id}`} className="block truncate text-[13.5px] font-[600] text-ink hover:underline">
                          {String(s.name)}
                        </Link>
                        <p className="flex items-center gap-1.5 truncate text-[11.5px] text-graphite">
                          {isTemporary(s) ? <span className="rounded bg-warn/10 px-1.5 py-px font-[650] text-warn">{String(s.type)}</span> : null}
                          <span className="truncate">{String(s.title ?? s.discipline ?? "")}</span>
                        </p>
                      </div>
                      <span className={cn("w-10 text-right text-[12.5px] font-[650] tabular-nums", util > 100 ? "text-risk" : util === 0 ? "text-graphite-light" : util < 60 ? "text-warn" : "text-ok")}>{util}%</span>
                    </div>
                    <div className="relative" style={{ height: h }}>
                      <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${WEEKS}, minmax(0,1fr))` }}>
                        {weeks.map((w) => (
                          <div key={iso(w)} className="border-l border-rule/70" />
                        ))}
                      </div>
                      {todayPos > 0 && todayPos < 100 && <div className="absolute inset-y-0 w-px bg-brass" style={{ left: `${todayPos}%` }} />}
                      {Boolean(s.endDate) && pos(String(s.endDate)) > 0 && pos(String(s.endDate)) < 100 && (
                        <div className="absolute inset-y-1 w-0 border-l-2 border-dashed border-risk/60" style={{ left: `${pos(String(s.endDate))}%` }} title={`Contract ends ${shortDate(s.endDate)}`} />
                      )}
                      {lanes.map((lane, li) =>
                        lane.map((a) => {
                          const from = pos(String(a.startDate));
                          const to = a.endDate ? pos(String(a.endDate)) : 100;
                          if (to <= 0 || from >= 100) return null;
                          const e = engMap.get(String(a.engagementId));
                          return (
                            <Link
                              key={a.id}
                              href={`/dashboard/engagement?id=${a.engagementId}`}
                              title={`${String(e?.title ?? "")} — ${String(a.role ?? "")} (${Number(a.allocation ?? 100)}%)`}
                              className="absolute flex h-[22px] items-center overflow-hidden rounded-md px-2 text-[11.5px] font-[600] text-white shadow-sm transition hover:brightness-110"
                              style={{ left: `${from}%`, width: `${Math.max(1.5, to - from)}%`, top: 8 + li * 26, background: engColor.get(String(a.engagementId)) ?? "#57534b", opacity: a.status === "Planned" ? 0.6 : 1 }}
                            >
                              <span className="truncate">
                                {String(e?.title ?? "Engagement")} · {String(a.role ?? "")}
                              </span>
                            </Link>
                          );
                        }),
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>
      <p className="mt-3 text-[12px] text-graphite">Copper line: today. Dashed red line: contract end. Faded bars are planned assignments.</p>
    </div>
  );
}
