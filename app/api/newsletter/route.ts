import { NextResponse } from "next/server";
import { company } from "@/data/samprecData";
import { brevoReady, emailLayout, esc, sendCampaign } from "@/lib/server/brevo";
import { getCaller, hasRole, readAs } from "@/lib/server/caller";

export const dynamic = "force-dynamic";

/** First few paragraphs of a markdown article as simple email HTML. */
function teaser(md: string) {
  const blocks = md.split(/\n{2,}/).map((b) => b.trim()).filter((b) => b && !b.startsWith("!["));
  const out: string[] = [];
  for (const b of blocks.slice(0, 5)) {
    const inline = esc(b).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
    if (b.startsWith("## ")) out.push(`<h2 style="font-size:17px;margin:22px 0 8px;color:#14181c">${inline.slice(3)}</h2>`);
    else if (b.startsWith("- ")) out.push(`<ul style="padding-left:20px;font-size:15px;line-height:1.6">${inline.split("\n").map((l) => `<li>${l.replace(/^- /, "")}</li>`).join("")}</ul>`);
    else out.push(`<p style="font-size:15px;line-height:1.65;margin:0 0 14px">${inline}</p>`);
  }
  return out.join("");
}

/** Sends a published insight to the Brevo newsletter list as a campaign. */
export async function POST(req: Request) {
  const caller = await getCaller(req);
  if (!hasRole(caller, ["editor"])) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const { insightId } = (await req.json().catch(() => ({}))) as { insightId?: string };
  if (!insightId || !/^[\w-]+$/.test(insightId)) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  if (!brevoReady()) return NextResponse.json({ error: "Brevo isn't set up yet — add BREVO_API_KEY and BREVO_LIST_ID." }, { status: 503 });

  const a = await readAs(caller!.token, `insights/${insightId}`);
  if (!a || !a.published) return NextResponse.json({ error: "Publish the article first." }, { status: 409 });
  if (a.newsletterSentAt) return NextResponse.json({ error: "Already sent." }, { status: 409 });

  const url = `${company.siteUrl}/insights/${String(a.slug)}`;
  const cover = typeof a.cover === "string" && a.cover.startsWith("http") ? `<img src="${esc(a.cover)}" alt="" width="536" style="display:block;width:100%;height:auto;border-radius:3px;margin:0 0 20px">` : "";
  const html = emailLayout(String(a.title), `
<p style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#9a6b2f;margin:0 0 12px">${esc(a.category)} · Samprec Insights</p>
${cover}
<p style="font-size:17px;line-height:1.55;color:#14181c;margin:0 0 18px">${esc(a.excerpt)}</p>
${teaser(String(a.body ?? ""))}
<p style="margin:26px 0 6px"><a href="${url}" style="display:inline-block;background:#14181c;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:2px;font-weight:bold;font-size:14px">Read the full article</a></p>
<p style="font-size:12px;color:#6b6b6b;margin-top:24px">You receive this because you subscribed on ${esc(company.domain)}. <a href="{{ unsubscribe }}" style="color:#6b6b6b">Unsubscribe</a></p>`);

  try {
    const campaignId = await sendCampaign({ name: `Insight — ${String(a.title).slice(0, 80)}`, subject: String(a.title), previewText: String(a.excerpt ?? "").slice(0, 140), html });
    return NextResponse.json({ campaignId });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
