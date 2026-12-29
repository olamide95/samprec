"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck2, CheckCircle2, Mail, MessageCircle, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { company, services } from "@/data/samprecData";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { buildMailto, cn } from "@/lib/utils";
import { saveSubmission, withTimeout } from "@/lib/submit";

/* A short qualifying form: who you are, where and when the project is, and the
 * project in your own words. The quotation itself follows a consultant review. */

interface FormState {
  name: string;
  email: string;
  location: string;
  projectStart: string;
  description: string;
  service: string;
}

const initial: FormState = { name: "", email: "", location: "", projectStart: "", description: "", service: "" };

const input =
  "w-full rounded-[3px] bg-white px-4 py-3.5 text-[15px] ring-1 ring-rule placeholder:text-graphite-light/70 focus:outline-none focus:ring-2 focus:ring-brass";

type Preference = "consultation" | "email";

async function notify(payload: Record<string, unknown>) {
  try {
    const res = await fetch("/api/inquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(12000) });
    return res.ok && ((await res.json()) as { delivered?: boolean }).delivered === true;
  } catch {
    return false;
  }
}

/** Records the visitor's choice on their enquiry (allowed once by the security rules). */
async function savePreference(id: string, preference: Preference) {
  try {
    const [{ doc, updateDoc, serverTimestamp }, { db }] = await Promise.all([import("firebase/firestore"), import("@/lib/firebase/client")]);
    return await withTimeout(
      updateDoc(doc(db(), "enquiries", id), { quotePreference: preference, quotePreferenceAt: serverTimestamp() }).then(() => true),
      12000,
      false,
    );
  } catch (e) {
    console.warn("Preference not saved", e);
    return false;
  }
}

function ServicePrefill({ onService }: { onService: (id: string) => void }) {
  const params = useSearchParams();
  const svc = params.get("service");
  useEffect(() => {
    if (svc) onService(svc);
  }, [svc, onService]);
  return null;
}

export function InquiryWizard() {
  const [f, setF] = useState<FormState>(initial);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "mailto">("idle");
  const [docId, setDocId] = useState<string | null>(null);
  const [pref, setPref] = useState<Preference | null>(null);
  const [prefSaving, setPrefSaving] = useState(false);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((s) => ({ ...s, [k]: v }));
  const serviceTitle = services.find((s) => s.id === f.service)?.title;
  const today = new Date().toISOString().slice(0, 10);

  const summary = (preference?: Preference) =>
    [
      "QUOTATION REQUEST — samprecconsultants.com",
      "",
      `Name: ${f.name}`,
      `Email: ${f.email}`,
      `Project location: ${f.location}`,
      `Expected project start date: ${f.projectStart ? new Date(`${f.projectStart}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "-"}`,
      serviceTitle ? `Regarding: ${serviceTitle}` : "",
      "",
      "About the project:",
      f.description,
      preference ? `\nPreferred next step: ${preference === "consultation" ? "Complimentary consultation with a consultant" : "Quotation sent by email"}` : "",
    ].filter((l) => l !== "").join("\n");

  const validate = (): string | null => {
    if (!f.name.trim()) return "Please enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return "Please enter a valid email address.";
    if (!f.location.trim()) return "Please tell us where the project is.";
    if (!f.projectStart) return "Please choose the expected project start date.";
    if (f.description.trim().length < 15) return "Please tell us a little about your project (a sentence or two).";
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = validate();
    setError(v);
    if (v) return;
    setStatus("sending");
    const payload = {
      type: "proposal-request",
      name: f.name.trim(),
      email: f.email.trim(),
      location: f.location.trim(),
      projectStart: f.projectStart,
      message: f.description.trim(),
      service: serviceTitle ?? "",
      projectType: serviceTitle ?? "Quotation request",
    };
    const [id, forwarded] = await Promise.all([saveSubmission(payload), notify(payload)]);
    if (id || forwarded) {
      setDocId(id);
      setStatus("sent");
      return;
    }
    window.location.href = buildMailto(company.primaryEmail, `Quotation request — ${f.name}`, summary());
    setStatus("mailto");
  };

  const choose = async (p: Preference) => {
    setPref(p);
    setPrefSaving(true);
    const saved = docId ? await savePreference(docId, p) : false;
    await notify({ type: "quote-preference", name: f.name, email: f.email, preference: p, enquiryId: docId ?? "", message: summary(p) });
    if (!saved && !docId) {
      // Firestore unreachable: hand the visitor a ready email so the choice still reaches us.
      window.location.href = buildMailto(company.primaryEmail, `Quotation preference — ${f.name}`, summary(p));
    }
    setPrefSaving(false);
  };

  const reset = () => {
    setF(initial);
    setStatus("idle");
    setDocId(null);
    setPref(null);
  };

  /* --------------------------------------------------------- after submit -- */
  if (status === "sent" || status === "mailto") {
    return (
      <div className="mx-auto max-w-3xl rounded-[3px] border border-rule bg-white p-8 md:p-14">
        <CheckCircle2 className="size-12 text-brass" />
        <h3 className="font-display mt-6 text-[30px] font-semibold leading-tight tracking-tight">
          {status === "sent" ? "Thank you for your enquiry." : "Your enquiry is ready to send."}
        </h3>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-graphite">
          {status === "sent"
            ? "Our consulting team will review your project details and prepare a preliminary assessment and quotation."
            : "We've opened your email app with your project details — press send and our consulting team will review them and prepare a preliminary assessment and quotation."}
        </p>

        <AnimatePresence mode="wait">
          {!pref ? (
            <motion.div key="ask" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mt-10 border-t border-rule pt-8">
              <p className="t-label text-brass">The next step</p>
              <p className="font-display mt-3 text-[22px] font-semibold tracking-tight">How would you prefer to receive your preliminary quotation?</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {([
                  ["consultation", CalendarCheck2, "Have a consultant present it to me", "In a complimentary consultation — call, video or at our office."],
                  ["email", Mail, "Send it directly to my email", `We'll email it to ${f.email || "you"}.`],
                ] as const).map(([id, Icon, title, sub]) => (
                  <button key={id} type="button" onClick={() => choose(id)} disabled={prefSaving}
                    className="group flex h-full flex-col items-start gap-3 rounded-[3px] p-6 text-left ring-1 ring-rule transition-all hover:-translate-y-0.5 hover:bg-ink hover:text-white hover:ring-ink">
                    <span className="flex size-11 items-center justify-center rounded-full bg-brass-pale text-brass transition-colors group-hover:bg-brass group-hover:text-white">
                      <Icon className="size-5" />
                    </span>
                    <span className="text-[16px] font-semibold leading-snug">{title}</span>
                    <span className="text-[14px] leading-snug text-graphite group-hover:text-white/70">{sub}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-10 rounded-[3px] bg-limestone p-6">
              <p className="font-semibold">
                {pref === "consultation" ? "Great — a consultant will contact you to arrange your complimentary consultation." : "Noted — your preliminary quotation will be sent to your email."}
              </p>
              <p className="mt-2 text-[14.5px] text-graphite">We usually respond within one working day (Mon – Sat).</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-10 flex flex-wrap gap-3">
          <MagneticButton href={`https://wa.me/${company.whatsapp}?text=${encodeURIComponent(summary(pref ?? undefined))}`} external variant="ink">
            Chat with a consultant on WhatsApp
          </MagneticButton>
          <MagneticButton onClick={reset} variant="outline" icon={false}>Send another enquiry</MagneticButton>
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------------- the form -- */
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Suspense fallback={null}>
        <ServicePrefill onService={(id) => setF((s) => ({ ...s, service: id }))} />
      </Suspense>

      <form onSubmit={submit} noValidate className="rounded-[3px] border border-rule bg-white p-6 md:p-10 lg:col-span-8">
        {serviceTitle ? (
          <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-brass-pale py-1.5 pl-4 pr-2 text-[13.5px] text-brass">
            Regarding: <span className="font-semibold">{serviceTitle}</span>
            <button type="button" aria-label="Remove" onClick={() => set("service", "")} className="rounded-full p-1 hover:bg-white/60"><X className="size-3.5" /></button>
          </p>
        ) : null}
        <div className="grid gap-5 sm:grid-cols-2">
          <label>
            <span className="t-label text-graphite-light">Full name *</span>
            <input value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" className={`${input} mt-2`} />
          </label>
          <label>
            <span className="t-label text-graphite-light">Email address *</span>
            <input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" className={`${input} mt-2`} />
          </label>
          <label>
            <span className="t-label text-graphite-light">Project location *</span>
            <input value={f.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. Maitama, Abuja" className={`${input} mt-2`} />
          </label>
          <label>
            <span className="t-label text-graphite-light">Expected project start date *</span>
            <input type="date" min={today} value={f.projectStart} onChange={(e) => set("projectStart", e.target.value)} className={`${input} mt-2`} />
            <span className="mt-1.5 block text-[12.5px] text-graphite-light">When you expect work on the project to begin. An estimate is fine.</span>
          </label>
          <label className="sm:col-span-2">
            <span className="t-label text-graphite-light">Tell us a little about your project *</span>
            <textarea value={f.description} onChange={(e) => set("description", e.target.value)} rows={6}
              placeholder="In your own words — what you are planning, its size, where it is today and what you need from us."
              className={`${input} mt-2`} />
          </label>
        </div>
        {error && <p role="alert" className="mt-5 text-sm font-medium text-red-600">{error}</p>}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
          <p className="text-[13px] text-graphite-light">We reply within one working day. Your details are only used to respond to this enquiry.</p>
          <MagneticButton type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Request a quotation"}</MagneticButton>
        </div>
      </form>

      <aside className="lg:col-span-4">
        <div className="rounded-[3px] bg-ink p-8 text-white lg:sticky lg:top-32">
          <p className="t-label text-brass-bright">What happens next</p>
          <ol className="mt-6 space-y-6">
            {[
              ["We review your project", "A consultant reads your details and checks the scope, location and timing."],
              ["We prepare a preliminary quotation", "With an initial assessment of the services your project needs."],
              ["We present it your way", "In a complimentary consultation, or straight to your email — you choose after sending."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="font-mono text-[13px] text-brass-bright">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block text-[15px] font-semibold">{t}</span>
                  <span className="mt-1 block text-[13.5px] leading-snug text-white/60">{d}</span>
                </span>
              </li>
            ))}
          </ol>
          <a href={`https://wa.me/${company.whatsapp}`} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 border-t border-white/10 pt-6 text-sm font-semibold text-brass-bright hover:underline">
            <MessageCircle className="size-4" /> Prefer to talk now? WhatsApp us
          </a>
        </div>
      </aside>
    </div>
  );
}
