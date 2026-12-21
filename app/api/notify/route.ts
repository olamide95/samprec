import { NextResponse } from "next/server";
import { company } from "@/data/samprecData";
import { brevoReady, emailLayout, esc, sendEmail } from "@/lib/server/brevo";
import { getCaller, hasRole, readAs } from "@/lib/server/caller";
import { statusFor } from "@/lib/careers";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const caller = await getCaller(req);
  if (!hasRole(caller, ["operations", "hr"])) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const body = (await req.json().catch(() => ({}))) as { kind?: string; id?: string };
  if (body.kind !== "application-status" || !body.id || !/^[\w-]+$/.test(body.id)) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  if (!brevoReady()) return NextResponse.json({ error: "Email isn't set up yet — add BREVO_API_KEY to send applicant updates." }, { status: 503 });

  const app = await readAs(caller!.token, `applications/${body.id}`);
  if (!app) return NextResponse.json({ error: "Application not found" }, { status: 404 });
  const email = String(app.email ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "The application has no valid email." }, { status: 422 });

  const m = statusFor(app.status);
  const role = String(app.role || "your application");
  const first = String(app.name ?? "").split(" ")[0] || "there";
  const track = `${company.siteUrl}/careers/portal`;
  const html = emailLayout(`Your application: ${m.label}`, `
<p style="font-size:15px;line-height:1.6">Dear ${esc(first)},</p>
<p style="font-size:15px;line-height:1.6">${esc(m.text)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:18px 0;border:1px solid #e6e1d6;border-radius:4px;width:100%"><tr>
<td style="padding:14px 16px;font-size:13px;color:#6b6b6b">Role</td><td style="padding:14px 16px;font-size:14px;font-weight:bold">${esc(role)}</td></tr><tr>
<td style="padding:14px 16px;font-size:13px;color:#6b6b6b;border-top:1px solid #e6e1d6">Status</td><td style="padding:14px 16px;font-size:14px;font-weight:bold;border-top:1px solid #e6e1d6;color:#9a6b2f">${esc(m.label)}</td></tr></table>
${app.applicantUid ? `<p style="font-size:15px;line-height:1.6">You can follow every application in your <a href="${track}" style="color:#9a6b2f">careers profile</a>.</p>` : `<p style="font-size:15px;line-height:1.6">Create a <a href="${track}" style="color:#9a6b2f">careers profile</a> with this email address to follow your applications online.</p>`}
<p style="font-size:15px;line-height:1.6">Kind regards,<br>The People Team, Samprec</p>`);

  try {
    await sendEmail({ to: email, name: String(app.name ?? ""), subject: `Your Samprec application — ${m.label}`, html, replyTo: company.primaryEmail });
    return NextResponse.json({ sent: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
