"use client";

import { Check, Film, Minus } from "lucide-react";
import type { Row } from "@/lib/dashboard/data";
import { ago, daysUntil, naira, shortDate } from "@/lib/dashboard/format";
import type { ColumnDef } from "@/lib/dashboard/schema";
import { cn } from "@/lib/utils";
import { Avatar, Badge, Progress } from "./ui";

export type Lookup = Record<string, Map<string, Row>>;

export function refLabel(lookup: Lookup, collection: string, id: unknown, label: string, valueKey?: string) {
  if (!id) return "";
  const map = lookup[collection];
  if (!map) return String(id);
  const r = valueKey ? Array.from(map.values()).find((x) => x[valueKey] === id) : map.get(String(id));
  return r ? String(r[label] ?? id) : String(id);
}

export function Cell({ col, row, lookup, titleKey }: { col: ColumnDef; row: Row; lookup: Lookup; titleKey?: string }) {
  const v = row[col.key];
  switch (col.type) {
    case "badge":
      return <Badge>{v ? String(v) : ""}</Badge>;
    case "date": {
      if (!v) return <span className="text-graphite-light">—</span>;
      const d = daysUntil(v);
      const soon = col.key === "endDate" || col.key === "due";
      return <span className={cn("whitespace-nowrap tabular-nums", soon && d < 0 ? "text-risk" : soon && d <= 14 ? "text-warn font-[600]" : "")}>{shortDate(v)}</span>;
    }
    case "ago":
      return <span className="whitespace-nowrap text-graphite">{ago(v)}</span>;
    case "money":
      return <span className="whitespace-nowrap tabular-nums">{v ? naira(v, true) : "—"}</span>;
    case "percent":
      return <Progress value={Number(v ?? 0)} />;
    case "bool":
      return v ? <Check className="size-4 text-ok" /> : <Minus className="size-4 text-graphite-light" />;
    case "image":
      return typeof v === "string" && v ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={v} alt="" className="size-9 rounded-md object-cover" />
      ) : (
        <Avatar name={row[titleKey ?? "name"] ?? row.title} size={36} />
      );
    case "video":
      return typeof v === "string" && v ? <Film className="size-4 text-ok" aria-label="Has video" /> : <Minus className="size-4 text-graphite-light" />;
    case "ref":
      return <span className="truncate">{refLabel(lookup, col.ref!.collection, v, col.ref!.label, col.ref!.value) || <span className="text-graphite-light">—</span>}</span>;
    case "tags":
      return <span className="truncate text-graphite">{Array.isArray(v) ? v.join(", ") : ""}</span>;
    default:
      return <span className={cn("block max-w-[340px] truncate", col.key === titleKey && "font-[600] text-ink")}>{v === undefined || v === null || v === "" ? <span className="text-graphite-light">—</span> : String(v)}</span>;
  }
}
