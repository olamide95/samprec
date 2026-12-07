import "server-only";
import { firebaseConfig } from "./config";

/* ============================================================================
 * Server-side Firestore reads over the REST API.
 * ----------------------------------------------------------------------------
 * Pages render on the server with Next's data cache, so published content is
 * fetched once and re-validated every `REVALIDATE` seconds (or immediately
 * when the dashboard calls /api/revalidate after a publish). Any network or
 * permission failure returns `null`, and the caller falls back to the starter
 * content bundled with the site — a page never breaks because Firestore is
 * unreachable.
 * ========================================================================== */

export const REVALIDATE = 60;
const BASE = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`;
const TIMEOUT_MS = 5000;

type FsValue = {
  nullValue?: null;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
  timestampValue?: string;
  stringValue?: string;
  arrayValue?: { values?: FsValue[] };
  mapValue?: { fields?: Record<string, FsValue> };
  referenceValue?: string;
  geoPointValue?: { latitude: number; longitude: number };
};

function decode(v: FsValue): unknown {
  if ("stringValue" in v) return v.stringValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("nullValue" in v) return null;
  if ("arrayValue" in v) return (v.arrayValue?.values ?? []).map(decode);
  if ("mapValue" in v) return decodeFields(v.mapValue?.fields ?? {});
  if ("referenceValue" in v) return v.referenceValue;
  if ("geoPointValue" in v) return v.geoPointValue;
  return null;
}

function decodeFields(fields: Record<string, FsValue>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) out[k] = decode(v);
  return out;
}

interface FsDoc {
  name: string;
  fields?: Record<string, FsValue>;
}

const docId = (name: string) => name.slice(name.lastIndexOf("/") + 1);

/** All documents in a collection where `published == true`. */
export async function queryPublished<T>(collection: string): Promise<(T & { id: string })[] | null> {
  try {
    const res = await fetch(`${BASE}:runQuery?key=${firebaseConfig.apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: collection }],
          where: { fieldFilter: { field: { fieldPath: "published" }, op: "EQUAL", value: { booleanValue: true } } },
          limit: 500,
        },
      }),
      cache: "force-cache",
      next: { revalidate: REVALIDATE, tags: ["cms", `cms:${collection}`] },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as { document?: FsDoc }[];
    return rows
      .filter((r) => r.document)
      .map((r) => ({ id: docId(r.document!.name), ...(decodeFields(r.document!.fields ?? {}) as T) }));
  } catch {
    return null;
  }
}

/** A single document by path, e.g. "settings/site". */
export async function getDocument<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}/${path}?key=${firebaseConfig.apiKey}`, {
      cache: "force-cache",
      next: { revalidate: REVALIDATE, tags: ["cms", `cms:${path.split("/")[0]}`] },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const doc = (await res.json()) as FsDoc;
    return decodeFields(doc.fields ?? {}) as T;
  } catch {
    return null;
  }
}
