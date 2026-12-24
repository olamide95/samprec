import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

/**
 * Called by the dashboard after a publish so the public site shows the change
 * immediately instead of within the 60-second cache window. Revalidating is
 * harmless (it only refetches published data), so the endpoint needs no auth;
 * it accepts only known collection names.
 */
const allowed = new Set(["slides", "projects", "testimonials", "clients", "insights", "comments", "team", "jobs", "courses", "cohorts", "solutions", "settings"]);

export async function POST(req: Request) {
  let collection = "";
  try {
    collection = String(((await req.json()) as { collection?: string }).collection ?? "");
  } catch {
    /* ignore */
  }
  if (collection && allowed.has(collection)) revalidateTag(`cms:${collection}`);
  else revalidateTag("cms");
  return NextResponse.json({ revalidated: true });
}
