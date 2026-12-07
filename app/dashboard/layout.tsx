import type { Metadata } from "next";
import { Gate } from "@/components/dashboard/Gate";

export const metadata: Metadata = {
  title: { default: "Practice console", template: "%s | Samprec console" },
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <Gate>{children}</Gate>;
}
