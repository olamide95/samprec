"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useState } from "react";
import { Figure } from "@/components/ui/Figure";
import { inputCls } from "@/components/dashboard/ui";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup" | "reset";

const messages: Record<string, string> = {
  "auth/invalid-credential": "That email and password don't match an account.",
  "auth/wrong-password": "That email and password don't match an account.",
  "auth/user-not-found": "No account uses that email.",
  "auth/email-already-in-use": "An account already uses that email — sign in instead.",
  "auth/weak-password": "Use at least 8 characters for your password.",
  "auth/too-many-requests": "Too many attempts. Wait a minute and try again.",
  "auth/network-request-failed": "You appear to be offline.",
  "auth/operation-not-allowed": "Email sign-in isn't enabled for this Firebase project yet (Authentication → Sign-in method).",
};

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNote(null);
    setBusy(true);
    try {
      const [authMod, fsMod, { auth, db }] = await Promise.all([import("firebase/auth"), import("firebase/firestore"), import("@/lib/firebase/client")]);
      if (mode === "reset") {
        await authMod.sendPasswordResetEmail(auth(), email.trim());
        setNote("If that email has an account, a reset link is on its way.");
      } else if (mode === "signin") {
        await authMod.signInWithEmailAndPassword(auth(), email.trim(), password);
        const next = new URLSearchParams(window.location.search).get("next");
        window.location.replace(next && next.startsWith("/dashboard") ? next : "/dashboard");
      } else {
        if (password.length < 8) throw { code: "auth/weak-password" };
        const cred = await authMod.createUserWithEmailAndPassword(auth(), email.trim(), password);
        await authMod.updateProfile(cred.user, { displayName: name.trim() });
        const { doc, serverTimestamp, setDoc, writeBatch } = fsMod;
        const base = { email: cred.user.email, name: name.trim() || cred.user.email, createdAt: serverTimestamp() };
        // The first account ever created becomes the administrator; everyone after waits for approval.
        try {
          const b = writeBatch(db());
          b.set(doc(db(), "users", cred.user.uid), { ...base, role: "admin" });
          b.set(doc(db(), "system", "bootstrap"), { claimedBy: cred.user.uid, at: serverTimestamp() });
          await b.commit();
        } catch {
          await setDoc(doc(db(), "users", cred.user.uid), { ...base, role: "pending" });
        }
        window.location.replace("/dashboard");
      }
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      setError(messages[code] ?? (err as Error).message ?? "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-chalk lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <Figure slot="boardroom" tone="deep" className="absolute inset-0 size-full" sizes="50vw" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Image src="/brand/samprec-logo-light.png" alt="Samprec Consultants" width={238} height={102} className="h-11 w-auto self-start" />
          <div>
            <p className="t-label text-brass-bright">Practice console</p>
            <p className="t-display mt-5 max-w-[14ch] text-[56px]">
              The firm, <em>on one screen.</em>
            </p>
            <p className="mt-5 max-w-[42ch] text-[15px] leading-relaxed text-white/70">
              Engagements, people and project teams, the website, the Academy and Digitals — run from here.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col px-6 py-10 sm:px-12">
        <Link href="/" className="inline-flex items-center gap-2 self-start text-[13.5px] text-graphite hover:text-ink">
          <ArrowLeft className="size-4" /> Back to website
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <Image src="/brand/samprec-logo.png" alt="Samprec Consultants" width={238} height={102} className="mb-10 h-10 w-auto self-start lg:hidden" />
          <h1 className="text-[26px] font-[700] tracking-tight text-ink">
            {mode === "signin" ? "Sign in" : mode === "signup" ? "Request access" : "Reset your password"}
          </h1>
          <p className="mt-1.5 text-[14px] text-graphite">
            {mode === "signin"
              ? "Staff of Samprec Consultants Limited."
              : mode === "signup"
                ? "Create your account. An administrator will assign your role."
                : "We'll email you a link to choose a new password."}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            {mode === "signup" && (
              <label className="block">
                <span className="mb-1.5 block text-[12.5px] font-[650] text-ink">Full name</span>
                <input className={cn(inputCls, "h-11")} value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
              </label>
            )}
            <label className="block">
              <span className="mb-1.5 block text-[12.5px] font-[650] text-ink">Work email</span>
              <input className={cn(inputCls, "h-11")} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            </label>
            {mode !== "reset" && (
              <label className="block">
                <span className="mb-1.5 flex items-center justify-between text-[12.5px] font-[650] text-ink">
                  Password
                  {mode === "signin" && (
                    <button type="button" onClick={() => setMode("reset")} className="font-[600] text-brass hover:text-copper">
                      Forgot?
                    </button>
                  )}
                </span>
                <input
                  className={cn(inputCls, "h-11")}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  minLength={mode === "signup" ? 8 : undefined}
                />
              </label>
            )}
            {error && <p className="rounded-lg bg-risk/5 px-3 py-2 text-[13.5px] text-risk">{error}</p>}
            {note && <p className="rounded-lg bg-ok/5 px-3 py-2 text-[13.5px] text-ok">{note}</p>}
            <button type="submit" disabled={busy} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-ink text-[14.5px] font-[600] text-white transition hover:bg-moss disabled:opacity-60">
              {busy && <Loader2 className="size-4 animate-spin" />}
              {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
            </button>
          </form>

          <p className="mt-6 text-center text-[13.5px] text-graphite">
            {mode === "signin" ? (
              <>
                New to the team?{" "}
                <button type="button" onClick={() => setMode("signup")} className="font-[600] text-ink underline decoration-brass underline-offset-4">
                  Request access
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setMode("signin")} className="font-[600] text-ink underline decoration-brass underline-offset-4">
                Back to sign in
              </button>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
