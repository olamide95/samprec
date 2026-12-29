"use client";

import { COL } from "./firebase/config";

/** Which Firestore inbox a website form lands in. */
export function inboxFor(type: string): string {
  if (type === "newsletter") return COL.subscribers;
  if (type.startsWith("academy")) return COL.enrolments;
  if (type.startsWith("digital")) return COL.briefs;
  if (type === "job-application") return COL.applications;
  return COL.enquiries;
}

/** Resolves to `fallback` if `p` hasn't settled within `ms` (e.g. no network). */
export function withTimeout<T>(p: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([p, new Promise<T>((r) => setTimeout(() => r(fallback), ms))]);
}

const clean = (v: unknown): unknown => {
  if (v === undefined) return null;
  if (Array.isArray(v)) return v.map(clean);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)]));
  return v;
};

/**
 * Writes a form submission into the dashboard inbox. Returns the new document
 * id, or null if Firestore could not be reached.
 */
export async function saveSubmission(payload: Record<string, unknown>): Promise<string | null> {
  try {
    const [{ addDoc, collection, serverTimestamp }, { db }] = await Promise.all([
      import("firebase/firestore"),
      import("./firebase/client"),
    ]);
    const type = String(payload.type ?? "enquiry");
    const write = addDoc(collection(db(), inboxFor(type)), {
      ...(clean(payload) as Record<string, unknown>),
      type,
      status: type === "job-application" ? "Submitted" : "New",
      source: typeof window !== "undefined" ? window.location.pathname : "",
      createdAt: serverTimestamp(),
    }).then((ref) => ref.id);
    return await withTimeout<string | null>(write, 12000, null);
  } catch (e) {
    console.warn("Submission not saved to Firestore", e);
    return null;
  }
}
