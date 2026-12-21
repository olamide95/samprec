import { NextResponse } from "next/server";
import { countryFromCode } from "@/lib/pricing";

export const dynamic = "force-dynamic";

/** The visitor's country, from the hosting platform's geo headers — used to preselect Academy prices. */
export async function GET(req: Request) {
  const h = req.headers;
  const code = h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry") ?? h.get("x-country-code") ?? h.get("x-appengine-country") ?? "";
  return NextResponse.json({ code, country: countryFromCode(code) }, { headers: { "Cache-Control": "private, max-age=3600" } });
}
