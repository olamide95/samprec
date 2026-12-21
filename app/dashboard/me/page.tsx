"use client";

import { CheckCircle2, ClipboardCheck, Download, FileText, FolderOpen, GraduationCap, Plus, Search, Star, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { friendly } from "@/components/dashboard/RecordEditor";
import { Avatar, Badge, Btn, Card, Drawer, Empty, PageHeader, Progress, Spinner, Tabs, inputCls, useFeedback } from "@/components/dashboard/ui";
import { Markdown } from "@/components/ui/Markdown";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { useAuth } from "@/lib/dashboard/auth";
import { fileNameOf, logActivity, patchRecord, privateFileUrl, saveRecord, setRecord, useCollection, useQuery, type Row } from "@/lib/dashboard/data";
import { shortDate as fmtDate } from "@/lib/dashboard/format";
import { DOC_CATEGORIES, RATINGS, RATING_CRITERIA, REVIEW_PERIODS, REVIEW_TYPES, ratingValue } from "@/lib/dashboard/registry";
import { cn } from "@/lib/utils";

/* ============================================================================
 * My workspace — every employee's home in the console: policies, SOPs and
 * templates to download, internal training, their own reviews and, for
 * supervisors, their team. Access is by sign-in email, matched to People.
 * ========================================================================== */

const SHARED = ["Shared with staff", "Acknowledged", "Closed"];
const TABS = ["Documents & templates", "Training", "My reviews", "My team"] as const;
type Tab = (typeof TABS)[number];

const s = (v: unknown) => (v == null ? "" : String(v));

async function openFile(path: string, toast: (m: string, t?: "error") => void) {
  try {
    window.open(await privateFileUrl(path), "_blank", "noopener");
  } catch {
    toast("Couldn't open the file. Ask HR to check your access.", "error");
  }
}

export default function MyWorkspacePage() {
  const { profile } = useAuth();
  const email = (profile?.email ?? "").toLowerCase();
  const uid = profile?.uid ?? "";
  const [tab, setTab] = useState<Tab>("Documents & templates");

  const me = useQuery(email ? "staff" : null, [["email", "==", email]]);
  const team = useQuery(email ? "staff" : null, [["supervisorEmail", "==", email]]);
  const record = me.rows[0];

  const docs = useCollection("documents");
  const acks = useQuery(uid ? "documentAcks" : null, [["uid", "==", uid]]);
  const trainings = useCollection("trainings");
  const progress = useQuery(uid ? "trainingProgress" : null, [["uid", "==", uid]]);
  const myReviews = useQuery(email ? "reviews" : null, [["staffEmail", "==", email], ["status", "in", SHARED]]);
  const teamReviews = useQuery(email ? "reviews" : null, [["supervisorEmail", "==", email]]);

  const liveTrainings = useMemo(() => trainings.rows.filter((t) => t.status === "Live").sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99)), [trainings.rows]);
  const done = useMemo(() => new Set(progress.rows.filter((p) => p.completedAt).map((p) => s(p.trainingId))), [progress.rows]);
  const mandatory = liveTrainings.filter((t) => t.mandatory);
  const mandatoryDone = mandatory.filter((t) => done.has(t.id)).length;
  const toAck = docs.rows.filter((d) => d.status === "Active" && d.mustAcknowledge && !acks.rows.some((a) => a.documentId === d.id));
  const pendingReviews = myReviews.rows.filter((r) => r.status === "Shared with staff");

  const tabs = (team.rows.length ? TABS : TABS.filter((t) => t !== "My team")) as readonly Tab[];

  if (!profile) return <Spinner />;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: "Overview" }, { label: "My workspace" }]}
        title={`Hello, ${profile.name.split(" ")[0]}`}
        description="Policies, procedures and templates, your training, your reviews — and your team if you supervise anyone."
      />

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <Card>
          <div className="flex items-center gap-3">
            <Avatar name={profile.name} src={record?.photo ?? profile.photo} size={44} />
            <div className="min-w-0">
              <p className="truncate text-[14.5px] font-[650] text-ink">{record ? s(record.title) || "Team member" : "Not linked yet"}</p>
              <p className="truncate text-[12.5px] text-graphite">{record?.supervisorName ? `Supervisor: ${s(record.supervisorName)}` : record ? s(record.department) || s(record.discipline) : "Ask HR to add your sign-in email in People."}</p>
            </div>
          </div>
        </Card>
        <Card>
          <p className="text-[12px] font-[650] uppercase tracking-[0.08em] text-graphite">Mandatory training</p>
          <p className="mt-1 text-[22px] font-[700] tabular-nums text-ink">
            {mandatoryDone}/{mandatory.length || 0}
          </p>
          <Progress value={mandatory.length ? (mandatoryDone / mandatory.length) * 100 : 100} tone={mandatoryDone === mandatory.length ? "ok" : "warn"} />
        </Card>
        <Card>
          <p className="text-[12px] font-[650] uppercase tracking-[0.08em] text-graphite">Documents to confirm</p>
          <p className={cn("mt-1 text-[22px] font-[700] tabular-nums", toAck.length ? "text-warn" : "text-ok")}>{toAck.length}</p>
          <p className="text-[12.5px] text-graphite">{toAck.length ? "Read and confirm in Documents" : "All read"}</p>
        </Card>
        <Card>
          <p className="text-[12px] font-[650] uppercase tracking-[0.08em] text-graphite">Reviews awaiting you</p>
          <p className={cn("mt-1 text-[22px] font-[700] tabular-nums", pendingReviews.length ? "text-warn" : "text-ink")}>{pendingReviews.length}</p>
          <p className="text-[12.5px] text-graphite">{team.rows.length ? `You supervise ${team.rows.length}` : "Acknowledge in My reviews"}</p>
        </Card>
      </div>

      <Tabs
        tabs={tabs}
        value={tab}
        onChange={setTab}
        counts={{ "Documents & templates": docs.rows.filter((d) => d.status === "Active").length, Training: liveTrainings.length, "My reviews": myReviews.rows.length, "My team": team.rows.length }}
      />

      <div className="mt-5">
        {tab === "Documents & templates" && <DocumentsTab rows={docs.rows} loading={docs.loading} acks={acks.rows} uid={uid} email={email} name={profile.name} />}
        {tab === "Training" && <TrainingTab rows={liveTrainings} loading={trainings.loading} progress={progress.rows} uid={uid} email={email} name={profile.name} />}
        {tab === "My reviews" && <MyReviewsTab rows={myReviews.rows} loading={myReviews.loading} />}
        {tab === "My team" && <TeamTab team={team.rows} reviews={teamReviews.rows} me={record} email={email} name={profile.name} />}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- documents -- */

function DocumentsTab({ rows, loading, acks, uid, email, name }: { rows: Row[]; loading: boolean; acks: Row[]; uid: string; email: string; name: string }) {
  const { toast } = useFeedback();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("All");
  const active = rows.filter((d) => d.status === "Active");
  const cats = ["All", ...DOC_CATEGORIES.filter((c) => active.some((d) => d.category === c))];
  const list = active
    .filter((d) => cat === "All" || d.category === cat)
    .filter((d) => !q || `${s(d.title)} ${s(d.reference)} ${s(d.description)}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => s(a.title).localeCompare(s(b.title)));

  const confirmRead = async (d: Row) => {
    try {
      await setRecord("documentAcks", `${uid}_${d.id}`, { uid, email, name, documentId: d.id, title: s(d.title), version: s(d.version), acknowledgedAt: new Date().toISOString() });
      toast("Thanks — recorded that you have read it.");
    } catch (e) {
      toast(friendly(e), "error");
    }
  };

  if (loading) return <Spinner />;
  if (!active.length) return <Empty icon={<FolderOpen className="size-5" />} title="No documents yet" text="HR policies, SOPs and site templates published by HR appear here." />;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative md:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-graphite" />
          <input className={cn(inputCls, "pl-9")} placeholder="Search documents" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="flex flex-wrap gap-1.5">
          {cats.map((c) => (
            <button key={c} type="button" onClick={() => setCat(c)} className={cn("rounded-full px-3 py-1.5 text-[12.5px] font-[600]", cat === c ? "bg-ink text-white" : "bg-white text-graphite ring-1 ring-rule hover:ring-ink/40")}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <Card pad={false}>
        <ul className="divide-y divide-rule">
          {list.map((d) => {
            const acked = acks.some((a) => a.documentId === d.id);
            return (
              <li key={d.id} className="flex flex-col gap-3 px-5 py-4 md:flex-row md:items-center">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-limestone text-brass">
                  <FileText className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-[14.5px] font-[650] text-ink">
                    {s(d.title)}
                    {d.reference ? <span className="font-mono text-[11.5px] font-[500] text-graphite">{s(d.reference)}</span> : null}
                    {d.mustAcknowledge ? <Badge tone={acked ? "ok" : "warn"}>{acked ? "Read" : "Please confirm"}</Badge> : null}
                  </p>
                  <p className="text-[12.5px] text-graphite">
                    {s(d.category)}
                    {d.version ? ` · v${s(d.version)}` : ""}
                    {d.effectiveDate ? ` · effective ${fmtDate(d.effectiveDate)}` : ""}
                    {d.owner ? ` · ${s(d.owner)}` : ""}
                  </p>
                  {d.description ? <p className="mt-1 text-[13px] text-graphite">{s(d.description)}</p> : null}
                </div>
                <div className="flex shrink-0 gap-2">
                  {d.mustAcknowledge && !acked ? (
                    <Btn variant="secondary" onClick={() => confirmRead(d)}>
                      I have read it
                    </Btn>
                  ) : null}
                  {d.file ? (
                    <Btn variant="primary" onClick={() => openFile(s(d.file), toast)}>
                      <Download className="size-4" /> {fileNameOf(s(d.file)).split(".").pop()?.toUpperCase()}
                    </Btn>
                  ) : null}
                </div>
              </li>
            );
          })}
          {!list.length && <li className="px-5 py-10 text-center text-[13.5px] text-graphite">Nothing matches.</li>}
        </ul>
      </Card>
    </div>
  );
}

/* ----------------------------------------------------------- training -- */

function TrainingTab({ rows, loading, progress, uid, email, name }: { rows: Row[]; loading: boolean; progress: Row[]; uid: string; email: string; name: string }) {
  const [open, setOpen] = useState<Row | null>(null);
  const doneAt = (id: string) => progress.find((p) => p.trainingId === id && p.completedAt)?.completedAt;
  if (loading) return <Spinner />;
  if (!rows.length) return <Empty icon={<GraduationCap className="size-5" />} title="No training modules yet" text="Induction, QS practice, site safety and software modules published by HR appear here." />;
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((t) => {
          const d = doneAt(t.id);
          return (
            <button key={t.id} type="button" onClick={() => setOpen(t)} className="group rounded-2xl border border-rule bg-white p-5 text-left transition hover:border-brass hover:shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="muted">{s(t.category)}</Badge>
                {d ? (
                  <span className="inline-flex items-center gap-1 text-[12px] font-[650] text-ok">
                    <CheckCircle2 className="size-4" /> Completed
                  </span>
                ) : t.mandatory ? (
                  <Badge tone="warn">Mandatory</Badge>
                ) : null}
              </div>
              <p className="mt-3 text-[15.5px] font-[700] text-ink group-hover:text-brass">{s(t.title)}</p>
              <p className="mt-1 line-clamp-3 text-[13px] text-graphite">{s(t.summary)}</p>
              <p className="mt-4 text-[12px] text-graphite">
                {t.durationMinutes ? `${s(t.durationMinutes)} min · ` : ""}
                {Array.isArray(t.materials) && t.materials.length ? `${t.materials.length} material${t.materials.length === 1 ? "" : "s"} · ` : ""}
                {Array.isArray(t.checks) && t.checks.length ? `${t.checks.length}-question check` : "Self-paced"}
              </p>
            </button>
          );
        })}
      </div>
      <TrainingDrawer training={open} onClose={() => setOpen(null)} completedAt={open ? doneAt(open.id) : undefined} uid={uid} email={email} name={name} />
    </>
  );
}

function TrainingDrawer({ training, onClose, completedAt, uid, email, name }: { training: Row | null; onClose: () => void; completedAt?: unknown; uid: string; email: string; name: string }) {
  const { toast } = useFeedback();
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);
  const checks = (Array.isArray(training?.checks) ? training!.checks : []) as { question?: string; options?: string[] }[];
  const valid = checks.filter((c) => c.question && Array.isArray(c.options) && c.options.length > 1);
  // Shuffle answer order once per module so the correct one is not always first.
  const shuffled = useMemo(
    () => valid.map((c) => [...(c.options ?? [])].map((o) => ({ o, k: Math.random() })).sort((a, b) => a.k - b.k).map((x) => x.o)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [training?.id],
  );
  const materials = (Array.isArray(training?.materials) ? training!.materials : []) as { label?: string; file?: string }[];

  const complete = async () => {
    if (!training) return;
    const wrong = valid.filter((c, i) => answers[i] !== c.options![0]).length;
    if (valid.length && Object.keys(answers).length < valid.length) return toast("Answer every question first.", "error");
    if (wrong) return toast(`${wrong} answer${wrong === 1 ? " is" : "s are"} not right yet — have another look at the lesson.`, "error");
    setSaving(true);
    try {
      await setRecord("trainingProgress", `${uid}_${training.id}`, { uid, email, name, trainingId: training.id, title: s(training.title), mandatory: Boolean(training.mandatory), completedAt: new Date().toISOString(), score: valid.length ? 100 : null });
      logActivity("completed", "training", s(training.title));
      toast("Module completed — well done.");
      onClose();
    } catch (e) {
      toast(friendly(e), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={Boolean(training)}
      onClose={() => {
        setAnswers({});
        onClose();
      }}
      title={s(training?.title)}
      subtitle={`${s(training?.category)}${training?.durationMinutes ? ` · ${s(training.durationMinutes)} minutes` : ""}`}
      footer={
        completedAt ? (
          <p className="inline-flex items-center gap-2 text-[13.5px] font-[650] text-ok">
            <CheckCircle2 className="size-4" /> Completed {fmtDate(completedAt)}
          </p>
        ) : (
          <Btn variant="copper" loading={saving} onClick={complete}>
            Mark as complete
          </Btn>
        )
      }
    >
      {training && (
        <div className="space-y-6">
          {training.summary ? <p className="text-[15px] leading-relaxed text-ink">{s(training.summary)}</p> : null}
          {training.video ? <VideoPlayer url={s(training.video)} title={s(training.title)} /> : null}
          {training.body ? (
            <Card>
              <Markdown source={s(training.body)} className="prose-samprec" />
            </Card>
          ) : null}
          {materials.length > 0 && (
            <Card title="Materials">
              <ul className="space-y-2">
                {materials.map((m, i) =>
                  m.file ? (
                    <li key={i}>
                      <button type="button" onClick={() => openFile(m.file!, toast)} className="inline-flex items-center gap-2 text-[14px] font-[600] text-ink hover:text-brass">
                        <Download className="size-4 text-brass" /> {m.label || fileNameOf(m.file)}
                      </button>
                    </li>
                  ) : null,
                )}
              </ul>
            </Card>
          )}
          {valid.length > 0 && !completedAt && (
            <Card title="Knowledge check">
              <ol className="space-y-5">
                {valid.map((c, i) => (
                  <li key={i}>
                    <p className="text-[14px] font-[650] text-ink">
                      {i + 1}. {c.question}
                    </p>
                    <div className="mt-2 space-y-1.5">
                      {shuffled[i]?.map((o) => (
                        <label key={o} className="flex cursor-pointer items-center gap-2 text-[14px] text-graphite">
                          <input type="radio" name={`q${i}`} checked={answers[i] === o} onChange={() => setAnswers({ ...answers, [i]: o })} className="accent-[var(--color-brass)]" />
                          {o}
                        </label>
                      ))}
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </div>
      )}
    </Drawer>
  );
}

/* ------------------------------------------------------------ reviews -- */

function Stars({ value }: { value: unknown }) {
  const n = ratingValue(value);
  if (!n) return <span className="text-[12.5px] text-graphite">—</span>;
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${n} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn("size-3.5", i <= n ? "fill-brass text-brass" : "text-rule")} />
      ))}
    </span>
  );
}

function ReviewBody({ r }: { r: Row }) {
  return (
    <div className="space-y-5">
      <Card title="Ratings">
        <dl className="divide-y divide-rule">
          {RATING_CRITERIA.map(([k, label]) => (
            <div key={k} className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-[13.5px] text-graphite">{label}</dt>
              <dd>
                <Stars value={r[k]} />
              </dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-3 py-3">
            <dt className="text-[13.5px] font-[700] text-ink">Overall</dt>
            <dd className="text-[13.5px] font-[650] text-ink">{s(r.overall) || "—"}</dd>
          </div>
        </dl>
      </Card>
      {(["strengths", "improvements", "actions"] as const).map((k) =>
        r[k] ? (
          <Card key={k} title={{ strengths: "Strengths", improvements: "Areas to improve", actions: "Agreed actions" }[k]}>
            <p className="whitespace-pre-line text-[14px] leading-relaxed text-ink">{s(r[k])}</p>
            {k === "actions" && r.followUpDate ? <p className="mt-2 text-[12.5px] text-graphite">Follow-up: {fmtDate(r.followUpDate)}</p> : null}
          </Card>
        ) : null,
      )}
      {r.staffComment ? (
        <Card title="Response">
          <p className="whitespace-pre-line text-[14px] leading-relaxed text-ink">{s(r.staffComment)}</p>
        </Card>
      ) : null}
    </div>
  );
}

function MyReviewsTab({ rows, loading }: { rows: Row[]; loading: boolean }) {
  const { toast } = useFeedback();
  const [open, setOpen] = useState<Row | null>(null);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const list = [...rows].sort((a, b) => s(b.date).localeCompare(s(a.date)));

  const acknowledge = async () => {
    if (!open) return;
    setSaving(true);
    try {
      await patchRecord("reviews", open.id, { status: "Acknowledged", staffComment: comment.trim(), acknowledgedAt: new Date().toISOString() });
      toast("Acknowledged. Your supervisor and HR can see your response.");
      setOpen(null);
    } catch (e) {
      toast(friendly(e), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;
  if (!list.length) return <Empty icon={<ClipboardCheck className="size-5" />} title="No reviews yet" text="When your supervisor shares a review or check-in with you, it appears here." />;
  return (
    <>
      <Card pad={false}>
        <ul className="divide-y divide-rule">
          {list.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => { setOpen(r); setComment(s(r.staffComment)); }} className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-limestone/60">
                <div className="min-w-0 flex-1">
                  <p className="text-[14.5px] font-[650] text-ink">{s(r.type)} {r.period ? `· ${s(r.period)}` : ""}</p>
                  <p className="text-[12.5px] text-graphite">By {s(r.supervisorName) || "your supervisor"} · {fmtDate(r.date)}</p>
                </div>
                <Stars value={r.overall} />
                <Badge tone={r.status === "Shared with staff" ? "warn" : "ok"}>{r.status === "Shared with staff" ? "Awaiting you" : s(r.status)}</Badge>
              </button>
            </li>
          ))}
        </ul>
      </Card>
      <Drawer
        open={Boolean(open)}
        onClose={() => setOpen(null)}
        title={open ? `${s(open.type)}${open.period ? ` · ${s(open.period)}` : ""}` : ""}
        subtitle={open ? `By ${s(open.supervisorName) || "your supervisor"} · ${fmtDate(open.date)}` : ""}
        footer={
          open?.status === "Shared with staff" ? (
            <Btn variant="copper" loading={saving} onClick={acknowledge}>
              Acknowledge review
            </Btn>
          ) : null
        }
      >
        {open && (
          <div className="space-y-5">
            <ReviewBody r={open} />
            {open.status === "Shared with staff" && (
              <Card title="Your response (optional)">
                <textarea className={inputCls} rows={4} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Anything you'd like to add — context, support you need, your own goals." />
                <p className="mt-2 text-[12px] text-graphite">Acknowledging means you have read the review — not necessarily that you agree with all of it.</p>
              </Card>
            )}
          </div>
        )}
      </Drawer>
    </>
  );
}

/* --------------------------------------------------------------- team -- */

const blankReview = () => ({
  type: REVIEW_TYPES[2] as string,
  period: REVIEW_PERIODS.find((p) => p.startsWith(String(new Date().getFullYear())) && p.endsWith(`Q${Math.floor(new Date().getMonth() / 3) + 1}`)) ?? REVIEW_PERIODS[0],
  date: new Date().toISOString().slice(0, 10),
  status: "Draft",
} as Record<string, unknown>);

function TeamTab({ team, reviews, me, email, name }: { team: Row[]; reviews: Row[]; me?: Row; email: string; name: string }) {
  const { toast } = useFeedback();
  const [person, setPerson] = useState<Row | null>(null);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);

  const forPerson = (id: string) => reviews.filter((r) => r.staffId === id).sort((a, b) => s(b.date).localeCompare(s(a.date)));

  const startNew = (p: Row) => {
    setPerson(p);
    setEditing(blankReview());
  };

  const save = async (share: boolean) => {
    if (!person || !editing) return;
    setSaving(true);
    try {
      const { createdAt: _c, updatedAt: _u, createdBy: _b, updatedBy: _ub, ...rest } = editing;
      void _c; void _u; void _b; void _ub;
      const body = {
        ...rest,
        status: share ? "Shared with staff" : s(editing.status) || "Draft",
        staffId: person.id,
        staffName: s(person.name),
        staffEmail: s(person.email),
        supervisorId: me?.id ?? null,
        supervisorName: name,
        supervisorEmail: email,
      };
      await saveRecord("reviews", body, editing.id ? s(editing.id) : undefined);
      logActivity(share ? "shared" : "saved", s(editing.type).toLowerCase(), s(person.name));
      toast(share ? `Shared with ${s(person.name).split(" ")[0]}.` : "Saved as a draft.");
      setEditing(null);
    } catch (e) {
      toast(friendly(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const set = (k: string, v: unknown) => setEditing((e) => ({ ...(e ?? {}), [k]: v }));

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {team.map((p) => {
          const rs = forPerson(p.id);
          const last = rs[0];
          const followUp = rs.find((r) => r.followUpDate && s(r.followUpDate) >= new Date().toISOString().slice(0, 10));
          return (
            <Card key={p.id}>
              <div className="flex items-center gap-3">
                <Avatar name={p.name} src={p.photo} size={42} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-[650] text-ink">{s(p.name)}</p>
                  <p className="truncate text-[12.5px] text-graphite">{s(p.title)}</p>
                </div>
                {last ? <Stars value={last.overall} /> : null}
              </div>
              <p className="mt-3 text-[12.5px] text-graphite">
                {last ? `Last: ${s(last.type).toLowerCase()} on ${fmtDate(last.date)} (${s(last.status).toLowerCase()})` : "No reviews yet"}
                {followUp ? ` · follow-up ${fmtDate(followUp.followUpDate)}` : ""}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Btn variant="primary" onClick={() => startNew(p)}>
                  <Plus className="size-4" /> New review or check-in
                </Btn>
                {rs.length > 0 && (
                  <Btn variant="secondary" onClick={() => { setPerson(p); setEditing(null); }}>
                    History ({rs.length})
                  </Btn>
                )}
              </div>
            </Card>
          );
        })}
      </div>
      {!team.length && <Empty icon={<Users className="size-5" />} title="Nobody reports to you" text="HR sets supervisors in People." />}

      <Drawer
        open={Boolean(person)}
        onClose={() => { setPerson(null); setEditing(null); }}
        title={person ? (editing ? `${editing.id ? "Edit" : "New"} — ${s(person.name)}` : `${s(person.name)} — history`) : ""}
        subtitle={person ? s(person.title) : ""}
        width="max-w-2xl"
        footer={
          editing ? (
            <div className="flex flex-wrap gap-2">
              <Btn variant="secondary" loading={saving} onClick={() => save(false)}>
                Save draft
              </Btn>
              <Btn variant="copper" loading={saving} onClick={() => save(true)}>
                Share with {s(person?.name).split(" ")[0]}
              </Btn>
            </div>
          ) : (
            person && (
              <Btn variant="primary" onClick={() => setEditing(blankReview())}>
                <Plus className="size-4" /> New review or check-in
              </Btn>
            )
          )
        }
      >
        {person && editing && (
          <div className="space-y-5">
            <Card>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] font-[650] text-ink">Type</span>
                  <select className={inputCls} value={s(editing.type)} onChange={(e) => set("type", e.target.value)}>
                    {REVIEW_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] font-[650] text-ink">Period</span>
                  <select className={inputCls} value={s(editing.period)} onChange={(e) => set("period", e.target.value)}>
                    {REVIEW_PERIODS.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] font-[650] text-ink">Date</span>
                  <input type="date" className={inputCls} value={s(editing.date)} onChange={(e) => set("date", e.target.value)} />
                </label>
              </div>
              {editing.type === "Corrective action" && (
                <p className="mt-3 rounded-lg bg-warn/10 px-3 py-2 text-[12.5px] text-ink">
                  Corrective actions should state the expected standard, the support offered and the follow-up date. HR can see every corrective note.
                </p>
              )}
            </Card>
            {!["Commendation"].includes(s(editing.type)) && (
              <Card title="Ratings">
                <div className="grid gap-3 sm:grid-cols-2">
                  {RATING_CRITERIA.map(([k, label]) => (
                    <label key={k} className="block">
                      <span className="mb-1 block text-[12.5px] font-[600] text-ink">{label}</span>
                      <select className={inputCls} value={s(editing[k])} onChange={(e) => set(k, e.target.value)}>
                        <option value="">—</option>
                        {RATINGS.map((r) => <option key={r}>{r}</option>)}
                      </select>
                    </label>
                  ))}
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block text-[12.5px] font-[700] text-ink">Overall</span>
                    <select className={inputCls} value={s(editing.overall)} onChange={(e) => set("overall", e.target.value)}>
                      <option value="">—</option>
                      {RATINGS.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </label>
                </div>
              </Card>
            )}
            <Card title="Feedback">
              <div className="space-y-4">
                {([
                  ["strengths", "What went well", "Specific work, e.g. the BOQ for Block C was accurate and on time."],
                  ["improvements", "What to improve", "Be specific and fair — the standard expected and where it fell short."],
                  ["actions", "Agreed actions", "What happens next, who supports it, and by when."],
                ] as const).map(([k, label, ph]) => (
                  <label key={k} className="block">
                    <span className="mb-1.5 block text-[12.5px] font-[650] text-ink">{label}</span>
                    <textarea className={inputCls} rows={3} placeholder={ph} value={s(editing[k])} onChange={(e) => set(k, e.target.value)} />
                  </label>
                ))}
                <label className="block sm:w-60">
                  <span className="mb-1.5 block text-[12.5px] font-[650] text-ink">Follow-up date</span>
                  <input type="date" className={inputCls} value={s(editing.followUpDate)} onChange={(e) => set("followUpDate", e.target.value)} />
                </label>
              </div>
            </Card>
          </div>
        )}
        {person && !editing && (
          <ul className="space-y-3">
            {forPerson(person.id).map((r) => (
              <li key={r.id}>
                <Card
                  title={`${s(r.type)} · ${s(r.period)}`}
                  action={
                    <span className="flex items-center gap-2">
                      <Badge tone={r.status === "Acknowledged" ? "ok" : r.status === "Draft" ? "muted" : "warn"}>{s(r.status)}</Badge>
                      {r.status !== "Closed" && (
                        <button type="button" className="text-[12.5px] font-[650] text-brass hover:underline" onClick={() => setEditing({ ...r })}>
                          Edit
                        </button>
                      )}
                    </span>
                  }
                >
                  <p className="mb-3 text-[12.5px] text-graphite">{fmtDate(r.date)}</p>
                  <ReviewBody r={r} />
                </Card>
              </li>
            ))}
          </ul>
        )}
      </Drawer>
    </>
  );
}
