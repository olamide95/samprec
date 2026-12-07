"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Pencil, Plus, Trash2, UserMinus } from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import { RecordEditor, friendly } from "@/components/dashboard/RecordEditor";
import { Ring } from "@/components/dashboard/charts";
import { Avatar, Badge, Btn, Card, Empty, PageHeader, Spinner, inputCls, useFeedback } from "@/components/dashboard/ui";
import { can, useAuth } from "@/lib/dashboard/auth";
import { patchRecord, removeRecord, saveRecord, useCollection, useDocument, type Row } from "@/lib/dashboard/data";
import { daysUntil, naira, shortDate, today } from "@/lib/dashboard/format";
import { activeOn, isTemporary, utilisation } from "@/lib/dashboard/ops";
import { STAGES, getDef } from "@/lib/dashboard/registry";
import { cn } from "@/lib/utils";

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <Workspace />
    </Suspense>
  );
}

function Workspace() {
  const id = useSearchParams().get("id");
  const { data: e, loading } = useDocument(id ? `engagements/${id}` : null);
  const staff = useCollection("staff").rows;
  const assignments = useCollection("assignments").rows;
  const tasks = useCollection("tasks").rows;
  const { profile } = useAuth();
  const { toast, confirm } = useFeedback();
  const editable = can(profile?.role, ["operations"]);
  const [editing, setEditing] = useState(false);

  const team = useMemo(() => assignments.filter((a) => a.engagementId === id).sort((a, b) => String(a.startDate).localeCompare(String(b.startDate))), [assignments, id]);
  const myTasks = useMemo(() => tasks.filter((t) => t.engagementId === id).sort((a, b) => Number(a.status === "Done") - Number(b.status === "Done") || String(a.due ?? "9").localeCompare(String(b.due ?? "9"))), [tasks, id]);
  const staffMap = useMemo(() => new Map(staff.map((s) => [s.id, s])), [staff]);

  if (!id) return <Empty title="No engagement selected" action={<Btn href="/dashboard/engagements">All engagements</Btn>} />;
  if (loading) return <Spinner />;
  if (!e) return <Empty title="Engagement not found" text="It may have been deleted." action={<Btn href="/dashboard/engagements">All engagements</Btn>} />;

  const patch = async (p: Record<string, unknown>, msg?: string) => {
    try {
      await patchRecord("engagements", e.id, p);
      if (msg) toast(msg);
    } catch (err) {
      toast(friendly(err), "error");
    }
  };

  const milestones = ((e.milestones as Row[] | undefined) ?? []).map((m) => ({ ...m }));
  const contract = Number(e.contractSum ?? 0);
  const certified = Number(e.certifiedToDate ?? 0);
  const fee = Number(e.feeNaira ?? 0);
  const invoiced = Number(e.invoiced ?? 0);
  const received = Number(e.received ?? 0);
  const lead = e.lead ? staffMap.get(String(e.lead)) : undefined;
  const stageIdx = STAGES.indexOf(String(e.stage) as (typeof STAGES)[number]);

  return (
    <div>
      <Link href="/dashboard/engagements" className="mb-3 inline-flex items-center gap-1.5 text-[13px] text-graphite hover:text-ink">
        <ArrowLeft className="size-4" /> Engagements
      </Link>
      <PageHeader
        title={String(e.title)}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {e.code ? <span className="font-mono text-[12.5px] text-graphite">{String(e.code)}</span> : null}
            <span>{String(e.client ?? "")}</span>
            {e.location ? <span>· {String(e.location)}</span> : null}
            <Badge>{String(e.status ?? "")}</Badge>
            {e.risk ? <Badge>{`${e.risk} risk`}</Badge> : null}
          </span>
        }
        actions={
          editable && (
            <Btn variant="primary" onClick={() => setEditing(true)}>
              <Pencil className="size-4" /> Edit engagement
            </Btn>
          )
        }
      />

      {/* lifecycle stepper */}
      <div className="no-scrollbar mb-6 flex overflow-x-auto rounded-xl border border-rule bg-white">
        {STAGES.map((st, i) => (
          <button
            key={st}
            type="button"
            disabled={!editable}
            onClick={() => patch({ stage: st }, `Moved to ${st}.`)}
            className={cn(
              "relative min-w-[120px] flex-1 border-r border-rule px-4 py-3 text-left last:border-r-0 transition",
              i === stageIdx ? "bg-ink text-white" : i < stageIdx ? "bg-limestone/70 text-ink" : "text-graphite hover:bg-limestone/50",
            )}
          >
            <span className={cn("text-[11px] tabular-nums", i === stageIdx ? "text-brass-bright" : "text-graphite-light")}>{String(i + 1).padStart(2, "0")}</span>
            <span className="mt-0.5 flex items-center gap-1.5 text-[13px] font-[600]">
              {i < stageIdx && <Check className="size-3.5 text-ok" />}
              {st}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Kpi label="Contract sum" value={naira(contract, true)} />
        <Kpi label="Certified to date" value={naira(certified, true)} hint={contract ? `${Math.round((certified / contract) * 100)}% of contract` : undefined} />
        <Kpi label="Our fee" value={naira(fee, true)} hint={fee ? `${Math.round((invoiced / fee) * 100)}% invoiced` : undefined} />
        <Kpi label="Fee outstanding" value={naira(Math.max(0, invoiced - received), true)} tone={invoiced - received > 0 ? "warn" : undefined} hint={e.nextValuation ? `Next valuation ${shortDate(e.nextValuation)}` : undefined} />
        <div className="col-span-2 flex items-center gap-4 rounded-xl border border-rule bg-white p-4 lg:col-span-1">
          <Ring value={Number(e.progress ?? 0)} size={72} />
          <div className="flex-1">
            <p className="text-[12.5px] font-[600] text-graphite">Progress</p>
            {editable && (
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                defaultValue={Number(e.progress ?? 0)}
                onMouseUp={(ev) => patch({ progress: Number((ev.target as HTMLInputElement).value) })}
                onTouchEnd={(ev) => patch({ progress: Number((ev.target as HTMLInputElement).value) })}
                onKeyUp={(ev) => patch({ progress: Number((ev.target as HTMLInputElement).value) })}
                className="mt-2 w-full accent-[var(--color-brass)]"
              />
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <TeamCard engagementId={e.id} team={team} staff={staff} staffMap={staffMap} assignments={assignments} editable={editable} />
          <TasksCard engagementId={e.id} tasks={myTasks} staff={staff} staffMap={staffMap} editable={can(profile?.role, ["operations", "editor", "academy"])} />
        </div>

        <div className="space-y-6">
          <Card title="Milestones">
            {milestones.length ? (
              <ul className="space-y-1">
                {milestones.map((m, i) => (
                  <li key={i} className="group flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-limestone/60">
                    <button
                      type="button"
                      disabled={!editable}
                      onClick={() => patch({ milestones: milestones.map((x, k) => (k === i ? { ...x, done: !x.done } : x)) })}
                      className={cn("flex size-5 shrink-0 items-center justify-center rounded-md border transition", Boolean(m.done) ? "border-ok bg-ok text-white" : "border-rule bg-white hover:border-ink")}
                      aria-label={m.done ? "Mark not done" : "Mark done"}
                    >
                      {m.done ? <Check className="size-3.5" /> : null}
                    </button>
                    <span className={cn("flex-1 text-[13.5px]", Boolean(m.done) && "text-graphite line-through")}>{String(m.title ?? "")}</span>
                    {m.date ? <span className={cn("text-[12px] tabular-nums", !m.done && daysUntil(m.date) < 0 ? "text-risk" : "text-graphite")}>{shortDate(m.date)}</span> : null}
                    {editable && (
                      <button type="button" aria-label="Remove milestone" onClick={() => patch({ milestones: milestones.filter((_, k) => k !== i) })} className="text-graphite-light opacity-0 transition hover:text-risk group-hover:opacity-100">
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13.5px] text-graphite">No milestones yet.</p>
            )}
            {editable && <AddMilestone onAdd={(m) => patch({ milestones: [...milestones, m] }, "Milestone added.")} />}
          </Card>

          <Card title="Details">
            <dl className="space-y-3 text-[13.5px]">
              {[
                ["Lead", lead ? String(lead.name) : "—"],
                ["Client type", e.clientType],
                ["Sector", e.sector],
                ["Start", shortDate(e.startDate)],
                ["Target completion", shortDate(e.endDate)],
                ["Services", Array.isArray(e.services) ? (e.services as string[]).join(", ") : "—"],
              ].map(([k, v]) => (
                <div key={String(k)} className="flex justify-between gap-4">
                  <dt className="text-graphite">{String(k)}</dt>
                  <dd className="text-right text-ink">{v ? String(v) : "—"}</dd>
                </div>
              ))}
            </dl>
            {e.description ? <p className="mt-4 whitespace-pre-line border-t border-rule pt-4 text-[13.5px] leading-relaxed text-graphite">{String(e.description)}</p> : null}
          </Card>

          {editable && (
            <button
              type="button"
              onClick={async () => {
                if (!(await confirm({ title: "Delete this engagement?", text: "Its assignments and tasks stay in their lists. This can't be undone.", danger: true, confirmLabel: "Delete" }))) return;
                await removeRecord("engagements", e.id);
                window.location.href = "/dashboard/engagements";
              }}
              className="text-[13px] font-[600] text-risk hover:underline"
            >
              Delete engagement
            </button>
          )}
        </div>
      </div>

      <RecordEditor def={getDef("engagements")!} record={e} open={editing} onClose={() => setEditing(false)} />
    </div>
  );
}

function Kpi({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "warn" }) {
  return (
    <div className="rounded-xl border border-rule bg-white p-4">
      <p className="text-[12.5px] font-[600] text-graphite">{label}</p>
      <p className={cn("mt-1.5 text-[22px] font-[700] tabular-nums", tone === "warn" ? "text-warn" : "text-ink")}>{value}</p>
      {hint && <p className="mt-1 text-[12px] text-graphite">{hint}</p>}
    </div>
  );
}

function AddMilestone({ onAdd }: { onAdd: (m: Record<string, unknown>) => void }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  return (
    <form
      className="mt-3 flex gap-2 border-t border-rule pt-3"
      onSubmit={(ev) => {
        ev.preventDefault();
        if (!title.trim()) return;
        onAdd({ title: title.trim(), date: date || null, done: false });
        setTitle("");
        setDate("");
      }}
    >
      <input className={cn(inputCls, "h-9")} placeholder="Add a milestone" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input className={cn(inputCls, "h-9 w-36")} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <Btn type="submit" size="sm" variant="primary" className="h-9">
        <Plus className="size-4" />
      </Btn>
    </form>
  );
}

function TeamCard({ engagementId, team, staff, staffMap, assignments, editable }: { engagementId: string; team: Row[]; staff: Row[]; staffMap: Map<string, Row>; assignments: Row[]; editable: boolean }) {
  const { toast } = useFeedback();
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ staffId: "", role: "", startDate: today(), endDate: "", allocation: 100, rate: "" });
  const candidates = useMemo(
    () =>
      staff
        .filter((s) => s.status !== "Ended")
        .map((s) => ({ s, util: utilisation(s, assignments) }))
        .sort((a, b) => a.util - b.util),
    [staff, assignments],
  );
  const current = team.filter((a) => activeOn(a) || String(a.startDate) > today());
  const past = team.filter((a) => !current.includes(a));

  const add = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!f.staffId || !f.role.trim()) return toast("Choose a person and their role.", "error");
    try {
      await saveRecord("assignments", { engagementId, staffId: f.staffId, role: f.role.trim(), startDate: f.startDate, endDate: f.endDate || null, allocation: Number(f.allocation), rate: f.rate ? Number(f.rate) : null, status: f.startDate > today() ? "Planned" : "Active" });
      const s = staffMap.get(f.staffId);
      if (s && s.status === "Available") await patchRecord("staff", f.staffId, { status: "Active" });
      toast(`${s?.name ?? "Person"} added to the team.`);
      setF({ staffId: "", role: "", startDate: today(), endDate: "", allocation: 100, rate: "" });
      setAdding(false);
    } catch (e) {
      toast(friendly(e), "error");
    }
  };

  const release = async (a: Row) => {
    try {
      await patchRecord("assignments", a.id, { status: "Released", endDate: today() });
      toast("Released from the engagement.");
    } catch (e) {
      toast(friendly(e), "error");
    }
  };

  const Row1 = ({ a, faded }: { a: Row; faded?: boolean }) => {
    const s = staffMap.get(String(a.staffId));
    const ends = a.endDate ? daysUntil(a.endDate) : Infinity;
    return (
      <li className={cn("flex items-center gap-3 px-5 py-3", faded && "opacity-60")}>
        <Avatar name={s?.name} src={s?.photo} size={36} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[14px] font-[600] text-ink">
            <Link href={`/dashboard/staff?open=${s?.id}`} className="truncate hover:underline">
              {String(s?.name ?? "Unknown")}
            </Link>
            {s && isTemporary(s) && <Badge tone="warn">{String(s.type)}</Badge>}
          </p>
          <p className="truncate text-[12.5px] text-graphite">
            {String(a.role ?? "")} · {Number(a.allocation ?? 100)}% · {shortDate(a.startDate)} – {a.endDate ? shortDate(a.endDate) : "open"}
            {a.rate ? ` · ${naira(a.rate)}${s?.rateUnit ? `/${String(s.rateUnit).toLowerCase()}` : ""}` : ""}
          </p>
        </div>
        {!faded && ends <= 14 && <span className={cn("text-[12px] font-[600]", ends < 0 ? "text-risk" : "text-warn")}>{ends < 0 ? "Overran" : `${ends}d left`}</span>}
        {faded ? <Badge>{String(a.status ?? "")}</Badge> : editable && (
          <button type="button" onClick={() => release(a)} title="Release from engagement" className="rounded-md p-1.5 text-graphite hover:bg-limestone hover:text-risk">
            <UserMinus className="size-4" />
          </button>
        )}
      </li>
    );
  };

  return (
    <Card
      title={`Project team · ${current.length}`}
      pad={false}
      action={
        editable && (
          <Btn size="sm" variant={adding ? "secondary" : "primary"} onClick={() => setAdding((x) => !x)}>
            {adding ? "Cancel" : (<><Plus className="size-4" /> Add to team</>)}
          </Btn>
        )
      }
    >
      {adding && (
        <form onSubmit={add} className="grid gap-3 border-b border-rule bg-limestone/50 p-5 sm:grid-cols-6">
          <label className="sm:col-span-3">
            <span className="mb-1 block text-[12px] font-[600] text-graphite">Person</span>
            <select className={inputCls} value={f.staffId} onChange={(e) => setF({ ...f, staffId: e.target.value })}>
              <option value="">Choose — least booked first</option>
              {candidates.map(({ s, util }) => (
                <option key={s.id} value={s.id}>
                  {String(s.name)} · {String(s.type ?? "")} · {util}% booked
                </option>
              ))}
            </select>
          </label>
          <label className="sm:col-span-3">
            <span className="mb-1 block text-[12px] font-[600] text-graphite">Role on this engagement</span>
            <input className={inputCls} value={f.role} placeholder="Site QS, M&E supervisor…" onChange={(e) => setF({ ...f, role: e.target.value })} />
          </label>
          <label className="sm:col-span-2">
            <span className="mb-1 block text-[12px] font-[600] text-graphite">From</span>
            <input className={inputCls} type="date" value={f.startDate} onChange={(e) => setF({ ...f, startDate: e.target.value })} />
          </label>
          <label className="sm:col-span-2">
            <span className="mb-1 block text-[12px] font-[600] text-graphite">To</span>
            <input className={inputCls} type="date" value={f.endDate} onChange={(e) => setF({ ...f, endDate: e.target.value })} />
          </label>
          <label>
            <span className="mb-1 block text-[12px] font-[600] text-graphite">Time %</span>
            <input className={inputCls} type="number" min={5} max={100} step={5} value={f.allocation} onChange={(e) => setF({ ...f, allocation: Number(e.target.value) })} />
          </label>
          <label>
            <span className="mb-1 block text-[12px] font-[600] text-graphite">Rate ₦</span>
            <input className={inputCls} type="number" min={0} value={f.rate} onChange={(e) => setF({ ...f, rate: e.target.value })} />
          </label>
          <div className="flex items-center justify-between gap-3 sm:col-span-6">
            <Link href="/dashboard/staff?new=1" className="text-[12.5px] font-[600] text-brass">
              + Register new temporary staff
            </Link>
            <Btn type="submit" variant="primary">
              Add to team
            </Btn>
          </div>
        </form>
      )}
      {current.length ? <ul className="divide-y divide-rule">{current.map((a) => <Row1 key={a.id} a={a} />)}</ul> : !adding && <p className="px-5 py-8 text-center text-[13.5px] text-graphite">No one is assigned yet.</p>}
      {past.length > 0 && (
        <details className="border-t border-rule">
          <summary className="cursor-pointer px-5 py-3 text-[12.5px] font-[600] text-graphite">Past team members · {past.length}</summary>
          <ul className="divide-y divide-rule">{past.map((a) => <Row1 key={a.id} a={a} faded />)}</ul>
        </details>
      )}
    </Card>
  );
}

function TasksCard({ engagementId, tasks, staff, staffMap, editable }: { engagementId: string; tasks: Row[]; staff: Row[]; staffMap: Map<string, Row>; editable: boolean }) {
  const { toast } = useFeedback();
  const [title, setTitle] = useState("");
  const [owner, setOwner] = useState("");
  const [due, setDue] = useState("");
  const add = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!title.trim()) return;
    try {
      await saveRecord("tasks", { title: title.trim(), engagementId, assigneeId: owner || null, due: due || null, status: "To do", priority: "Normal" });
      setTitle("");
      setDue("");
    } catch (e) {
      toast(friendly(e), "error");
    }
  };
  const open = tasks.filter((t) => t.status !== "Done").length;
  return (
    <Card title={`Tasks · ${open} open`} pad={false} action={<Link href={`/dashboard/tasks?engagement=${engagementId}`} className="text-[13px] font-[600] text-brass">Board</Link>}>
      {editable && (
        <form onSubmit={add} className="flex flex-col gap-2 border-b border-rule p-4 sm:flex-row">
          <input className={cn(inputCls, "h-9 flex-1")} placeholder="Add a task and press Enter" value={title} onChange={(e) => setTitle(e.target.value)} />
          <select className={cn(inputCls, "h-9 sm:w-44")} value={owner} onChange={(e) => setOwner(e.target.value)}>
            <option value="">Owner</option>
            {staff.filter((s) => s.status !== "Ended").map((s) => (
              <option key={s.id} value={s.id}>
                {String(s.name)}
              </option>
            ))}
          </select>
          <input className={cn(inputCls, "h-9 sm:w-40")} type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          <Btn type="submit" size="sm" variant="primary" className="h-9">
            Add
          </Btn>
        </form>
      )}
      {tasks.length ? (
        <ul className="divide-y divide-rule">
          {tasks.map((t) => {
            const done = t.status === "Done";
            const s = t.assigneeId ? staffMap.get(String(t.assigneeId)) : undefined;
            return (
              <li key={t.id} className="flex items-center gap-3 px-5 py-2.5">
                <button
                  type="button"
                  disabled={!editable}
                  onClick={() => patchRecord("tasks", t.id, { status: done ? "To do" : "Done" }).catch((e) => toast(friendly(e), "error"))}
                  className={cn("flex size-5 shrink-0 items-center justify-center rounded-full border transition", done ? "border-ok bg-ok text-white" : "border-rule hover:border-ink")}
                  aria-label={done ? "Reopen" : "Complete"}
                >
                  {done && <Check className="size-3" />}
                </button>
                <span className={cn("flex-1 truncate text-[13.5px]", done && "text-graphite line-through")}>{String(t.title)}</span>
                {t.priority && t.priority !== "Normal" && !done ? <Badge>{String(t.priority)}</Badge> : null}
                {s ? <Avatar name={s.name} src={s.photo} size={22} /> : null}
                {t.due ? <span className={cn("w-24 text-right text-[12px] tabular-nums", !done && daysUntil(t.due) < 0 ? "text-risk" : "text-graphite")}>{shortDate(t.due)}</span> : <span className="w-24" />}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-5 py-8 text-center text-[13.5px] text-graphite">No tasks yet.</p>
      )}
    </Card>
  );
}
