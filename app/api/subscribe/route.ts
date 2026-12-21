import { NextResponse } from "next/server";
import { addContact, brevoReady } from "@/lib/server/brevo";

/** Adds a newsletter sign-up to the Brevo list (the dashboard inbox keeps its own copy). */
export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > 2000) return NextResponse.json({ ok: false }, { status: 413 });
  const { email, name } = (JSON.parse(raw || "{}") ?? {}) as { email?: string; name?: string };
  if (!email || !/^\S+@\S+\.\S+$/.test(email) || email.length > 200) return NextResponse.json({ ok: false }, { status: 422 });
  if (!brevoReady()) return NextResponse.json({ ok: false, reason: "not-configured" });
  try {
    await addContact(email.trim().toLowerCase(), typeof name === "string" ? name.slice(0, 120) : undefined);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
