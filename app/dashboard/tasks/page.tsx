"use client";

import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { Suspense, useEffect, useMemo, useState } from "react";
import { RecordEditor, friendly } from "@/components/dashboard/RecordEditor";
import { Avatar, Badge, Btn, PageHeader, Spinner, useFeedback } from "@/components/dashboard/ui";
import { can, useAuth } from "@/lib/dashboard/auth";
import { patchRecord, useCollection, type Row } from "@/lib/dashboard/data";
import { daysUntil, shortDate } from "@/lib/dashboard/format";
import { getDef } from "@/lib/dashboard/registry";
import { cn } from "@/lib/utils";

const COLUMNS = ["To do", "In progress", "Review", "Done"] as const;

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <Board />
    </Suspense>
  );
}

function Board() {
  const params = useSearchParams();
  const { profile } = useAuth();
  const { toast } = useFeedback();
  const { rows: tasks, loading } = useCollection("tasks");
  const { rows: staff } = useCollection("staff");
  const { rows: engagements } = useCollection("engagements");
  const [eng, setEng] = useState(params.get("engagement") ?? "");
  const [owner, setOwner] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);
  const [open, setOpen] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const editable = can(profile?.role, ["operations", "editor", "academy"]);

  useEffect(() => {
    const o = params.get("open");
    if (o && tasks.length) {
      const t = tasks.find((x) => x.id === o);
      if (t) {
        setEditing(t);
        setOpen(true);
      }
    }
  }, [params, tasks]);

  const staffMap = useMemo(() => new Map(staff.map((s) => [s.id, s])), [staff]);
  const engMap = useMemo(() => new Map(engagements.map((e) => [e.id, e])), [engagements]);
  const list = tasks.filter((t) => (!eng || t.engagementId === eng) && (!owner || t.assigneeId === owner));
  const pr = { Urgent: 0, High: 1, Normal: 2, Low: 3 } as Record<string, number>;

  const move = async (id: string, status: string) => {
    try {
      await patchRecord("tasks", id, { status });
    } catch (e) {
      toast(friendly(e), "error");
    }
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: "Operations" }, { label: "Task board" }]}
        title="Task board"
        description="Drag cards between columns. Filter by engagement or owner."
        actions={
          editable && (
            <Btn
              variant="primary"
              onClick={() => {
                setEditing(null);
                setOpen(true);
              }}
            >
              <Plus className="size-4" /> New task
            </Btn>
          )
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <select value={eng} onChange={(e) => setEng(e.target.value)} className="h-9 rounded-lg border border-rule bg-white px-2.5 text-[13px]">
          <option value="">All engagements</option>
          {engagements.map((e) => (
            <option key={e.id} value={e.id}>
              {String(e.title)}
            </option>
          ))}
        </select>
        <select value={owner} onChange={(e) => setOwner(e.target.value)} className="h-9 rounded-lg border border-rule bg-white px-2.5 text-[13px]">
          <option value="">Everyone</option>
          {staff.map((s) => (
            <option key={s.id} value={s.id}>
              {String(s.name)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => {
            const cards = list.filter((t) => (t.status ?? "To do") === col).sort((a, b) => (pr[String(a.priority)] ?? 2) - (pr[String(b.priority)] ?? 2) || String(a.due ?? "9").localeCompare(String(b.due ?? "9")));
            return (
              <section
                key={col}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(col);
                }}
                onDragLeave={() => setOver(null)}
                onDrop={() => {
                  if (dragId) move(dragId, col);
                  setDragId(null);
                  setOver(null);
                }}
                className={cn("flex min-h-[300px] flex-col rounded-xl bg-limestone-dim/60 p-2 transition", over === col && "ring-2 ring-brass")}
              >
                <header className="flex items-center justify-between px-2 py-2">
                  <h2 className="text-[13px] font-[700] text-ink">{col}</h2>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11.5px] font-[600] tabular-nums text-graphite">{cards.length}</span>
                </header>
                <ul className="flex-1 space-y-2">
                  {cards.map((t) => {
                    const s = t.assigneeId ? staffMap.get(String(t.assigneeId)) : undefined;
                    const e = t.engagementId ? engMap.get(String(t.engagementId)) : undefined;
                    const late = t.due && col !== "Done" && daysUntil(t.due) < 0;
                    return (
                      <li
                        key={t.id}
                        draggable={editable}
                        onDragStart={() => setDragId(t.id)}
                        onClick={() => {
                          setEditing(t);
                          setOpen(true);
                        }}
                        className={cn("cursor-pointer rounded-lg border border-rule bg-white p-3 shadow-[0_1px_0_rgba(0,0,0,.03)] transition hover:border-ink/25", dragId === t.id && "opacity-50")}
                      >
                        {e && <p className="mb-1 truncate text-[11.5px] font-[600] text-brass">{String(e.title)}</p>}
                        <p className={cn("text-[13.5px] leading-snug text-ink", col === "Done" && "text-graphite line-through")}>{String(t.title)}</p>
                        <div className="mt-2.5 flex items-center gap-2">
                          {t.priority && t.priority !== "Normal" ? <Badge>{String(t.priority)}</Badge> : null}
                          {t.due ? <span className={cn("text-[12px] tabular-nums", late ? "font-[600] text-risk" : "text-graphite")}>{shortDate(t.due)}</span> : null}
                          <span className="ml-auto">{s ? <Avatar name={s.name} src={s.photo} size={22} /> : null}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
      <RecordEditor def={getDef("tasks")!} record={editing && editing.id ? editing : null} initial={eng ? { engagementId: eng } : undefined} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
