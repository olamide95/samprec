"use client";

import { ArrowDown, ArrowUp, Bold, Eye, FileText, Film, Heading2, ImagePlus, Italic, Link2, List, Loader2, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { VIDEO_MAX_MB, VIDEO_TYPES, videoSource } from "@/lib/video";
import { useEffect, useMemo, useRef, useState } from "react";
import { Markdown } from "@/components/ui/Markdown";
import { privateFileUrl, uploadInternal, uploadPublic, useCollection } from "@/lib/dashboard/data";
import { naira, slugify } from "@/lib/dashboard/format";
import type { FieldDef } from "@/lib/dashboard/schema";
import { cn } from "@/lib/utils";
import { inputCls, useFeedback } from "./ui";

type V = Record<string, unknown>;

export function FieldShell({ field, children, error }: { field: FieldDef; children: React.ReactNode; error?: string }) {
  return (
    <div className={cn(field.half ? "col-span-2 sm:col-span-1" : "col-span-2")}>
      <label className="mb-1.5 block text-[12.5px] font-[650] text-ink">
        {field.label}
        {field.required && <span className="text-risk"> *</span>}
      </label>
      {children}
      {error ? <p className="mt-1 text-[12px] text-risk">{error}</p> : field.help ? <p className="mt-1 text-[12px] text-graphite">{field.help}</p> : null}
    </div>
  );
}

export function FieldInput({ field, value, onChange, all, folder, readOnly }: { field: FieldDef; value: unknown; onChange: (v: unknown) => void; all: V; folder: string; readOnly?: boolean }) {
  const str = value === undefined || value === null ? "" : String(value);
  switch (field.type) {
    case "text":
    case "email":
    case "phone":
    case "url":
      return (
        <input
          className={inputCls}
          type={field.type === "email" ? "email" : field.type === "phone" ? "tel" : field.type === "url" ? "url" : "text"}
          value={str}
          placeholder={field.placeholder}
          disabled={readOnly}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "textarea":
      return <textarea className={inputCls} rows={field.rows ?? 3} value={str} placeholder={field.placeholder} disabled={readOnly} onChange={(e) => onChange(e.target.value)} />;
    case "markdown":
      return <MarkdownInput value={str} onChange={onChange} rows={field.rows} folder={folder} />;
    case "number":
      return <input className={inputCls} type="number" value={str} disabled={readOnly} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />;
    case "money":
      return (
        <div>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[14px] text-graphite">₦</span>
            <input className={cn(inputCls, "pl-7 tabular-nums")} type="number" min={0} value={str} disabled={readOnly} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />
          </div>
          {Number(value) >= 1000 && <p className="mt-1 text-[12px] text-graphite">{naira(value)} · {naira(value, true)}</p>}
        </div>
      );
    case "percent":
      return (
        <div className="flex items-center gap-3">
          <input type="range" min={0} max={100} step={5} value={Number(value ?? 0)} disabled={readOnly} onChange={(e) => onChange(Number(e.target.value))} className="flex-1 accent-[var(--color-brass)]" />
          <span className="w-12 text-right text-[14px] font-[600] tabular-nums">{Number(value ?? 0)}%</span>
        </div>
      );
    case "date":
      return <input className={inputCls} type="date" value={str.slice(0, 10)} disabled={readOnly} onChange={(e) => onChange(e.target.value || null)} />;
    case "select":
      return (
        <select className={inputCls} value={str} disabled={readOnly} onChange={(e) => onChange(e.target.value || null)}>
          <option value="">—</option>
          {field.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
          {str && !field.options?.includes(str) && <option value={str}>{str}</option>}
        </select>
      );
    case "multiselect": {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="flex flex-wrap gap-1.5">
          {field.options?.map((o) => {
            const on = arr.includes(o);
            return (
              <button
                key={o}
                type="button"
                disabled={readOnly}
                onClick={() => onChange(on ? arr.filter((x) => x !== o) : [...arr, o])}
                className={cn("rounded-full px-3 py-1 text-[13px] ring-1 transition", on ? "bg-ink text-white ring-ink" : "bg-white text-graphite ring-rule hover:ring-ink/30")}
              >
                {o}
              </button>
            );
          })}
        </div>
      );
    }
    case "tags":
      return <TagsInput value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} placeholder={field.placeholder} />;
    case "paragraphs":
      return <ParagraphsInput value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} />;
    case "boolean":
      return (
        <button
          type="button"
          role="switch"
          aria-checked={Boolean(value)}
          disabled={readOnly}
          onClick={() => onChange(!value)}
          className={cn("relative inline-flex h-6 w-11 items-center rounded-full transition", value ? "bg-ok" : "bg-limestone-dim ring-1 ring-inset ring-rule")}
        >
          <span className={cn("inline-block size-5 rounded-full bg-white shadow transition", value ? "translate-x-[22px]" : "translate-x-0.5")} />
        </button>
      );
    case "image":
      return <ImageInput value={str} onChange={onChange} folder={folder} />;
    case "video":
      return <VideoInput value={str} onChange={onChange} folder={folder} />;
    case "gallery":
      return <GalleryInput value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} folder={folder} />;
    case "slug":
      return <SlugInput value={str} onChange={onChange} source={String(all[field.from ?? "title"] ?? "")} existing={Boolean(all.id)} />;
    case "ref":
      return <RefInput field={field} value={str} onChange={onChange} readOnly={readOnly} />;
    case "repeater":
      return <RepeaterInput field={field} value={Array.isArray(value) ? (value as V[]) : []} onChange={onChange} folder={folder} />;
    case "file":
      return <FileLink path={str} />;
    case "upload":
      return <UploadInput value={str} onChange={onChange} folder={folder} readOnly={readOnly} />;
    default:
      return null;
  }
}

/* ------------------------------------------------------------- inputs -- */

function TagsInput({ value, onChange, placeholder }: { value: string[]; onChange: (v: unknown) => void; placeholder?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const parts = draft
      .split(/\n|,(?=\s)/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length) onChange([...value, ...parts]);
    setDraft("");
  };
  return (
    <div className="rounded-lg border border-rule bg-white p-2 focus-within:border-brass focus-within:ring-2 focus-within:ring-brass/15">
      {value.length > 0 && (
        <ul className="mb-1.5 flex flex-wrap gap-1.5">
          {value.map((t, i) => (
            <li key={i} className="group flex max-w-full items-center gap-1 rounded-md bg-limestone px-2 py-1 text-[13px] text-ink">
              <span className="truncate">{t}</span>
              <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((_, k) => k !== i))} className="text-graphite hover:text-risk">
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        className="w-full bg-transparent px-1 py-1 text-[14px] focus:outline-none"
        value={draft}
        placeholder={placeholder ?? "Type and press Enter"}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add();
          } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={add}
      />
    </div>
  );
}

function ParagraphsInput({ value, onChange }: { value: string[]; onChange: (v: unknown) => void }) {
  const list = value.length ? value : [""];
  return (
    <div className="space-y-2">
      {list.map((p, i) => (
        <div key={i} className="flex gap-2">
          <textarea className={inputCls} rows={3} value={p} onChange={(e) => onChange(list.map((x, k) => (k === i ? e.target.value : x)))} />
          <button type="button" aria-label="Remove paragraph" onClick={() => onChange(list.filter((_, k) => k !== i))} className="self-start rounded-lg p-2 text-graphite hover:bg-white hover:text-risk">
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...list, ""])} className="inline-flex items-center gap-1.5 text-[13px] font-[600] text-brass hover:text-copper">
        <Plus className="size-4" /> Add paragraph
      </button>
    </div>
  );
}

/** New records follow the title; saved records keep their address unless edited by hand. */
function SlugInput({ value, onChange, source, existing }: { value: string; onChange: (v: unknown) => void; source: string; existing: boolean }) {
  const [manual, setManual] = useState(false);
  const locked = existing || manual;
  const auto = slugify(source);
  const shown = locked ? value : auto;
  useEffect(() => {
    if (!locked && auto !== value) onChange(auto);
  }, [locked, auto, value, onChange]);
  return (
    <div className="flex items-center gap-2">
      <span className="text-[13px] text-graphite">/</span>
      <input
        className={cn(inputCls, "font-mono text-[13px]")}
        value={shown}
        onChange={(e) => {
          setManual(true);
          onChange(slugify(e.target.value));
        }}
      />
      {manual && !existing && (
        <button type="button" onClick={() => setManual(false)} className="whitespace-nowrap text-[12px] font-[600] text-brass">
          From title
        </button>
      )}
    </div>
  );
}

function RefInput({ field, value, onChange, readOnly }: { field: FieldDef; value: string; onChange: (v: unknown) => void; readOnly?: boolean }) {
  const { rows } = useCollection(field.ref!.collection);
  const opts = useMemo(
    () =>
      rows
        .filter((r) => !field.ref!.filter || field.ref!.filter(r))
        .map((r) => ({
          value: String(field.ref!.value ? r[field.ref!.value] ?? r.id : r.id),
          label: String(r[field.ref!.label] ?? r.id),
          sub: field.ref!.sub ? String(r[field.ref!.sub] ?? "") : "",
        }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [rows, field.ref],
  );
  return (
    <select className={inputCls} value={value} disabled={readOnly} onChange={(e) => onChange(e.target.value || null)}>
      <option value="">—</option>
      {opts.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
          {o.sub ? ` — ${o.sub}` : ""}
        </option>
      ))}
      {value && !opts.some((o) => o.value === value) && <option value={value}>{value}</option>}
    </select>
  );
}

function ImageInput({ value, onChange, folder }: { value: string; onChange: (v: unknown) => void; folder: string }) {
  const { toast } = useFeedback();
  const [pct, setPct] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const upload = async (file?: File) => {
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) return toast("Images must be under 12 MB.", "error");
    try {
      setPct(0);
      onChange(await uploadPublic(folder, file, setPct));
    } catch (e) {
      toast(`Upload failed: ${(e as Error).message}`, "error");
    } finally {
      setPct(null);
    }
  };
  return (
    <div
      className="flex items-center gap-4"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        upload(e.dataTransfer.files?.[0]);
      }}
    >
      <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-rule bg-white">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="size-full object-cover" />
        ) : (
          <ImagePlus className="size-6 text-graphite-light" />
        )}
        {pct !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/60 text-[13px] font-[600] text-white">
            <Loader2 className="mr-1 size-4 animate-spin" />
            {pct}%
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => input.current?.click()} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rule bg-white px-3 text-[13px] font-[600] hover:bg-limestone">
            <Upload className="size-3.5" /> {value ? "Replace" : "Upload"}
          </button>
          {value && (
            <button type="button" onClick={() => onChange(null)} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[13px] font-[600] text-risk hover:bg-risk/5">
              <Trash2 className="size-3.5" /> Remove
            </button>
          )}
        </div>
        <input className={cn(inputCls, "h-8 text-[12.5px]")} placeholder="…or paste an image URL" value={value} onChange={(e) => onChange(e.target.value)} />
        <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
      </div>
    </div>
  );
}

/** Upload a video (MP4, WebM or MOV) to the website's storage, or paste a YouTube / Vimeo link. */
function VideoInput({ value, onChange, folder }: { value: string; onChange: (v: unknown) => void; folder: string }) {
  const { toast } = useFeedback();
  const [pct, setPct] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const upload = async (file?: File) => {
    if (!file) return;
    if (!VIDEO_TYPES.includes(file.type)) return toast("Use an MP4, WebM or MOV video.", "error");
    if (file.size > VIDEO_MAX_MB * 1024 * 1024) return toast(`Videos must be under ${VIDEO_MAX_MB} MB. Upload a longer one to YouTube and paste its link instead.`, "error");
    try {
      setPct(0);
      onChange(await uploadPublic(`${folder}/videos`, file, setPct));
    } catch (e) {
      toast(`Upload failed: ${(e as Error).message}`, "error");
    } finally {
      setPct(null);
    }
  };
  const bad = value && !videoSource(value);
  return (
    <div
      className="space-y-2"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        upload(e.dataTransfer.files?.[0]);
      }}
    >
      {value && !bad ? (
        <VideoPlayer url={value} className="max-w-md" />
      ) : (
        <div className="flex h-24 max-w-md items-center justify-center rounded-lg border border-dashed border-rule bg-white text-[13px] text-graphite">
          <Film className="mr-2 size-5 text-graphite-light" /> Drop a video here
        </div>
      )}
      {pct !== null && (
        <div className="max-w-md">
          <div className="h-1.5 overflow-hidden rounded-full bg-limestone">
            <div className="h-full bg-brass transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 flex items-center text-[12px] text-graphite">
            <Loader2 className="mr-1 size-3.5 animate-spin" /> Uploading… {pct}% — keep this window open
          </p>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={pct !== null} onClick={() => input.current?.click()} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rule bg-white px-3 text-[13px] font-[600] hover:bg-limestone disabled:opacity-50">
          <Upload className="size-3.5" /> {value ? "Replace video" : "Upload video"}
        </button>
        {value && (
          <button type="button" onClick={() => onChange(null)} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[13px] font-[600] text-risk hover:bg-risk/5">
            <Trash2 className="size-3.5" /> Remove
          </button>
        )}
      </div>
      <input className={cn(inputCls, "h-8 max-w-md text-[12.5px]")} placeholder="…or paste a YouTube or Vimeo link" value={value} onChange={(e) => onChange(e.target.value.trim())} />
      {bad ? <p className="text-[12px] text-risk">That doesn’t look like a video link. Paste a YouTube, Vimeo or video file link.</p> : null}
      <input ref={input} type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
    </div>
  );
}

function GalleryInput({ value, onChange, folder }: { value: string[]; onChange: (v: unknown) => void; folder: string }) {
  const { toast } = useFeedback();
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const urls: string[] = [];
      for (const f of Array.from(files)) urls.push(await uploadPublic(folder, f));
      onChange([...value, ...urls]);
    } catch (e) {
      toast(`Upload failed: ${(e as Error).message}`, "error");
    } finally {
      setBusy(false);
    }
  };
  const move = (i: number, d: -1 | 1) => {
    const n = [...value];
    const j = i + d;
    if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {value.map((src, i) => (
          <div key={src + i} className="group relative aspect-square overflow-hidden rounded-lg bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="size-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-ink/70 p-1.5 opacity-0 transition group-hover:opacity-100">
              <span className="flex gap-1">
                <button type="button" aria-label="Move earlier" onClick={() => move(i, -1)} className="rounded bg-white/90 p-1"><ArrowUp className="size-3 -rotate-90" /></button>
                <button type="button" aria-label="Move later" onClick={() => move(i, 1)} className="rounded bg-white/90 p-1"><ArrowDown className="size-3 -rotate-90" /></button>
              </span>
              <button type="button" aria-label="Remove" onClick={() => onChange(value.filter((_, k) => k !== i))} className="rounded bg-white/90 p-1 text-risk"><Trash2 className="size-3" /></button>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => input.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-rule bg-white text-[12px] text-graphite hover:border-brass hover:text-brass">
          {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          {busy ? "Uploading" : "Add photos"}
        </button>
      </div>
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
    </div>
  );
}

function RepeaterInput({ field, value, onChange, folder }: { field: FieldDef; value: V[]; onChange: (v: unknown) => void; folder: string }) {
  const sub = field.fields ?? [];
  const setRow = (i: number, k: string, v: unknown) => onChange(value.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const move = (i: number, d: -1 | 1) => {
    const n = [...value];
    const j = i + d;
    if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  const compact = sub.every((f) => ["text", "date", "boolean", "number", "money", "select"].includes(f.type));
  return (
    <div className="space-y-2">
      {value.map((row, i) => (
        <div key={i} className="rounded-lg border border-rule bg-white p-3">
          <div className={cn("grid gap-2", compact ? "sm:grid-cols-[repeat(var(--n),minmax(0,1fr))_auto] items-center" : "")} style={{ ["--n" as string]: sub.length }}>
            {sub.map((f) => (
              <div key={f.key} className={compact ? "" : "mb-2"}>
                {!compact && <p className="mb-1 text-[12px] font-[600] text-graphite">{f.label}</p>}
                {compact && f.type === "boolean" ? (
                  <label className="flex items-center gap-2 text-[13px] text-graphite">
                    <input type="checkbox" checked={Boolean(row[f.key])} onChange={(e) => setRow(i, f.key, e.target.checked)} className="size-4 accent-[var(--color-ok)]" />
                    {f.label}
                  </label>
                ) : (
                  <div title={f.label}>
                    <FieldInput field={{ ...f, placeholder: f.placeholder ?? f.label }} value={row[f.key]} onChange={(v) => setRow(i, f.key, v)} all={row} folder={folder} />
                  </div>
                )}
              </div>
            ))}
            <div className="flex items-center gap-0.5 justify-self-end">
              <button type="button" aria-label="Move up" onClick={() => move(i, -1)} className="rounded p-1.5 text-graphite hover:bg-limestone"><ArrowUp className="size-3.5" /></button>
              <button type="button" aria-label="Move down" onClick={() => move(i, 1)} className="rounded p-1.5 text-graphite hover:bg-limestone"><ArrowDown className="size-3.5" /></button>
              <button type="button" aria-label="Remove row" onClick={() => onChange(value.filter((_, j) => j !== i))} className="rounded p-1.5 text-graphite hover:bg-risk/5 hover:text-risk"><Trash2 className="size-3.5" /></button>
            </div>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, {}])} className="inline-flex items-center gap-1.5 text-[13px] font-[600] text-brass hover:text-copper">
        <Plus className="size-4" /> Add {field.label.toLowerCase().replace(/s$/, "")}
      </button>
    </div>
  );
}

function MarkdownInput({ value, onChange, rows = 16, folder }: { value: string; onChange: (v: unknown) => void; rows?: number; folder: string }) {
  const [preview, setPreview] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const { toast } = useFeedback();
  const wrap = (before: string, after = before, placeholder = "text") => {
    const el = ref.current;
    if (!el) return;
    const s = el.selectionStart;
    const e = el.selectionEnd;
    const sel = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + sel.length);
    });
  };
  const line = (prefix: string) => {
    const el = ref.current;
    if (!el) return;
    const s = el.selectionStart;
    const start = value.lastIndexOf("\n", s - 1) + 1;
    onChange(value.slice(0, start) + prefix + value.slice(start));
    requestAnimationFrame(() => el.focus());
  };
  const insertImage = async (f?: File) => {
    if (!f) return;
    try {
      const url = await uploadPublic(folder, f);
      onChange(`${value}\n\n![${f.name.replace(/\.[^.]+$/, "")}](${url})\n\n`);
    } catch (e) {
      toast(`Upload failed: ${(e as Error).message}`, "error");
    }
  };
  const tool = "rounded p-1.5 text-graphite hover:bg-limestone hover:text-ink";
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  return (
    <div className="overflow-hidden rounded-lg border border-rule bg-white focus-within:border-brass focus-within:ring-2 focus-within:ring-brass/15">
      <div className="flex items-center gap-0.5 border-b border-rule bg-limestone/50 px-2 py-1">
        <button type="button" className={tool} title="Heading" onClick={() => line("## ")}><Heading2 className="size-4" /></button>
        <button type="button" className={tool} title="Bold" onClick={() => wrap("**")}><Bold className="size-4" /></button>
        <button type="button" className={tool} title="Italic" onClick={() => wrap("*")}><Italic className="size-4" /></button>
        <button type="button" className={tool} title="Bulleted list" onClick={() => line("- ")}><List className="size-4" /></button>
        <button type="button" className={tool} title="Link" onClick={() => wrap("[", "](https://)", "link text")}><Link2 className="size-4" /></button>
        <button type="button" className={tool} title="Insert image" onClick={() => file.current?.click()}><ImagePlus className="size-4" /></button>
        <span className="ml-auto text-[12px] text-graphite">{words} words · ~{Math.max(1, Math.round(words / 220))} min</span>
        <button type="button" onClick={() => setPreview((p) => !p)} className="ml-2 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12.5px] font-[600] text-ink hover:bg-white">
          {preview ? <Pencil className="size-3.5" /> : <Eye className="size-3.5" />} {preview ? "Write" : "Preview"}
        </button>
      </div>
      {preview ? (
        <div className="max-h-[560px] overflow-y-auto px-6 py-4">
          <Markdown source={value} className="prose-samprec" />
        </div>
      ) : (
        <textarea ref={ref} className="block w-full resize-y px-4 py-3 font-[inherit] text-[14.5px] leading-relaxed focus:outline-none" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => insertImage(e.target.files?.[0])} />
    </div>
  );
}

/** Accepted for internal documents: PDF, Office files, drawings, images and zips, up to 50 MB. */
export const INTERNAL_ACCEPT = ".pdf,.doc,.docx,.xls,.xlsx,.xlsm,.ppt,.pptx,.csv,.txt,.dwg,.dxf,.zip,.png,.jpg,.jpeg,.mpp";
export const INTERNAL_MAX_MB = 50;

function UploadInput({ value, onChange, folder, readOnly }: { value: string; onChange: (v: unknown) => void; folder: string; readOnly?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [pct, setPct] = useState<number | null>(null);
  const { toast } = useFeedback();
  const upload = async (file?: File) => {
    if (!file) return;
    if (file.size > INTERNAL_MAX_MB * 1024 * 1024) return toast(`Files must be under ${INTERNAL_MAX_MB} MB.`, "error");
    setPct(0);
    try {
      onChange(await uploadInternal(folder, file, setPct));
    } catch (e) {
      toast(`Upload failed: ${(e as Error).message}`, "error");
    } finally {
      setPct(null);
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <FileLink path={value} />
      {!readOnly && (
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={pct !== null}
          className="inline-flex items-center gap-2 rounded-lg border border-dashed border-rule bg-white px-3 py-2 text-[13px] font-[600] hover:border-brass"
        >
          {pct !== null ? <Loader2 className="size-4 animate-spin text-brass" /> : <Upload className="size-4 text-brass" />}
          {pct !== null ? `Uploading ${pct}%` : value ? "Replace file" : "Upload file"}
        </button>
      )}
      <input ref={input} type="file" accept={INTERNAL_ACCEPT} className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
    </div>
  );
}

function FileLink({ path }: { path: string }) {
  const { toast } = useFeedback();
  if (!path) return <p className="text-[13px] text-graphite">No file attached.</p>;
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          window.open(await privateFileUrl(path), "_blank", "noopener");
        } catch {
          toast("Couldn't open the file. Check your access.", "error");
        }
      }}
      className="inline-flex items-center gap-2 rounded-lg border border-rule bg-white px-3 py-2 text-[13px] font-[600] hover:bg-limestone"
    >
      <FileText className="size-4 text-brass" /> Open {path.split("/").pop()?.replace(/^\d+-/, "")}
    </button>
  );
}
