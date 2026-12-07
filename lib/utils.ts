import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function buildMailto(to: string, subject: string, body: string) {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Delivers a form: saved to the dashboard inbox (Firestore) and, when
 * FORMS_WEBHOOK_URL is set, also forwarded by /api/inquiry. Returns true when
 * at least one route accepted it; callers fall back to a pre-filled email.
 */
export async function submitForm(payload: Record<string, unknown>): Promise<boolean> {
  const { saveSubmission } = await import("./submit");
  const [saved, forwarded] = await Promise.all([saveSubmission(payload), postWebhook(payload)]);
  return Boolean(saved) || forwarded;
}

async function postWebhook(payload: Record<string, unknown>): Promise<boolean> {
  try {
    const res = await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { delivered?: boolean };
    return data.delivered === true;
  } catch {
    return false;
  }
}
