"use client";

import { ExternalLink, Mail, MessageCircle, Phone, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { can, useAuth } from "@/lib/dashboard/auth";
import { logActivity, removeRecord, revalidateSite, saveRecord, type Row } from "@/lib/dashboard/data";
import { ago, shortDate } from "@/lib/dashboard/format";
import type { CollectionDef, FieldDef } from "@/lib/dashboard/schema";
import { FieldInput, FieldShell } from "./FormFields";
import { Badge, Btn, Drawer, Tabs, useFeedback } from "./ui";

const META = new Set(["id", "createdAt", "updatedAt", "createdBy", "updatedBy", "type", "source"]);

const visible = (f: FieldDef, v: Record<string, unknown>) => !f.when || f.when(v);

export function RecordEditor({
  def,
  record,
  open,
  onClose,
  extraActions,
  onSaved,
  initial,
}: {
  def: CollectionDef;
  record: Row | null;
  open: boolean;
  onClose: () => void;
  extraActions?: (r: Row) => ReactNode;
  onSaved?: (id: string) => void;
  /** Pre-filled values for a new record. */
  initial?: Record<string, unknown>;
}) {
  const { profile } = useAuth();
  const { toast, confirm } = useFeedback();
  const editable = can(profile?.role, def.write);
  const isNew = !record?.id;
  const [v, setV] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [ready, setReady] = useState(false);

  const tabs = useMemo(() => Array.from(new Set(def.fields.map((f) => f.tab ?? "Details"))), [def]);
  const [tab, setTab] = useState(tabs[0]);

  useEffect(() => {
    if (!open) {
      setReady(false);
      return;
    }
    setV(record ? { ...record } : { ...(def.defaults ?? {}), ...(initial ?? {}) });
    setReady(true);
    setErrors({});
    setDirty(false);
    setTab(tabs[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, record, def, tabs]);

  const set = (k: string, val: unknown) => {
    setV((x) => ({ ...x, [k]: val }));
    setDirty(true);
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  // Fields the website sent that the schema doesn't list (assessment scores, etc.)
  const extras = useMemo(() => {
    if (!record) return [];
    const known = new Set(def.fields.map((f) => f.key));
    return Object.entries(record).filter(([k, val]) => !known.has(k) && !META.has(k) && val !== null && val !== "" && typeof val !== "object");
  }, [record, def]);

  const validate = () => {
    const e: Record<string, string> = {};
    for (const f of def.fields) {
      if (!f.required || !visible(f, v)) continue;
      const val = v[f.key];
      if (val === undefined || val === null || val === "" || (Array.isArray(val) && !val.length)) e[f.key] = `${f.label} is required.`;
    }
    setErrors(e);
    const first = def.fields.find((f) => e[f.key]);
    if (first) setTab(first.tab ?? "Details");
    return !first;
  };

  const save = async (publishNow?: boolean) => {
    if (!validate()) return toast("Some required fields are missing.", "error");
    setSaving(true);
    try {
      const body: Record<string, unknown> = { ...v, ...(publishNow !== undefined ? { published: publishNow } : {}) };
      const id = await saveRecord(def.collection, body, record?.id);
      if (def.live) revalidateSite(def.collection);
      if (def.afterSave) {
        try {
          await def.afterSave({ before: record ?? null, after: body, id });
        } catch (err) {
          toast(`Saved, but a follow-up step failed: ${(err as Error).message}`, "error");
        }
      }
      logActivity(isNew ? "created" : "updated", def.singular, String(body[def.titleField] ?? id));
      toast(publishNow ? `Published — live on the website within a minute.` : `${cap(def.singular)} saved.`);
      setDirty(false);
      onSaved?.(id);
      onClose();
    } catch (e) {
      toast(friendly(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!record?.id) return;
    const ok = await confirm({ title: `Delete this ${def.singular}?`, text: "This can't be undone.", danger: true, confirmLabel: "Delete" });
    if (!ok) return;
    try {
      await removeRecord(def.collection, record.id);
      if (def.live) revalidateSite(def.collection);
      logActivity("deleted", def.singular, String(record[def.titleField] ?? record.id));
      toast(`${cap(def.singular)} deleted.`);
      onClose();
    } catch (e) {
      toast(friendly(e), "error");
    }
  };

  const close = async () => {
    if (dirty && editable && !(await confirm({ title: "Discard changes?", text: "You have unsaved changes.", confirmLabel: "Discard", danger: true }))) return;
    onClose();
  };

  const title = isNew ? `New ${def.singular}` : String(record?.[def.titleField] || `Untitled ${def.singular}`);
  const path = record && def.publicPath ? def.publicPath(v) : null;
  const email = typeof v.email === "string" ? v.email : "";
  const phone = typeof v.phone === "string" ? v.phone : "";

  return (
    <Drawer
      open={open}
      onClose={close}
      title={title}
      subtitle={
        !isNew && (
          <span className="flex flex-wrap items-center gap-2">
            {def.statusField && record?.[def.statusField] ? <Badge>{String(record[def.statusField])}</Badge> : null}
            {def.publishable && <Badge tone={record?.published ? "ok" : "muted"}>{record?.published ? "Live" : "Draft"}</Badge>}
            {record?.createdAt ? <span>Created {ago(record.createdAt)}</span> : null}
            {record?.updatedAt ? <span>· Updated {ago(record.updatedAt)}</span> : null}
          </span>
        )
      }
      footer={
        <>
          <div className="flex items-center gap-1">
            {!isNew && editable && (
              <Btn variant="ghost" size="sm" onClick={remove} className="text-risk hover:bg-risk/5 hover:text-risk">
                <Trash2 className="size-4" /> Delete
              </Btn>
            )}
            {path && record?.published ? (
              <Btn variant="ghost" size="sm" href={path}>
                <ExternalLink className="size-4" /> View on site
              </Btn>
            ) : null}
          </div>
          {editable ? (
            <div className="flex items-center gap-2">
              <Btn variant="secondary" onClick={close}>Cancel</Btn>
              {def.publishable ? (
                <>
                  <Btn variant="secondary" loading={saving} onClick={() => save(v.published ? undefined : false)}>
                    {v.published ? "Save" : "Save draft"}
                  </Btn>
                  {v.published && !isNew ? (
                    <Btn variant="ghost" loading={saving} onClick={() => save(false)}>
                      Unpublish
                    </Btn>
                  ) : null}
                  {!v.published && (
                    <Btn variant="copper" loading={saving} onClick={() => save(true)}>
                      Publish
                    </Btn>
                  )}
                </>
              ) : (
                <Btn variant="primary" loading={saving} onClick={() => save()}>
                  {isNew ? `Create ${def.singular}` : "Save changes"}
                </Btn>
              )}
            </div>
          ) : (
            <span className="text-[13px] text-graphite">Read-only for your role.</span>
          )}
        </>
      }
    >
      {(email || phone || (record && extraActions)) && !isNew && (
        <div className="flex flex-wrap items-center gap-2 border-b border-rule bg-white px-6 py-3">
          {email && (
            <Btn size="sm" href={`mailto:${email}`}>
              <Mail className="size-4" /> Email
            </Btn>
          )}
          {phone && (
            <>
              <Btn size="sm" href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
                <Phone className="size-4" /> Call
              </Btn>
              <Btn size="sm" href={`https://wa.me/${phone.replace(/\D/g, "").replace(/^0/, "234")}`}>
                <MessageCircle className="size-4" /> WhatsApp
              </Btn>
            </>
          )}
          {record && extraActions?.(record)}
        </div>
      )}

      {tabs.length > 1 && (
        <div className="sticky top-0 z-10 bg-limestone px-6 pt-2">
          <Tabs tabs={tabs} value={tab} onChange={setTab} />
        </div>
      )}

      <div className="grid grid-cols-2 gap-x-4 gap-y-5 px-6 py-6">
        {ready && def.fields
          .filter((f) => (f.tab ?? "Details") === tab && visible(f, v))
          .map((f) => (
            <FieldShell key={f.key} field={f} error={errors[f.key]}>
              <FieldInput field={f} value={v[f.key]} onChange={(val) => set(f.key, val)} all={v} folder={def.collection} readOnly={!editable} />
            </FieldShell>
          ))}

        {tab === tabs[0] && extras.length > 0 && (
          <div className="col-span-2 rounded-xl border border-rule bg-white p-4">
            <p className="mb-3 text-[12.5px] font-[650] text-ink">Submitted from the website</p>
            <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {extras.map(([k, val]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-[11.5px] uppercase tracking-wide text-graphite-light">{k.replace(/([A-Z])/g, " $1")}</dt>
                  <dd className="break-words text-[13.5px] text-ink">{typeof val === "boolean" ? (val ? "Yes" : "No") : /^\d{4}-\d\d-\d\d/.test(String(val)) ? shortDate(val) : String(val)}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </Drawer>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function friendly(e: unknown) {
  const code = (e as { code?: string })?.code ?? "";
  if (code.includes("permission-denied")) return "Your role doesn't allow this change.";
  if (code.includes("unavailable")) return "You appear to be offline — try again in a moment.";
  return (e as Error)?.message ?? "Something went wrong.";
}
