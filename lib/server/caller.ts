import "server-only";
import { firebaseConfig } from "@/lib/firebase/config";

/* ============================================================================
 * Who is calling a server route — checked with the caller's Firebase ID token,
 * without a service account: Identity Toolkit confirms the token, then the
 * caller's own users/{uid} document (which the security rules let them read)
 * gives their role. Reads made on their behalf go through the same rules.
 * ========================================================================== */

const FS = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`;

export interface Caller {
  uid: string;
  email: string;
  role: string;
  token: string;
}

type FsValue = Record<string, unknown>;

function decode(v: FsValue): unknown {
  if ("stringValue" in v) return v.stringValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("nullValue" in v) return null;
  if ("arrayValue" in v) return ((v.arrayValue as { values?: FsValue[] })?.values ?? []).map(decode);
  if ("mapValue" in v) return fields((v.mapValue as { fields?: Record<string, FsValue> })?.fields ?? {});
  return null;
}
const fields = (f: Record<string, FsValue>) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, decode(v)]));

/** Reads a document as the caller (their security rules apply). */
export async function readAs(token: string, path: string): Promise<Record<string, unknown> | null> {
  const res = await fetch(`${FS}/${path}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  if (!res.ok) return null;
  const doc = (await res.json()) as { fields?: Record<string, FsValue> };
  return fields(doc.fields ?? {});
}

/** The signed-in caller, or null if the token is missing or invalid. */
export async function getCaller(req: Request): Promise<Caller | null> {
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseConfig.apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken: token }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { users?: { localId: string; email?: string }[] };
  const user = data.users?.[0];
  if (!user) return null;
  const profile = await readAs(token, `users/${user.localId}`);
  return { uid: user.localId, email: (user.email ?? "").toLowerCase(), role: String(profile?.role ?? "none"), token };
}

export const hasRole = (c: Caller | null, roles: string[]) => Boolean(c && (c.role === "admin" || roles.includes(c.role)));
