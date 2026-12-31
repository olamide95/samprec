"use client";

import { MessageCircle } from "lucide-react";
import { useSitePath } from "@/lib/useSitePath";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { company } from "@/data/samprecData";

export function WhatsAppFab() {
  const pathname = useSitePath();
  const context = pathname.startsWith("/academy") ? "Samprec Academy" : pathname.startsWith("/digitals") ? "Samprec Digitals" : "Samprec Consultants";
  const text = encodeURIComponent(`Hello ${context}, I'd like to make an enquiry.`);
  // Stays out of the way of the home hero's controls until the visitor scrolls.
  const [show, setShow] = useState(pathname !== "/");
  useEffect(() => {
    if (pathname !== "/") return setShow(true);
    const on = () => setShow(window.scrollY > window.innerHeight * 0.6);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [pathname]);
  return (
    <a
      href={`https://wa.me/${company.whatsapp}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className={cn(
        "group fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 rounded-full border border-white/15 bg-ink px-3.5 py-3 text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,.45)] transition-all duration-500 hover:bg-moss print:hidden",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      <MessageCircle className="size-5 text-brass-bright" />
      <span
        className="max-w-0 overflow-hidden whitespace-nowrap text-[13.5px] transition-all duration-300 group-hover:max-w-48"
        style={{ fontWeight: 600 }}
      >
        Chat on WhatsApp
      </span>
    </a>
  );
}
