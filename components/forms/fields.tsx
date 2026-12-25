import { CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const inputCls =
  "w-full rounded-[3px] bg-white px-4 py-3 text-sm text-ink ring-1 ring-rule placeholder:text-graphite-light focus:outline-none focus:ring-2 focus:ring-brass";

export const darkInputCls =
  // [color-scheme:dark] + option colours: the open dropdown list of a <select> uses the
  // system's own colours, which showed white text on white on dark sections.
  "w-full rounded-[3px] bg-white/5 px-4 py-3 text-sm text-white ring-1 ring-white/15 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-brass [color-scheme:dark] [&_option]:bg-[#1d1a15] [&_option]:text-white";

export function Field({ label, children, className, dark, required }: { label: string; children: ReactNode; className?: string; dark?: boolean; required?: boolean }) {
  return (
    <label className={cn("block", className)}>
      <span className={cn("t-label", dark ? "text-white/50" : "text-graphite-light")}>
        {label}
        {required && " *"}
      </span>
      <span className="mt-2 block">{children}</span>
    </label>
  );
}

export function SuccessPanel({ sent, title, sentText, mailtoText, children, dark }: { sent: boolean; title?: string; sentText: string; mailtoText: string; children?: ReactNode; dark?: boolean }) {
  return (
    <div className="py-10 text-center">
      <CheckCircle2 className="mx-auto size-14 text-brass" />
      <p className={cn("font-display mt-5 text-2xl font-semibold tracking-tight md:text-3xl", dark && "text-white")}>{title ?? (sent ? "Received — thank you." : "Your email is ready to send.")}</p>
      <p className={cn("mx-auto mt-3 max-w-md", dark ? "text-white/60" : "text-graphite")}>{sent ? sentText : mailtoText}</p>
      {children && <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v);
export const isPhone = (v: string) => v.replace(/\D/g, "").length >= 7;
