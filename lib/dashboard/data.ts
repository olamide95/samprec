"use client";

import { useEffect, useState } from "react";

/* ============================================================================
 * Firestore hooks and mutations for the dashboard. Everything is realtime:
 * a change made by one person appears on every open screen.
 * ========================================================================== */

export type Row = Record<string, unknown> & { id: string };

const fs = () => import("firebase/firestore");
const client = () => import("@/lib/firebase/client");

/** Converts Firestore Timestamps to ISO strings so the UI only deals with strings. */
function plain(v: unknown): unknown {
  if (v && typeof v === "object") {
    const t = v as { toDate?: () => Date };
    if (typeof t.toDate === "function") return t.toDate().toISOString();
    if (Array.isArray(v)) return v.map(plain);
    return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, plain(x)]));
  }
  return v;
}

export function useCollection(name: string | null) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(Boolean(name));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!name) return;
    let unsub: (() => void) | undefined;
    setLoading(true);
    (async () => {
      const [{ collection, onSnapshot }, { db }] = await Promise.all([fs(), client()]);
      unsub = onSnapshot(
        collection(db(), name),
        (snap) => {
          setRows(snap.docs.map((d) => ({ ...(plain(d.data()) as Record<string, unknown>), id: d.id })));
          setLoading(false);
          setError(null);
        },
        (e) => {
          setError(e.code === "permission-denied" ? "You don't have access to this list." : e.message);
          setLoading(false);
        },
      );
    })();
    return () => unsub?.();
  }, [name]);

  return { rows, loading, error };
}

type Op = "==" | "in" | "array-contains" | ">=" | "<=";
/** A realtime filtered list — needed wherever security rules only allow a person to see their own records. */
export function useQuery(name: string | null, filters: [string, Op, unknown][]) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(Boolean(name));
  const [error, setError] = useState<string | null>(null);
  const key = JSON.stringify(filters);
  useEffect(() => {
    if (!name) {
      setRows([]);
      setLoading(false);
      return;
    }
    let unsub: (() => void) | undefined;
    setLoading(true);
    (async () => {
      const [{ collection, onSnapshot, query, where }, { db }] = await Promise.all([fs(), client()]);
      const parsed = JSON.parse(key) as [string, Op, unknown][];
      unsub = onSnapshot(
        query(collection(db(), name), ...parsed.map(([f, op, v]) => where(f, op, v))),
        (snap) => {
          setRows(snap.docs.map((d) => ({ ...(plain(d.data()) as Record<string, unknown>), id: d.id })));
          setLoading(false);
          setError(null);
        },
        (e) => {
          setError(e.code === "permission-denied" ? "You don't have access to this list." : e.message);
          setLoading(false);
        },
      );
    })();
    return () => unsub?.();
  }, [name, key]);
  return { rows, loading, error };
}

/** Create or overwrite a record with a chosen id (merge). */
export async function setRecord(collectionName: string, id: string, data: Record<string, unknown>) {
  const [{ doc, serverTimestamp, setDoc }, { db }] = await Promise.all([fs(), client()]);
  await setDoc(doc(db(), collectionName, id), { ...strip(data), updatedAt: serverTimestamp() }, { merge: true });
}

export function useDocument(path: string | null) {
  const [data, setData] = useState<Row | null>(null);
  const [loading, setLoading] = useState(Boolean(path));
  useEffect(() => {
    if (!path) return;
    let unsub: (() => void) | undefined;
    (async () => {
      const [{ doc, onSnapshot }, { db }] = await Promise.all([fs(), client()]);
      unsub = onSnapshot(
        doc(db(), path),
        (s) => {
          setData(s.exists() ? ({ ...(plain(s.data()) as Record<string, unknown>), id: s.id } as Row) : null);
          setLoading(false);
        },
        () => setLoading(false),
      );
    })();
    return () => unsub?.();
  }, [path]);
  return { data, loading };
}

const strip = (o: Record<string, unknown>) => {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o)) if (k !== "id" && v !== undefined) out[k] = v;
  return out;
};

/** Create (no id) or update a record. Returns its id. */
export async function saveRecord(collectionName: string, data: Record<string, unknown>, id?: string): Promise<string> {
  const [{ addDoc, collection, doc, serverTimestamp, setDoc }, { db, auth }] = await Promise.all([fs(), client()]);
  const by = auth().currentUser?.uid ?? null;
  const body = { ...strip(data), updatedAt: serverTimestamp(), updatedBy: by };
  if (id) {
    await setDoc(doc(db(), collectionName, id), body, { merge: true });
    return id;
  }
  const ref = await addDoc(collection(db(), collectionName), { ...body, createdAt: serverTimestamp(), createdBy: by });
  return ref.id;
}

/** Create with a chosen id (e.g. a slug). */
export async function createWithId(collectionName: string, id: string, data: Record<string, unknown>) {
  const [{ doc, serverTimestamp, setDoc }, { db, auth }] = await Promise.all([fs(), client()]);
  const by = auth().currentUser?.uid ?? null;
  await setDoc(doc(db(), collectionName, id), { ...strip(data), createdAt: serverTimestamp(), updatedAt: serverTimestamp(), createdBy: by, updatedBy: by });
}

export async function patchRecord(collectionName: string, id: string, patch: Record<string, unknown>) {
  const [{ doc, serverTimestamp, updateDoc }, { db, auth }] = await Promise.all([fs(), client()]);
  await updateDoc(doc(db(), collectionName, id), { ...patch, updatedAt: serverTimestamp(), updatedBy: auth().currentUser?.uid ?? null });
}

export async function removeRecord(collectionName: string, id: string) {
  const [{ deleteDoc, doc }, { db }] = await Promise.all([fs(), client()]);
  await deleteDoc(doc(db(), collectionName, id));
}

/** Writes many records in batches of 400 (Firestore's limit is 500). */
export async function batchWrite(ops: { collection: string; id: string; data: Record<string, unknown> }[]) {
  const [{ doc, serverTimestamp, writeBatch }, { db }] = await Promise.all([fs(), client()]);
  for (let i = 0; i < ops.length; i += 400) {
    const b = writeBatch(db());
    for (const op of ops.slice(i, i + 400)) b.set(doc(db(), op.collection, op.id), { ...strip(op.data), createdAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
    await b.commit();
  }
}

export async function logActivity(action: string, target: string, detail?: string) {
  try {
    const [{ addDoc, collection, serverTimestamp }, { db, auth }] = await Promise.all([fs(), client()]);
    const u = auth().currentUser;
    await addDoc(collection(db(), "activity"), {
      action,
      target,
      detail: detail ?? null,
      by: u?.uid ?? null,
      byName: u?.displayName || u?.email || null,
      at: serverTimestamp(),
    });
  } catch {
    /* activity is best-effort */
  }
}

/** Asks the website to refresh a collection's cached pages now. */
export function revalidateSite(collection: string) {
  fetch("/api/revalidate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ collection }) }).catch(() => {});
}

/** Uploads a file to Storage under public/ (readable by the website) and returns its URL. */
export async function uploadPublic(folder: string, file: File, onProgress?: (pct: number) => void): Promise<string> {
  const [{ getDownloadURL, ref, uploadBytesResumable }, { storage }] = await Promise.all([import("firebase/storage"), client()]);
  const safe = file.name.replace(/[^\w.-]+/g, "_").slice(-80);
  const r = ref(storage(), `public/${folder}/${Date.now()}-${safe}`);
  const task = uploadBytesResumable(r, file, { contentType: file.type, cacheControl: "public,max-age=31536000" });
  await new Promise<void>((resolve, reject) =>
    task.on("state_changed", (s) => onProgress?.(Math.round((s.bytesTransferred / s.totalBytes) * 100)), reject, () => resolve()),
  );
  return getDownloadURL(task.snapshot.ref);
}

/** Uploads an internal file (policy, SOP, template, training material) under internal/ — staff only. Returns its storage path. */
export async function uploadInternal(folder: string, file: File, onProgress?: (pct: number) => void): Promise<string> {
  const [{ ref, uploadBytesResumable }, { storage }] = await Promise.all([import("firebase/storage"), client()]);
  const safe = file.name.replace(/[^\w.-]+/g, "_").slice(-90);
  const path = `internal/${folder}/${Date.now()}-${safe}`;
  const task = uploadBytesResumable(ref(storage(), path), file, { contentType: file.type || "application/octet-stream" });
  await new Promise<void>((resolve, reject) =>
    task.on("state_changed", (s) => onProgress?.(Math.round((s.bytesTransferred / s.totalBytes) * 100)), reject, () => resolve()),
  );
  return path;
}

/** The file name a storage path was uploaded with. */
export const fileNameOf = (path: string) => path.split("/").pop()?.replace(/^\d+-/, "") ?? path;

/** A private file (e.g. a CV) — staff get a short-lived URL to open it. */
export async function privateFileUrl(path: string) {
  const [{ getDownloadURL, ref }, { storage }] = await Promise.all([import("firebase/storage"), client()]);
  return getDownloadURL(ref(storage(), path));
}
