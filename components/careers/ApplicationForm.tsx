"use client";

import Link from "next/link";
import { FileText, Paperclip } from "lucide-react";
import { useEffect, useState } from "react";
import { Field, SuccessPanel, inputCls, isEmail, isPhone } from "@/components/forms/fields";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { saveSubmission } from "@/lib/submit";
import { buildMailto } from "@/lib/utils";
import { company } from "@/data/samprecData";
import { DISCIPLINES, EXPERIENCE } from "@/lib/careers";
import { useApplicant } from "./useApplicant";

const MAX_MB = 8;

export function ApplicationForm({ role, jobSlug }: { role?: string; jobSlug?: string }) {
  const [f, setF] = useState({
    name: "",
    email: "",
    phone: "",
    role: role ?? "",
    discipline: "Quantity Surveying",
    experience: "3–5 years",
    availability: role ? "Permanent" : "Project-based",
    location: "Abuja",
    linkedin: "",
    message: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [letterFile, setLetterFile] = useState<File | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const { user, profile } = useApplicant();

  // Signed-in applicants: start from their careers profile.
  useEffect(() => {
    if (!user || !profile) return;
    setF((x) => ({
      ...x,
      name: x.name || profile.name || user.displayName || "",
      email: x.email || profile.email || user.email || "",
      phone: x.phone || profile.phone || "",
      discipline: profile.discipline || x.discipline,
      experience: profile.experience || x.experience,
      availability: role ? x.availability : profile.availability || x.availability,
      location: profile.location || x.location,
      linkedin: x.linkedin || profile.linkedin || "",
    }));
    setCoverLetter((c) => c || profile.coverLetter || "");
  }, [user, profile, role]);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "mailto">("idle");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((x) => ({ ...x, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!f.name.trim() || !isEmail(f.email) || !isPhone(f.phone)) return setError("Please enter your name, a valid email and a phone number.");
    if (file && file.size > MAX_MB * 1024 * 1024) return setError(`Your CV must be under ${MAX_MB} MB.`);
    if (letterFile && letterFile.size > MAX_MB * 1024 * 1024) return setError(`Your cover letter must be under ${MAX_MB} MB.`);
    // A cover letter is required: typed here, attached as a file, or already on the applicant's profile.
    const hasLetter = coverLetter.trim().length >= 50 || Boolean(letterFile) || Boolean(profile?.coverLetterPath);
    if (!hasLetter) return setError("Please include a cover letter — write it in the box (at least a few sentences) or attach it as a file.");
    setState("sending");

    const put = async (picked: File, kind: string) => {
      try {
        const [{ ref, uploadBytes }, { storage }] = await Promise.all([import("firebase/storage"), import("@/lib/firebase/client")]);
        const safe = picked.name.replace(/[^\w.-]+/g, "_").slice(-80);
        const path = `applications/${Date.now()}-${kind}-${safe}`;
        await uploadBytes(ref(storage(), path), picked, { contentType: picked.type });
        return path;
      } catch {
        return null;
      }
    };
    const cvPath = file ? await put(file, "cv") : profile?.cvPath ?? null;
    const coverLetterPath = letterFile ? await put(letterFile, "cover-letter") : !coverLetter.trim() ? profile?.coverLetterPath ?? null : null;
    const id = await saveSubmission({
      type: "job-application",
      jobSlug: jobSlug ?? null,
      ...f,
      coverLetter: coverLetter.trim() || null,
      cvPath,
      cvName: file?.name ?? profile?.cvName ?? null,
      coverLetterPath,
      coverLetterName: letterFile?.name ?? (coverLetterPath ? profile?.coverLetterName ?? null : null),
      applicantUid: user?.uid ?? null,
      notifyApplicant: true,
      statusHistory: [{ status: "New", at: new Date().toISOString() }],
    });
    if (id) return setState("sent");
    window.location.href = buildMailto(
      company.primaryEmail,
      `Application — ${f.role || "General"} — ${f.name}`,
      Object.entries(f).map(([k, v]) => `${k}: ${v}`).join("\n") + "\n\n(Please attach your CV to this email.)",
    );
    setState("mailto");
  }

  if (state === "sent" || state === "mailto")
    return (
      <SuccessPanel
        sent={state === "sent"}
        sentText={
          user
            ? "Your application is with our people team. Follow its progress in your careers profile — we will also email you whenever it moves."
            : "Your application is with our people team. We will email you as it moves. Create a careers profile with the same email to follow it online."
        }
        mailtoText="Your email app has opened with your details. Attach your CV and send it to complete your application."
      />
    );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <Field label="Full name" required>
        <input className={inputCls} value={f.name} onChange={set("name")} autoComplete="name" />
      </Field>
      <Field label="Email" required>
        <input className={inputCls} type="email" value={f.email} onChange={set("email")} autoComplete="email" />
      </Field>
      <Field label="Phone" required>
        <input className={inputCls} type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" />
      </Field>
      <Field label="Role you are applying for">
        <input className={inputCls} value={f.role} onChange={set("role")} placeholder="e.g. Quantity Surveyor" />
      </Field>
      <Field label="Discipline">
        <select className={inputCls} value={f.discipline} onChange={set("discipline")}>
          {DISCIPLINES.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </Field>
      <Field label="Experience">
        <select className={inputCls} value={f.experience} onChange={set("experience")}>
          {EXPERIENCE.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </Field>
      <Field label="Available for">
        <select className={inputCls} value={f.availability} onChange={set("availability")}>
          {["Permanent", "Project-based", "Either"].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </Field>
      <Field label="Based in">
        <input className={inputCls} value={f.location} onChange={set("location")} />
      </Field>
      <Field label="LinkedIn or portfolio" className="sm:col-span-2">
        <input className={inputCls} value={f.linkedin} onChange={set("linkedin")} placeholder="https://" />
      </Field>
      <Field label="Cover letter" required className="sm:col-span-2">
        <textarea className={inputCls} rows={6} value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} placeholder="Why this role, the projects you have worked on (sector, value, your part), certifications such as MNIQS or RICS, and your notice period." />
      </Field>
      <Field label="Anything else" className="sm:col-span-2">
        <textarea className={inputCls} rows={2} value={f.message} onChange={set("message")} placeholder="Optional — availability, salary expectations, preferred location…" />
      </Field>
      <label className="flex cursor-pointer items-center gap-3 rounded-[3px] border border-dashed border-rule bg-white px-4 py-4 text-[14px] text-graphite hover:border-brass">
        <Paperclip className="size-4 text-brass" />
        <span className="flex-1 truncate">{file ? file.name : profile?.cvPath ? `Using your CV on file (${profile.cvName ?? "CV"}) — attach to replace` : `Attach your CV (PDF or Word, up to ${MAX_MB} MB)`}</span>
        <input type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>
      <label className="flex cursor-pointer items-center gap-3 rounded-[3px] border border-dashed border-rule bg-white px-4 py-4 text-[14px] text-graphite hover:border-brass">
        <FileText className="size-4 text-brass" />
        <span className="flex-1 truncate">{letterFile ? letterFile.name : profile?.coverLetterPath ? `Cover letter on file: ${profile.coverLetterName ?? "attached"} (or attach a new one)` : "Or attach your cover letter as a file"}</span>
        <input type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={(e) => setLetterFile(e.target.files?.[0] ?? null)} />
      </label>
      <p className="text-[13.5px] text-graphite sm:col-span-2">
        {user ? (
          <>Applying as <b className="text-ink">{user.email}</b> — this application will appear in your <Link href="/careers/portal" className="font-semibold text-brass underline">careers profile</Link>.</>
        ) : (
          <>Want to track this application? <Link href="/careers/portal" className="font-semibold text-brass underline">Create a careers profile</Link> first — it takes a minute.</>
        )}
      </p>
      {error && <p className="text-[14px] text-risk sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2">
        <MagneticButton type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Submit application"}
        </MagneticButton>
      </div>
    </form>
  );
}
