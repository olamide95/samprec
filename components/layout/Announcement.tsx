"use client";

import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { useEffect, useState } from "react";

/** A quiet notice set from Dashboard → Site settings. Dismissible per visit. */
export function Announcement({ text, href }: { text?: string; href?: string }) {
  const [show, setShow] = useState(false);
  const key = `ann:${text}`;
  useEffect(() => {
    if (!text) return;
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(key) === "1";
    } catch {
      /* storage unavailable */
    }
    if (dismissed) return;
    const t = setTimeout(() => setShow(true), 1800);
    return () => clearTimeout(t);
  }, [text, key]);
  if (!text || !show) return null;
  const close = () => {
    setShow(false);
    try {
      sessionStorage.setItem(key, "1");
    } catch {
      /* ignore */
    }
  };
  const body = (
    <>
      <span className="size-2 shrink-0 rounded-full bg-brass-bright" />
      <span className="text-[13.5px] leading-snug">{text}</span>
      {href && <ArrowRight className="size-4 shrink-0 text-brass-bright" />}
    </>
  );
  return (
    <div className="fixed bottom-5 left-5 z-[60] flex max-w-[min(440px,calc(100vw-110px))] animate-[rise_.6s_cubic-bezier(.16,1,.3,1)] items-center gap-2 rounded-full bg-ink py-2 pl-4 pr-2 text-white shadow-[0_18px_40px_-18px_rgba(0,0,0,.5)] print:hidden">
      {href ? (
        <Link href={href} className="flex items-center gap-3" onClick={close}>
          {body}
        </Link>
      ) : (
        <span className="flex items-center gap-3">{body}</span>
      )}
      <button type="button" aria-label="Dismiss" onClick={close} className="ml-1 rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white">
        <X className="size-4" />
      </button>
    </div>
  );
}
