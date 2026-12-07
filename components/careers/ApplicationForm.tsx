"use client";

import { Paperclip } from "lucide-react";
import { useState } from "react";
import { Field, SuccessPanel, inputCls, isEmail, isPhone } from "@/components/forms/fields";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { saveSubmission } from "@/lib/submit";
import { buildMailto } from "@/lib/utils";
import { company } from "@/data/samprecData";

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
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "mailto">("idle");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((x) => ({ ...x, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!f.name.trim() || !isEmail(f.email) || !isPhone(f.phone)) return setError("Please enter your name, a valid email and a phone number.");
    if (file && file.size > MAX_MB * 1024 * 1024) return setError(`Your CV must be under ${MAX_MB} MB.`);
    setState("sending");

    let cvPath: string | null = null;
    if (file) {
      try {
        const [{ ref, uploadBytes }, { storage }] = await Promise.all([import("firebase/storage"), import("@/lib/firebase/client")]);
        const safe = file.name.replace(/[^\w.-]+/g, "_").slice(-80);
        cvPath = `applications/${Date.now()}-${safe}`;
        await uploadBytes(ref(storage(), cvPath), file, { contentType: file.type });
      } catch {
        cvPath = null;
      }
    }
    const id = await saveSubmission({ type: "job-application", jobSlug: jobSlug ?? null, ...f, cvPath, cvName: file?.name ?? null });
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
        sentText="Your application is with our people team. If your profile fits a current or upcoming engagement, we will contact you."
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
          {["Quantity Surveying", "Project Management", "M&E Engineering", "Architecture", "Civil / Structural", "Site Supervision", "BIM / Digital", "Training & Facilitation", "Administration", "Other"].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </Field>
      <Field label="Experience">
        <select className={inputCls} value={f.experience} onChange={set("experience")}>
          {["Graduate / NYSC", "1–2 years", "3–5 years", "6–10 years", "10+ years"].map((o) => (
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
      <Field label="A short note" className="sm:col-span-2">
        <textarea className={inputCls} rows={4} value={f.message} onChange={set("message")} placeholder="Projects you have worked on, certifications, notice period…" />
      </Field>
      <label className="flex cursor-pointer items-center gap-3 rounded-[3px] border border-dashed border-rule bg-white px-4 py-4 text-[14px] text-graphite sm:col-span-2 hover:border-brass">
        <Paperclip className="size-4 text-brass" />
        <span className="flex-1 truncate">{file ? file.name : `Attach your CV (PDF or Word, up to ${MAX_MB} MB)`}</span>
        <input type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>
      {error && <p className="text-[14px] text-risk sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2">
        <MagneticButton type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Submit application"}
        </MagneticButton>
      </div>
    </form>
  );
}
