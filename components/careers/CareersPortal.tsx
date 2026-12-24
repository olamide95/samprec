"use client";

import Link from "next/link";
import { ArrowUpRight, Check, FileText, LogOut, Paperclip } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Field, inputCls, isPhone } from "@/components/forms/fields";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { APPLICANT_STEPS, AVAILABILITY, DISCIPLINES, EXPERIENCE, statusFor } from "@/lib/careers";
import { cn } from "@/lib/utils";
import { CV_MAX_MB, DOC_ACCEPT, DOC_TYPES, openApplicantFile, saveApplicant, uploadApplicantFile, useApplicant, type ApplicantProfile } from "./useApplicant";

/* ============================================================================
 * Careers portal — candidates create a profile, keep their CV and cover letter
 * on file, apply in one click and follow each application's status.
 * ========================================================================== */

const authError = (code: string) =>
  ({
    "auth/invalid-credential": "That email and password don't match.",
    "auth/wrong-password": "That email and password don't match.",
    "auth/user-not-found": "There's no profile with that email yet — create one.",
    "auth/email-already-in-use": "A profile already uses this email. Sign in instead.",
    "auth/weak-password": "Use at least 8 characters for your password.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/too-many-requests": "Too many attempts. Wait a minute and try again.",
  })[code] ?? "Something went wrong. Please try again.";

function AuthPanel() {
  const [mode, setMode] = useState<"in" | "up" | "reset">("up");
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "error" | "ok"; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    try {
      const [a, { auth }] = await Promise.all([import("firebase/auth"), import("@/lib/firebase/client")]);
      if (mode === "reset") {
        await a.sendPasswordResetEmail(auth(), f.email.trim());
        setMsg({ tone: "ok", text: "If a profile uses that email, a reset link is on its way." });
      } else if (mode === "up") {
        if (!f.name.trim()) throw { code: "name" };
        if (f.password.length < 8) throw { code: "auth/weak-password" };
        const cred = await a.createUserWithEmailAndPassword(auth(), f.email.trim(), f.password);
        await a.updateProfile(cred.user, { displayName: f.name.trim() });
        await saveApplicant(cred.user.uid, { name: f.name.trim(), email: f.email.trim().toLowerCase() });
      } else {
        await a.signInWithEmailAndPassword(auth(), f.email.trim(), f.password);
      }
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      setMsg({ tone: "error", text: code === "name" ? "Enter your full name." : authError(code) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[520px] rounded-[3px] border border-rule bg-white p-8 md:p-10">
      <div className="flex gap-1 rounded-[3px] bg-limestone p-1">
        {(["up", "in"] as const).map((m) => (
          <button key={m} type="button" onClick={() => { setMode(m); setMsg(null); }} className={cn("flex-1 rounded-[2px] px-3 py-2 text-[14px] font-semibold", mode === m ? "bg-white text-ink shadow-sm" : "text-graphite")}>
            {m === "up" ? "Create a profile" : "Sign in"}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="mt-7 space-y-5" noValidate>
        {mode === "up" && (
          <Field label="Full name" required>
            <input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" />
          </Field>
        )}
        <Field label="Email" required>
          <input className={inputCls} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" />
        </Field>
        {mode !== "reset" && (
          <Field label="Password" required>
            <input className={inputCls} type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete={mode === "up" ? "new-password" : "current-password"} />
          </Field>
        )}
        {msg && <p className={cn("text-[14px]", msg.tone === "error" ? "text-risk" : "text-ok")}>{msg.text}</p>}
        <MagneticButton type="submit" disabled={busy} className="w-full justify-center">
          {busy ? "Please wait…" : mode === "up" ? "Create my profile" : mode === "in" ? "Sign in" : "Send reset link"}
        </MagneticButton>
        <p className="text-center text-[13.5px] text-graphite">
          {mode === "reset" ? (
            <button type="button" className="font-semibold text-brass underline" onClick={() => setMode("in")}>Back to sign in</button>
          ) : (
            <button type="button" className="font-semibold text-brass underline" onClick={() => setMode("reset")}>Forgotten your password?</button>
          )}
        </p>
      </form>
      <p className="mt-6 border-t border-rule pt-5 text-[13px] leading-relaxed text-graphite">
        Your profile lets you apply with one click, keep your CV and cover letter on file, and see where each application stands. We use it only for recruitment.
      </p>
    </div>
  );
}

function FilePicker({ label, path, name, onPick, busy }: { label: string; path?: string; name?: string; onPick: (f: File) => void; busy: boolean }) {
  return (
    <div className="rounded-[3px] border border-dashed border-rule bg-white px-4 py-4">
      <p className="t-label text-graphite-light">{label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        {path ? (
          <button type="button" onClick={() => openApplicantFile(path)} className="inline-flex items-center gap-2 text-[14px] font-semibold text-ink hover:text-brass">
            <FileText className="size-4 text-brass" /> {name || "View file"}
          </button>
        ) : (
          <span className="text-[14px] text-graphite">Nothing on file</span>
        )}
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 rounded-[2px] px-3 py-1.5 text-[13px] font-semibold ring-1 ring-rule hover:ring-brass">
          <Paperclip className="size-3.5 text-brass" /> {busy ? "Uploading…" : path ? "Replace" : "Upload"}
          <input type="file" accept={DOC_ACCEPT} className="sr-only" disabled={busy} onChange={(e) => e.target.files?.[0] && onPick(e.target.files[0])} />
        </label>
      </div>
    </div>
  );
}

function ProfileForm({ uid, profile }: { uid: string; profile: ApplicantProfile }) {
  const [f, setF] = useState<ApplicantProfile>(profile);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [uploading, setUploading] = useState<"cv" | "cover-letter" | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => setF((x) => ({ ...profile, ...pickDirty(x, profile) })), [profile]);
  const set = (k: keyof ApplicantProfile) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setState("idle");
    setF((x) => ({ ...x, [k]: e.target.value }));
  };

  const upload = async (kind: "cv" | "cover-letter", file: File) => {
    setError(null);
    if (!DOC_TYPES.includes(file.type)) return setError("Upload a PDF or Word document.");
    if (file.size > CV_MAX_MB * 1024 * 1024) return setError(`Files must be under ${CV_MAX_MB} MB.`);
    setUploading(kind);
    try {
      const path = await uploadApplicantFile(uid, kind, file);
      await saveApplicant(uid, kind === "cv" ? { cvPath: path, cvName: file.name } : { coverLetterPath: path, coverLetterName: file.name });
    } catch {
      setError("Upload failed — please try again.");
    } finally {
      setUploading(null);
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!f.name?.trim()) return setError("Enter your full name.");
    if (f.phone && !isPhone(f.phone)) return setError("Enter a valid phone number.");
    setState("saving");
    try {
      const { cvPath: _a, cvName: _b, coverLetterPath: _c, coverLetterName: _d, ...rest } = f;
      void _a; void _b; void _c; void _d;
      await saveApplicant(uid, rest);
      setState("saved");
    } catch {
      setError("Couldn't save — please try again.");
      setState("idle");
    }
  };

  return (
    <form onSubmit={save} className="grid gap-5 sm:grid-cols-2" noValidate>
      <Field label="Full name" required>
        <input className={inputCls} value={f.name ?? ""} onChange={set("name")} />
      </Field>
      <Field label="Phone">
        <input className={inputCls} type="tel" value={f.phone ?? ""} onChange={set("phone")} />
      </Field>
      <Field label="Discipline">
        <select className={inputCls} value={f.discipline ?? ""} onChange={set("discipline")}>
          <option value="">Choose…</option>
          {DISCIPLINES.map((o) => <option key={o}>{o}</option>)}
        </select>
      </Field>
      <Field label="Experience">
        <select className={inputCls} value={f.experience ?? ""} onChange={set("experience")}>
          <option value="">Choose…</option>
          {EXPERIENCE.map((o) => <option key={o}>{o}</option>)}
        </select>
      </Field>
      <Field label="Available for">
        <select className={inputCls} value={f.availability ?? ""} onChange={set("availability")}>
          <option value="">Choose…</option>
          {AVAILABILITY.map((o) => <option key={o}>{o}</option>)}
        </select>
      </Field>
      <Field label="Based in">
        <input className={inputCls} value={f.location ?? ""} onChange={set("location")} placeholder="City, country" />
      </Field>
      <Field label="Professional headline" className="sm:col-span-2">
        <input className={inputCls} value={f.headline ?? ""} onChange={set("headline")} placeholder="e.g. MNIQS quantity surveyor, 7 years on hospitality and oil & gas projects" />
      </Field>
      <Field label="LinkedIn or portfolio" className="sm:col-span-2">
        <input className={inputCls} value={f.linkedin ?? ""} onChange={set("linkedin")} placeholder="https://" />
      </Field>
      <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
        <FilePicker label="CV (PDF or Word)" path={profile.cvPath} name={profile.cvName} busy={uploading === "cv"} onPick={(file) => upload("cv", file)} />
        <FilePicker label="Cover letter (optional file)" path={profile.coverLetterPath} name={profile.coverLetterName} busy={uploading === "cover-letter"} onPick={(file) => upload("cover-letter", file)} />
      </div>
      <Field label="Standard cover letter" className="sm:col-span-2">
        <textarea className={inputCls} rows={6} value={f.coverLetter ?? ""} onChange={set("coverLetter")} placeholder="Used when you apply — you can tailor it for each role." />
      </Field>
      {error && <p className="text-[14px] text-risk sm:col-span-2">{error}</p>}
      <div className="flex items-center gap-4 sm:col-span-2">
        <MagneticButton type="submit" disabled={state === "saving"}>{state === "saving" ? "Saving…" : "Save profile"}</MagneticButton>
        {state === "saved" && <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-ok"><Check className="size-4" /> Saved</span>}
      </div>
    </form>
  );
}

/** Keeps what the person is typing when the profile document updates (e.g. after an upload). */
function pickDirty(current: ApplicantProfile, incoming: ApplicantProfile): ApplicantProfile {
  const out: ApplicantProfile = {};
  for (const k of ["name", "phone", "discipline", "experience", "availability", "location", "headline", "linkedin", "coverLetter"] as const) {
    if (current[k] !== undefined && current[k] !== incoming[k]) out[k] = current[k];
  }
  return out;
}

interface AppRow {
  id: string;
  role?: string;
  status?: string;
  createdAt?: { toDate?: () => Date };
  statusHistory?: { status: string; at: string }[];
}

function Applications({ uid }: { uid: string }) {
  const [rows, setRows] = useState<AppRow[] | null>(null);
  useEffect(() => {
    let unsub: (() => void) | undefined;
    (async () => {
      const [{ collection, onSnapshot, query, where }, { db }] = await Promise.all([import("firebase/firestore"), import("@/lib/firebase/client")]);
      unsub = onSnapshot(
        query(collection(db(), "applications"), where("applicantUid", "==", uid)),
        (s) => setRows(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppRow, "id">) }))),
        () => setRows([]),
      );
    })();
    return () => unsub?.();
  }, [uid]);

  const sorted = useMemo(() => [...(rows ?? [])].sort((a, b) => (b.createdAt?.toDate?.().getTime() ?? 0) - (a.createdAt?.toDate?.().getTime() ?? 0)), [rows]);
  if (rows === null) return <p className="text-[15px] text-graphite">Loading your applications…</p>;
  if (!sorted.length)
    return (
      <div className="rounded-[3px] border border-rule bg-white p-8">
        <p className="text-[16px] text-ink">You haven't applied for anything yet.</p>
        <p className="mt-2 text-[15px] text-graphite">Browse open roles, or send a general application to join our talent pool.</p>
        <div className="mt-5">
          <MagneticButton href="/careers#apply" variant="outline">See open roles</MagneticButton>
        </div>
      </div>
    );

  return (
    <ul className="space-y-4">
      {sorted.map((a) => {
        const st = statusFor(a.status);
        const last = APPLICANT_STEPS.length - 1;
        const closed = st.step === last;
        const final = a.status === "Hired" || a.status === "Offer";
        return (
          <li key={a.id} className="rounded-[3px] border border-rule bg-white p-6 md:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="t-title text-[22px] text-ink">{a.role || "General application"}</p>
                <p className="mt-1 text-[13.5px] text-graphite">Applied {a.createdAt?.toDate?.().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) ?? "recently"}</p>
              </div>
              <span className={cn("t-label rounded-[2px] px-2.5 py-1", final ? "bg-ok/10 text-ok" : closed ? "bg-limestone text-graphite" : "bg-brass-pale text-brass")}>{st.label}</span>
            </div>
            <ol className="mt-6 grid grid-cols-4 gap-1.5 sm:grid-cols-7" aria-label="Progress">
              {APPLICANT_STEPS.map((label, i) => (
                <li key={label}>
                  <span className={cn("block h-1.5 rounded-full", i <= st.step ? (closed && !final ? "bg-graphite-light" : "bg-brass") : "bg-rule")} />
                  <span className={cn("mt-2 block text-[11.5px]", i <= st.step ? "text-ink" : "text-graphite-light")}>{i === last && closed ? st.label : label}</span>
                </li>
              ))}
            </ol>
            <p className="mt-5 max-w-[70ch] text-[15px] leading-relaxed text-graphite">{st.text}</p>
          </li>
        );
      })}
    </ul>
  );
}

export function CareersPortal() {
  const { user, profile, ready } = useApplicant();
  const [tab, setTab] = useState<"applications" | "profile">("applications");

  if (!ready) return <p className="py-16 text-center text-[15px] text-graphite">Loading…</p>;
  if (!user) return <AuthPanel />;

  const complete = Boolean(profile?.cvPath && profile?.phone && profile?.discipline);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-5">
        <div>
          <p className="t-label text-brass">Your careers profile</p>
          <p className="t-title mt-2 text-[clamp(26px,3vw,38px)] text-ink">{profile?.name || user.displayName || user.email}</p>
          <p className="mt-1 text-[14px] text-graphite">{user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/careers" className="inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-2 text-[13px] font-semibold ring-1 ring-rule hover:ring-ink/40">
            Open roles <ArrowUpRight className="size-3.5" />
          </Link>
          <button type="button" onClick={async () => { const [{ signOut }, { auth }] = await Promise.all([import("firebase/auth"), import("@/lib/firebase/client")]); await signOut(auth()); }} className="inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-2 text-[13px] font-semibold text-graphite hover:text-ink">
            <LogOut className="size-3.5" /> Sign out
          </button>
        </div>
      </div>

      {!complete && (
        <p className="mt-6 rounded-[3px] bg-brass-pale px-5 py-4 text-[14.5px] text-ink">
          Finish your profile — add your phone, discipline and CV — so you can apply for roles with one click.{" "}
          <button type="button" className="font-semibold text-brass underline" onClick={() => setTab("profile")}>Complete profile</button>
        </p>
      )}

      <div className="mt-8 flex gap-6 border-b border-rule">
        {(["applications", "profile"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={cn("-mb-px border-b-2 pb-3 text-[15px] font-semibold", tab === t ? "border-brass text-ink" : "border-transparent text-graphite hover:text-ink")}>
            {t === "applications" ? "My applications" : "Profile, CV & cover letter"}
          </button>
        ))}
      </div>
      <div className="mt-8">{tab === "applications" ? <Applications uid={user.uid} /> : <ProfileForm uid={user.uid} profile={profile ?? {}} />}</div>
    </div>
  );
}
