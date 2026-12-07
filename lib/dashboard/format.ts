export const naira = (n: unknown, compact = false) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return "—";
  if (compact) {
    if (Math.abs(v) >= 1e9) return `₦${(v / 1e9).toFixed(v >= 1e10 ? 1 : 2)}bn`;
    if (Math.abs(v) >= 1e6) return `₦${(v / 1e6).toFixed(v >= 1e7 ? 0 : 1)}m`;
    if (Math.abs(v) >= 1e3) return `₦${(v / 1e3).toFixed(0)}k`;
  }
  return `₦${v.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
};

export const shortDate = (iso: unknown) => {
  if (!iso || typeof iso !== "string") return "—";
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export const ago = (iso: unknown) => {
  if (!iso || typeof iso !== "string") return "";
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return shortDate(iso);
};

export const daysUntil = (iso: unknown) => {
  if (!iso || typeof iso !== "string") return Infinity;
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso).getTime();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((d - today.getTime()) / 86400000);
};

export const today = () => new Date().toISOString().slice(0, 10);

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

export const initials = (name: unknown) =>
  String(name ?? "?")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
