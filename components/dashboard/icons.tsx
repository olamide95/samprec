import {
  BadgeCheck, BookOpen, Boxes, Briefcase, Building2, CalendarDays, CalendarRange, ChartColumn, ChartGantt, ClipboardCheck, Cpu, FileUser,
  FolderOpen, GalleryHorizontal, Gauge, GraduationCap, Handshake, IdCard, Inbox, LayoutDashboard, ListChecks, Mail, Newspaper,
  Presentation, Quote, Settings, SquareKanban, UserCog, UserRound, Users, type LucideIcon,
} from "lucide-react";

export const icons: Record<string, LucideIcon> = {
  BadgeCheck, BookOpen, Boxes, Briefcase, Building2, CalendarDays, CalendarRange, ChartColumn, ChartGantt, ClipboardCheck, Cpu, FileUser,
  FolderOpen, GalleryHorizontal, Gauge, GraduationCap, Handshake, IdCard, Inbox, LayoutDashboard, ListChecks, Mail, Newspaper,
  Presentation, Quote, Settings, SquareKanban, UserCog, UserRound, Users,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const C = icons[name] ?? LayoutDashboard;
  return <C className={className} aria-hidden />;
}
