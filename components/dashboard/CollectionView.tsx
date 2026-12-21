"use client";

import { ArrowDownUp, Download, Eye, EyeOff, Plus, Search, Trash2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { can, useAuth } from "@/lib/dashboard/auth";
import { logActivity, patchRecord, removeRecord, revalidateSite, useCollection, type Row } from "@/lib/dashboard/data";
import { getDef } from "@/lib/dashboard/registry";
import type { CollectionDef } from "@/lib/dashboard/schema";
import { useLookups } from "@/lib/dashboard/useLookups";
import { cn } from "@/lib/utils";
import { Cell, refLabel } from "./Cell";
import { Icon } from "./icons";
import { RecordEditor, friendly } from "./RecordEditor";
import { Btn, Card, Empty, PageHeader, Spinner, useFeedback } from "./ui";

export function CollectionView({ id, extraActions, headerExtra }: { id: string; extraActions?: (r: Row) => ReactNode; headerExtra?: ReactNode }) {
  const def = getDef(id)!;
  return <CollectionInner key={def.id} def={def} extraActions={extraActions} headerExtra={headerExtra} />;
}

function CollectionInner({ def, extraActions, headerExtra }: { def: CollectionDef; extraActions?: (r: Row) => ReactNode; headerExtra?: ReactNode }) {
  const { profile } = useAuth();
  const { toast, confirm } = useFeedback();
  const params = useSearchParams();
  const { rows, loading, error } = useCollection(def.collection);
  const refCols = useMemo(() => Array.from(new Set(def.columns.filter((c) => c.ref).map((c) => c.ref!.collection))), [def]);
  const lookup = useLookups(refCols);
  const editable = can(profile?.role, def.write);

  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("All");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [pub, setPub] = useState<"All" | "Live" | "Draft">("All");
  const [sort, setSort] = useState(def.sort ?? { key: def.titleField, dir: "asc" as const });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<Row | null>(null);
  const [open, setOpen] = useState(false);

  // deep link: ?open=<id> or ?new=1
  useEffect(() => {
    const o = params.get("open");
    if (o && rows.length) {
      const r = rows.find((x) => x.id === o);
      if (r) {
        setEditing(r);
        setOpen(true);
      }
    }
    if (params.get("new") === "1" && editable) {
      setEditing(null);
      setOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, rows.length]);

  // keep the open record fresh when it changes underneath
  useEffect(() => {
    if (editing?.id) {
      const fresh = rows.find((r) => r.id === editing.id);
      if (fresh && fresh.updatedAt !== editing.updatedAt) setEditing(fresh);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const out = rows.filter((r) => {
      if (def.statusField && status !== "All" && r[def.statusField] !== status) return false;
      if (def.publishable && pub !== "All" && Boolean(r.published) !== (pub === "Live")) return false;
      for (const [k, val] of Object.entries(filters)) if (val && r[k] !== val) return false;
      if (!t) return true;
      return def.search.some((k) => {
        const v = r[k];
        return (Array.isArray(v) ? v.join(" ") : String(v ?? "")).toLowerCase().includes(t);
      });
    });
    const col = def.columns.find((c) => c.key === sort.key);
    const val = (r: Row) => {
      const v = r[sort.key];
      if (col?.type === "ref") return refLabel(lookup, col.ref!.collection, v, col.ref!.label, col.ref!.value).toLowerCase();
      if (typeof v === "number") return v;
      return String(v ?? "").toLowerCase();
    };
    return out.sort((a, b) => {
      const x = val(a);
      const y = val(b);
      const empty = (z: unknown) => z === "" || z === undefined;
      if (empty(x) && !empty(y)) return 1;
      if (!empty(x) && empty(y)) return -1;
      const c = x < y ? -1 : x > y ? 1 : 0;
      return sort.dir === "asc" ? c : -c;
    });
  }, [rows, q, status, filters, pub, sort, def, lookup]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: rows.length };
    if (def.statusField) for (const r of rows) c[String(r[def.statusField] ?? "")] = (c[String(r[def.statusField] ?? "")] ?? 0) + 1;
    return c;
  }, [rows, def]);

  const toggleSort = (key: string) => setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
  const allSelected = list.length > 0 && list.every((r) => selected.has(r.id));

  const bulk = async (action: "publish" | "unpublish" | "delete") => {
    const ids = Array.from(selected);
    if (action === "delete" && !(await confirm({ title: `Delete ${ids.length} ${ids.length === 1 ? def.singular : def.title.toLowerCase()}?`, text: "This can't be undone.", danger: true, confirmLabel: "Delete" }))) return;
    try {
      await Promise.all(ids.map((i) => (action === "delete" ? removeRecord(def.collection, i) : patchRecord(def.collection, i, { published: action === "publish" }))));
      if (def.live) revalidateSite(def.collection);
      logActivity(action, def.title, `${ids.length} records`);
      toast(`${ids.length} updated.`);
      setSelected(new Set());
    } catch (e) {
      toast(friendly(e), "error");
    }
  };

  const togglePublished = async (r: Row) => {
    try {
      await patchRecord(def.collection, r.id, { published: !r.published });
      if (def.live) revalidateSite(def.collection);
      toast(r.published ? "Unpublished." : "Published — live within a minute.");
      if (def.afterSave) await def.afterSave({ before: r, after: { ...r, published: !r.published }, id: r.id });
    } catch (e) {
      toast(friendly(e), "error");
    }
  };

  const exportCsv = () => {
    const keys = Array.from(new Set(["id", ...def.fields.map((f) => f.key), ...Object.keys(rows[0] ?? {})])).filter((k) => !["updatedBy", "createdBy"].includes(k));
    const esc = (v: unknown) => {
      const s = Array.isArray(v) ? v.map((x) => (typeof x === "object" ? JSON.stringify(x) : x)).join("; ") : typeof v === "object" && v ? JSON.stringify(v) : String(v ?? "");
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [keys.join(","), ...list.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `samprec-${def.id}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: def.section }, { label: def.title }]}
        title={
          <span className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-ink text-white">
              <Icon name={def.icon} className="size-[18px]" />
            </span>
            {def.title}
          </span>
        }
        description={def.description}
        actions={
          <>
            {headerExtra}
            <Btn onClick={exportCsv} disabled={!rows.length}>
              <Download className="size-4" /> Export
            </Btn>
            {def.canCreate !== false && editable && (
              <Btn
                variant="primary"
                onClick={() => {
                  setEditing(null);
                  setOpen(true);
                }}
              >
                <Plus className="size-4" /> New {def.singular}
              </Btn>
            )}
          </>
        }
      />

      {def.statusField && def.statusOptions && (
        <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto">
          {["All", ...def.statusOptions].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-[600] ring-1 transition",
                status === s ? "bg-ink text-white ring-ink" : "bg-white text-graphite ring-rule hover:text-ink",
              )}
            >
              {s}
              <span className={cn("ml-1.5 tabular-nums", status === s ? "text-white/60" : "text-graphite-light")}>{counts[s] ?? 0}</span>
            </button>
          ))}
        </div>
      )}

      <Card pad={false}>
        <div className="flex flex-col gap-3 border-b border-rule p-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-graphite-light" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Search ${def.title.toLowerCase()}…`}
              className="h-9 w-full rounded-lg border border-rule bg-limestone/50 pl-9 pr-3 text-[14px] focus:border-brass focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {def.filters?.map((f) => (
              <select
                key={f.key}
                value={filters[f.key] ?? ""}
                onChange={(e) => setFilters((x) => ({ ...x, [f.key]: e.target.value }))}
                className="h-9 rounded-lg border border-rule bg-white px-2.5 text-[13px] text-ink focus:border-brass focus:outline-none"
              >
                <option value="">{f.label}: all</option>
                {f.options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ))}
            {def.publishable && (
              <select value={pub} onChange={(e) => setPub(e.target.value as typeof pub)} className="h-9 rounded-lg border border-rule bg-white px-2.5 text-[13px] focus:border-brass focus:outline-none">
                <option value="All">Live & drafts</option>
                <option value="Live">Live only</option>
                <option value="Draft">Drafts only</option>
              </select>
            )}
            <span className="px-1 text-[12.5px] tabular-nums text-graphite">
              {list.length} of {rows.length}
            </span>
          </div>
        </div>

        {selected.size > 0 && editable && (
          <div className="flex flex-wrap items-center gap-2 border-b border-rule bg-brass-pale/50 px-4 py-2.5 text-[13px]">
            <span className="font-[600]">{selected.size} selected</span>
            {def.publishable && (
              <>
                <Btn size="sm" onClick={() => bulk("publish")}>
                  <Eye className="size-3.5" /> Publish
                </Btn>
                <Btn size="sm" onClick={() => bulk("unpublish")}>
                  <EyeOff className="size-3.5" /> Unpublish
                </Btn>
              </>
            )}
            <Btn size="sm" variant="ghost" className="text-risk" onClick={() => bulk("delete")}>
              <Trash2 className="size-3.5" /> Delete
            </Btn>
            <button type="button" className="ml-auto text-graphite hover:text-ink" onClick={() => setSelected(new Set())}>
              Clear
            </button>
          </div>
        )}

        {loading ? (
          <Spinner />
        ) : error ? (
          <Empty title="Couldn't load this list" text={error} />
        ) : list.length === 0 ? (
          <Empty
            icon={<Icon name={def.icon} className="size-5" />}
            title={rows.length ? "Nothing matches" : `No ${def.title.toLowerCase()} yet`}
            text={rows.length ? "Try a different search or filter." : def.canCreate === false ? "New items arrive here from the website." : `Create the first ${def.singular} to get started.`}
            action={
              !rows.length && def.canCreate !== false && editable ? (
                <Btn variant="primary" onClick={() => { setEditing(null); setOpen(true); }}>
                  <Plus className="size-4" /> New {def.singular}
                </Btn>
              ) : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-rule bg-limestone/40 text-[12px] text-graphite">
                  {editable && (
                    <th className="w-10 px-4 py-2.5">
                      <input
                        type="checkbox"
                        aria-label="Select all"
                        checked={allSelected}
                        onChange={() => setSelected(allSelected ? new Set() : new Set(list.map((r) => r.id)))}
                        className="size-4 accent-[var(--color-ink)]"
                      />
                    </th>
                  )}
                  {def.columns.map((c) => (
                    <th key={c.key} className="whitespace-nowrap px-3 py-2.5 font-[600]">
                      {c.label ? (
                        <button type="button" onClick={() => toggleSort(c.key)} className="inline-flex items-center gap-1 hover:text-ink">
                          {c.label}
                          <ArrowDownUp className={cn("size-3", sort.key === c.key ? "text-brass" : "opacity-30")} />
                        </button>
                      ) : null}
                    </th>
                  ))}
                  {def.publishable && editable && <th className="w-24 px-3 py-2.5" />}
                </tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => {
                      setEditing(r);
                      setOpen(true);
                    }}
                    className={cn("cursor-pointer border-b border-rule/70 transition last:border-0 hover:bg-limestone/60", selected.has(r.id) && "bg-brass-pale/40", r.status === "New" && "font-[500]")}
                  >
                    {editable && (
                      <td className="px-4 py-2.5" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label="Select row"
                          checked={selected.has(r.id)}
                          onChange={() =>
                            setSelected((s) => {
                              const n = new Set(s);
                              if (n.has(r.id)) n.delete(r.id);
                              else n.add(r.id);
                              return n;
                            })
                          }
                          className="size-4 accent-[var(--color-ink)]"
                        />
                      </td>
                    )}
                    {def.columns.map((c) => (
                      <td key={c.key} className={cn("px-3 py-2.5 align-middle", c.type === "image" && "w-12")}>
                        <Cell col={c} row={r} lookup={lookup} titleKey={def.titleField} />
                      </td>
                    ))}
                    {def.publishable && editable && (
                      <td className="px-3 py-2.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => togglePublished(r)}
                          className={cn("rounded-md px-2 py-1 text-[12px] font-[600] transition", r.published ? "text-graphite hover:bg-limestone" : "text-brass hover:bg-brass-pale")}
                        >
                          {r.published ? "Unpublish" : "Publish"}
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <RecordEditor def={def} record={editing} open={open} onClose={() => setOpen(false)} extraActions={extraActions} />
    </div>
  );
}
