"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, Loader2, X } from "lucide-react";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { initials } from "@/lib/dashboard/format";
import { cn } from "@/lib/utils";

/* ============================================================================
 * Dashboard UI kit — one set of controls used on every screen.
 * ========================================================================== */

export const inputCls =
  "w-full rounded-lg border border-rule bg-white px-3 py-2 text-[14px] text-ink placeholder:text-graphite-light/70 transition focus:border-brass focus:outline-none focus:ring-2 focus:ring-brass/15 disabled:bg-limestone disabled:text-graphite";

type BtnVariant = "primary" | "secondary" | "ghost" | "danger" | "copper";
const btnVariants: Record<BtnVariant, string> = {
  primary: "bg-ink text-white hover:bg-moss",
  copper: "bg-brass text-white hover:bg-copper",
  secondary: "border border-rule bg-white text-ink hover:border-ink/30 hover:bg-limestone",
  ghost: "text-graphite hover:bg-limestone hover:text-ink",
  danger: "bg-risk text-white hover:bg-risk/90",
};

export function Btn({
  children,
  variant = "secondary",
  size = "md",
  href,
  className,
  loading,
  ...rest
}: {
  children: ReactNode;
  variant?: BtnVariant;
  size?: "sm" | "md";
  href?: string;
  loading?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-[600] transition disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap",
    size === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4 text-[14px]",
    btnVariants[variant],
    className,
  );
  if (href)
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  return (
    <button type="button" className={cls} disabled={loading || rest.disabled} {...rest}>
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

/** Status words map to theme colours, so the same word looks the same everywhere. */
const toneOf = (v: string): "ok" | "warn" | "risk" | "info" | "muted" | "brass" => {
  const s = v.toLowerCase();
  if (/(won|hired|paid|done|completed|active|confirmed|open|live|published|attended|low|available|approved|shortlisted)/.test(s)) return "ok";
  if (/(lost|declined|cancel|spam|full|high|urgent|risk|ended|overdue|released)/.test(s)) return "risk";
  if (/(new|prospect|planned|to do|draft|pending)/.test(s)) return "info";
  if (/(review|proposal|few|medium|on hold|on leave|interview|offer|qualif|discovery|demo|in progress|contacted|temporary|contract)/.test(s)) return "warn";
  if (/(permanent|leadership)/.test(s)) return "brass";
  return "muted";
};
const toneCls = {
  ok: "bg-ok/10 text-ok ring-ok/20",
  warn: "bg-warn/10 text-warn ring-warn/25",
  risk: "bg-risk/10 text-risk ring-risk/20",
  info: "bg-info/10 text-info ring-info/20",
  brass: "bg-brass/10 text-brass ring-brass/20",
  muted: "bg-limestone text-graphite ring-rule",
};

export function Badge({ children, tone }: { children: ReactNode; tone?: keyof typeof toneCls }) {
  const t = tone ?? toneOf(String(children ?? ""));
  if (children === undefined || children === null || children === "") return <span className="text-graphite-light">—</span>;
  return <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-[600] ring-1 ring-inset", toneCls[t])}>{children}</span>;
}

export function Card({ children, className, title, action, pad = true }: { children: ReactNode; className?: string; title?: ReactNode; action?: ReactNode; pad?: boolean }) {
  return (
    <section className={cn("rounded-xl border border-rule bg-white", className)}>
      {title && (
        <header className="flex items-center justify-between gap-3 border-b border-rule px-5 py-3.5">
          <h2 className="text-[14px] font-[650] text-ink">{title}</h2>
          {action}
        </header>
      )}
      <div className={pad ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function Stat({ label, value, hint, tone, href }: { label: string; value: ReactNode; hint?: ReactNode; tone?: "risk" | "ok" | "warn"; href?: string }) {
  const body = (
    <>
      <p className="text-[12.5px] font-[600] text-graphite">{label}</p>
      <p className={cn("mt-2 text-[28px] font-[650] leading-none tracking-tight tabular-nums", tone === "risk" ? "text-risk" : tone === "warn" ? "text-warn" : "text-ink")}>{value}</p>
      {hint && <p className="mt-2 text-[12.5px] text-graphite">{hint}</p>}
    </>
  );
  const cls = "block rounded-xl border border-rule bg-white p-5 transition";
  return href ? (
    <Link href={href} className={cn(cls, "hover:border-ink/25 hover:shadow-[0_8px_24px_-16px_rgba(0,0,0,.25)]")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export function PageHeader({ title, description, actions, crumbs }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; crumbs?: { label: string; href?: string }[] }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {crumbs && (
          <nav className="mb-2 flex items-center gap-1.5 text-[12.5px] text-graphite">
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-graphite-light">/</span>}
                {c.href ? (
                  <Link href={c.href} className="hover:text-ink">
                    {c.label}
                  </Link>
                ) : (
                  c.label
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-[24px] font-[700] tracking-tight text-ink md:text-[26px]">{title}</h1>
        {description && <p className="mt-1 max-w-[70ch] text-[14px] text-graphite">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Avatar({ name, src, size = 32 }: { name?: unknown; src?: unknown; size?: number }) {
  return typeof src === "string" && src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="flex shrink-0 items-center justify-center rounded-full bg-ink text-white" style={{ width: size, height: size, fontSize: size * 0.38, fontWeight: 650 }}>
      {initials(name)}
    </span>
  );
}

export function Empty({ title, text, action, icon }: { title: string; text?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      {icon && <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-limestone text-graphite">{icon}</div>}
      <p className="text-[15px] font-[650] text-ink">{title}</p>
      {text && <p className="mt-1 max-w-sm text-[13.5px] text-graphite">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-[14px] text-graphite">
      <Loader2 className="size-4 animate-spin" /> {label}
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, counts }: { tabs: readonly T[]; value: T; onChange: (t: T) => void; counts?: Partial<Record<T, number>> }) {
  return (
    <div className="no-scrollbar -mb-px flex gap-1 overflow-x-auto border-b border-rule">
      {tabs.map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => onChange(t)}
          className={cn(
            "relative whitespace-nowrap px-3.5 py-2.5 text-[13.5px] font-[600] transition-colors",
            value === t ? "text-ink" : "text-graphite hover:text-ink",
          )}
        >
          {t}
          {counts?.[t] !== undefined && <span className="ml-1.5 rounded-full bg-limestone px-1.5 py-0.5 text-[11px] text-graphite">{counts[t]}</span>}
          {value === t && <motion.span layoutId={`tab-${tabs.join("")}`} className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-brass" />}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------ overlays -- */

export function Drawer({ open, onClose, title, subtitle, children, footer, width = "max-w-3xl" }: { open: boolean; onClose: () => void; title: ReactNode; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode; width?: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]">
          <motion.div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            role="dialog"
            aria-modal
            className={cn("absolute inset-y-0 right-0 flex w-full flex-col bg-limestone shadow-2xl", width)}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          >
            <header className="flex items-start justify-between gap-4 border-b border-rule bg-white px-6 py-4">
              <div className="min-w-0">
                <h2 className="truncate text-[17px] font-[700] text-ink">{title}</h2>
                {subtitle && <div className="mt-0.5 text-[13px] text-graphite">{subtitle}</div>}
              </div>
              <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-graphite hover:bg-limestone hover:text-ink">
                <X className="size-5" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto">{children}</div>
            {footer && <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-white px-6 py-3.5">{footer}</footer>}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export function Modal({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <motion.div className="absolute inset-0 bg-ink/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal
            className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.18 }}
          >
            <div className="px-6 pb-2 pt-5">
              <h2 className="text-[17px] font-[700] text-ink">{title}</h2>
            </div>
            <div className="px-6 pb-5 text-[14px] text-graphite">{children}</div>
            {footer && <div className="flex justify-end gap-2 rounded-b-2xl border-t border-rule bg-limestone/60 px-6 py-3.5">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* --------------------------------------------------- toasts & confirms -- */

type Toast = { id: number; kind: "success" | "error" | "info"; text: string };
type Confirm = { title: string; text: string; danger?: boolean; confirmLabel?: string; resolve: (ok: boolean) => void };

const FeedbackCtx = createContext<{
  toast: (text: string, kind?: Toast["kind"]) => void;
  confirm: (o: Omit<Confirm, "resolve">) => Promise<boolean>;
}>({ toast: () => {}, confirm: async () => false });

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [pending, setPending] = useState<Confirm | null>(null);

  const toast = useCallback((text: string, kind: Toast["kind"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 7000 : 3500);
  }, []);
  const confirm = useCallback((o: Omit<Confirm, "resolve">) => new Promise<boolean>((resolve) => setPending({ ...o, resolve })), []);
  const close = (ok: boolean) => {
    pending?.resolve(ok);
    setPending(null);
  };

  return (
    <FeedbackCtx.Provider value={{ toast, confirm }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[100] flex w-full max-w-md -translate-x-1/2 flex-col gap-2 px-4">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="pointer-events-auto flex items-start gap-3 rounded-xl bg-ink px-4 py-3 text-[14px] text-white shadow-xl"
            >
              {t.kind === "success" ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brass-bright" /> : t.kind === "error" ? <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#f0a093]" /> : <Info className="mt-0.5 size-4 shrink-0 text-white/70" />}
              <span>{t.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Modal
        open={Boolean(pending)}
        onClose={() => close(false)}
        title={pending?.title}
        footer={
          <>
            <Btn variant="secondary" onClick={() => close(false)}>
              Cancel
            </Btn>
            <Btn variant={pending?.danger ? "danger" : "primary"} onClick={() => close(true)}>
              {pending?.confirmLabel ?? "Confirm"}
            </Btn>
          </>
        }
      >
        {pending?.text}
      </Modal>
    </FeedbackCtx.Provider>
  );
}

export const useFeedback = () => useContext(FeedbackCtx);

/** Small horizontal progress bar. */
export function Progress({ value, tone }: { value: number; tone?: "ok" | "warn" | "risk" }) {
  const v = Math.max(0, Math.min(100, value || 0));
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-limestone-dim">
        <div className={cn("h-full rounded-full", tone === "risk" ? "bg-risk" : tone === "warn" ? "bg-warn" : "bg-ink")} style={{ width: `${v}%` }} />
      </div>
      <span className="text-[12.5px] tabular-nums text-graphite">{Math.round(v)}%</span>
    </div>
  );
}
