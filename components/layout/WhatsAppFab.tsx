"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { company } from "@/data/samprecData";

export function WhatsAppFab() {
  const pathname = usePathname();
  const context = pathname.startsWith("/academy") ? "Samprec Academy" : pathname.startsWith("/digitals") ? "Samprec Digitals" : "Samprec Consultants";
  const text = encodeURIComponent(`Hello ${context}, I'd like to make an enquiry.`);
  return (
    <a
      href={`https://wa.me/${company.whatsapp}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 rounded-[3px] border border-white/15 bg-ink px-3.5 py-3 text-white transition-colors hover:bg-moss print:hidden"
    >
      <MessageCircle className="size-5 text-brass-bright" />
      <span
        className="max-w-0 overflow-hidden whitespace-nowrap text-[13.5px] transition-all duration-300 group-hover:max-w-48"
        style={{ fontVariationSettings: '"wdth" 104, "wght" 600' }}
      >
        Chat on WhatsApp
      </span>
    </a>
  );
}
