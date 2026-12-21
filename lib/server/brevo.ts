import "server-only";
import { company } from "@/data/samprecData";

/* ============================================================================
 * Brevo (formerly Sendinblue) — transactional email and newsletter campaigns.
 *   BREVO_API_KEY        required (Brevo › SMTP & API › API keys)
 *   BREVO_SENDER_EMAIL   a sender verified in Brevo (default info@samprecconsultants.com)
 *   BREVO_SENDER_NAME    default "Samprec"
 *   BREVO_LIST_ID        the newsletter list subscribers join and campaigns go to
 * ========================================================================== */

const API = "https://api.brevo.com/v3";

export const brevoReady = () => Boolean(process.env.BREVO_API_KEY);

const sender = () => ({
  email: process.env.BREVO_SENDER_EMAIL || company.primaryEmail,
  name: process.env.BREVO_SENDER_NAME || "Samprec",
});

async function brevo<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY ?? "", "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${text.slice(0, 300)}`);
  return (text ? JSON.parse(text) : {}) as T;
}

export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Branded email shell — plain, readable, works in every client. */
export function emailLayout(title: string, inner: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4f1ea;font-family:Arial,Helvetica,sans-serif;color:#1b1f23">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1ea;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:4px;overflow:hidden">
<tr><td style="background:#14181c;padding:22px 32px"><img src="${company.siteUrl}/brand/samprec-logo-light.png" alt="Samprec" height="34" style="display:block;height:34px"></td></tr>
<tr><td style="padding:32px"><h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#14181c">${esc(title)}</h1>${inner}</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #e6e1d6;font-size:12px;color:#6b6b6b">${esc(company.name)} · Plot 22, I.T. Igbani Street, Jabi, Abuja · <a href="${company.siteUrl}" style="color:#9a6b2f">${esc(company.domain)}</a></td></tr>
</table></td></tr></table></body></html>`;
}

export async function sendEmail(opts: { to: string; name?: string; subject: string; html: string; replyTo?: string }) {
  return brevo<{ messageId?: string }>("/smtp/email", {
    sender: sender(),
    to: [{ email: opts.to, ...(opts.name ? { name: opts.name } : {}) }],
    subject: opts.subject,
    htmlContent: opts.html,
    ...(opts.replyTo ? { replyTo: { email: opts.replyTo } } : {}),
  });
}

/** Adds (or updates) a contact on the newsletter list. */
export async function addContact(email: string, name?: string) {
  const listId = Number(process.env.BREVO_LIST_ID);
  return brevo("/contacts", {
    email,
    updateEnabled: true,
    ...(name ? { attributes: { FIRSTNAME: name.split(" ")[0], LASTNAME: name.split(" ").slice(1).join(" ") } } : {}),
    ...(listId ? { listIds: [listId] } : {}),
  });
}

/** Creates an email campaign to the newsletter list and sends it now. Returns the campaign id. */
export async function sendCampaign(opts: { name: string; subject: string; previewText?: string; html: string }) {
  const listId = Number(process.env.BREVO_LIST_ID);
  if (!listId) throw new Error("Set BREVO_LIST_ID to your Brevo newsletter list.");
  const created = await brevo<{ id: number }>("/emailCampaigns", {
    name: opts.name,
    subject: opts.subject,
    previewText: opts.previewText,
    sender: sender(),
    htmlContent: opts.html,
    recipients: { listIds: [listId] },
  });
  await brevo(`/emailCampaigns/${created.id}/sendNow`, {});
  return created.id;
}
