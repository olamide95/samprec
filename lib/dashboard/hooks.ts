"use client";

/* ============================================================================
 * Follow-up steps that run after a record is saved in the dashboard editor:
 * keeping supervisor and staff emails in step (they decide who can read a
 * review), notifying applicants when their status changes, and sending a
 * newly published insight to the newsletter list in Brevo.
 * ========================================================================== */

const fs = () => import("firebase/firestore");
const client = () => import("@/lib/firebase/client");

const lower = (v: unknown) => (typeof v === "string" ? v.trim().toLowerCase() : "");

async function readDoc(path: string): Promise<Record<string, unknown> | null> {
  const [{ doc, getDoc }, { db }] = await Promise.all([fs(), client()]);
  const snap = await getDoc(doc(db(), path));
  return snap.exists() ? (snap.data() as Record<string, unknown>) : null;
}

async function patch(collection: string, id: string, data: Record<string, unknown>) {
  const [{ doc, updateDoc }, { db }] = await Promise.all([fs(), client()]);
  await updateDoc(doc(db(), collection, id), data);
}

/** Calls one of the site's server routes as the signed-in staff member. */
export async function callServer<T = Record<string, unknown>>(path: string, body: Record<string, unknown>): Promise<T> {
  const { auth } = await client();
  const token = await auth().currentUser?.getIdToken();
  if (!token) throw new Error("You are signed out.");
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

/** People: store emails in lower case and copy the supervisor's email onto the record. */
export async function afterStaffSave({ after, id }: { after: Record<string, unknown>; id: string }) {
  const supervisor = after.supervisor ? await readDoc(`staff/${String(after.supervisor)}`) : null;
  await patch("staff", id, {
    email: lower(after.email),
    supervisorEmail: supervisor ? lower(supervisor.email) : null,
    supervisorName: supervisor ? String(supervisor.name ?? "") : null,
  });
}

/** Reviews: snapshot who it is about and who wrote it, so both can read it (see firestore.rules). */
export async function afterReviewSave({ after, id }: { after: Record<string, unknown>; id: string }) {
  const person = after.staffId ? await readDoc(`staff/${String(after.staffId)}`) : null;
  if (!person) return;
  const supervisorId = (after.supervisorId as string) || (person.supervisor as string) || "";
  const supervisor = supervisorId ? await readDoc(`staff/${supervisorId}`) : null;
  await patch("reviews", id, {
    staffName: String(person.name ?? ""),
    staffEmail: lower(person.email),
    supervisorId: supervisorId || null,
    supervisorName: supervisor ? String(supervisor.name ?? "") : null,
    supervisorEmail: supervisor ? lower(supervisor.email) : null,
  });
}

/** Applications: keep a status history and email the applicant when the status changes. */
export async function afterApplicationSave({ before, after, id }: { before: Record<string, unknown> | null; after: Record<string, unknown>; id: string }) {
  if (!before || before.status === after.status || !after.status) return;
  const { arrayUnion } = await fs();
  await patch("applications", id, { statusHistory: arrayUnion({ status: String(after.status), at: new Date().toISOString() }) });
  if (after.notifyApplicant === false) return;
  await callServer("/api/notify", { kind: "application-status", id });
}

/** Insights: when published with "email to subscribers" ticked, send it once as a Brevo campaign. */
export async function afterInsightSave({ before, after, id }: { before: Record<string, unknown> | null; after: Record<string, unknown>; id: string }) {
  if (!after.published || !after.sendNewsletter || before?.newsletterSentAt) return;
  const r = await callServer<{ campaignId?: number }>("/api/newsletter", { insightId: id });
  await patch("insights", id, { newsletterSentAt: new Date().toISOString(), newsletterCampaignId: r.campaignId ?? null });
}
