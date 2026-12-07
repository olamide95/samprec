import {
  BadgeCheck, BookOpen, Boxes, Briefcase, Building2, CalendarDays, CalendarRange, ChartGantt, Cpu, FileUser,
  GalleryHorizontal, GraduationCap, Handshake, IdCard, Inbox, LayoutDashboard, ListChecks, Mail, Newspaper,
  Quote, Settings, SquareKanban, UserCog, Users, type LucideIcon,
} from "lucide-react";

export const icons: Record<string, LucideIcon> = {
  BadgeCheck, BookOpen, Boxes, Briefcase, Building2, CalendarDays, CalendarRange, ChartGantt, Cpu, FileUser,
  GalleryHorizontal, GraduationCap, Handshake, IdCard, Inbox, LayoutDashboard, ListChecks, Mail, Newspaper,
  Quote, Settings, SquareKanban, UserCog, Users,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const C = icons[name] ?? LayoutDashboard;
  return <C className={className} aria-hidden />;
}
