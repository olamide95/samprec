"use client";

import { ShieldCheck } from "lucide-react";
import { Avatar, Badge, Card, Empty, PageHeader, Spinner, useFeedback } from "@/components/dashboard/ui";
import { friendly } from "@/components/dashboard/RecordEditor";
import { can, roleHelp, roleLabels, useAuth, type Role } from "@/lib/dashboard/auth";
import { logActivity, patchRecord, useCollection } from "@/lib/dashboard/data";
import { ago } from "@/lib/dashboard/format";

const ROLES: Role[] = ["admin", "editor", "operations", "academy", "hr", "viewer", "staff", "pending"];

export default function UsersPage() {
  const { profile } = useAuth();
  const { toast, confirm } = useFeedback();
  const { rows, loading, error } = useCollection(profile?.role === "admin" ? "users" : null);
  const { rows: activity } = useCollection(can(profile?.role, ["editor", "operations", "academy", "hr", "viewer"]) ? "activity" : null);

  if (profile?.role !== "admin") return <Empty icon={<ShieldCheck className="size-5" />} title="Administrators only" text="Ask an administrator to change roles." />;

  const setRole = async (uid: string, role: Role, name: string) => {
    if (uid === profile.uid && role !== "admin" && !(await confirm({ title: "Remove your own admin role?", text: "You will lose access to this page.", danger: true, confirmLabel: "Change my role" }))) return;
    try {
      await patchRecord("users", uid, { role });
      logActivity("changed role", "user", `${name} → ${roleLabels[role]}`);
      toast(`${name} is now ${roleLabels[role].toLowerCase()}.`);
    } catch (e) {
      toast(friendly(e), "error");
    }
  };

  const pending = rows.filter((r) => r.role === "pending");
  const recent = [...activity].sort((a, b) => String(b.at ?? "").localeCompare(String(a.at ?? ""))).slice(0, 25);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: "Settings" }, { label: "Users & roles" }]}
        title="Users & roles"
        description="Colleagues create their own account at /dashboard/login → Request access. Approve them here by giving them a role. Use “Staff member” for employees who only need their own workspace — their sign-in email must match their email in People."
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ROLES.filter((r) => r !== "pending").map((r) => (
          <div key={r} className="rounded-xl border border-rule bg-white p-4">
            <p className="text-[13px] font-[650] text-ink">{roleLabels[r]}</p>
            <p className="mt-1 text-[12px] leading-snug text-graphite">{roleHelp[r]}</p>
          </div>
        ))}
      </div>

      {pending.length > 0 && (
        <Card className="mb-6 border-warn/30 bg-warn/5" title={`Waiting for approval · ${pending.length}`}>
          <p className="text-[13.5px] text-graphite">Choose a role for each person below to let them in.</p>
        </Card>
      )}

      <Card pad={false} title={`${rows.length} accounts`}>
        {loading ? (
          <Spinner />
        ) : error ? (
          <Empty title="Couldn't load users" text={error} />
        ) : (
          <ul className="divide-y divide-rule">
            {[...rows]
              .sort((a, b) => Number(b.role === "pending") - Number(a.role === "pending") || String(a.name).localeCompare(String(b.name)))
              .map((u) => (
                <li key={u.id} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center">
                  <div className="flex flex-1 items-center gap-3">
                    <Avatar name={u.name} src={u.photo} size={36} />
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-[14px] font-[600] text-ink">
                        {String(u.name ?? u.email)} {u.id === profile.uid && <Badge tone="muted">You</Badge>}
                      </p>
                      <p className="truncate text-[12.5px] text-graphite">
                        {String(u.email ?? "")} · joined {ago(u.createdAt)}
                      </p>
                    </div>
                  </div>
                  <select
                    value={String(u.role ?? "pending")}
                    onChange={(e) => setRole(u.id, e.target.value as Role, String(u.name ?? u.email))}
                    className="h-9 rounded-lg border border-rule bg-white px-2.5 text-[13px] font-[600]"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {roleLabels[r]}
                      </option>
                    ))}
                  </select>
                </li>
              ))}
          </ul>
        )}
      </Card>

      <Card className="mt-6" title="Recent activity" pad={false}>
        {recent.length ? (
          <ul className="divide-y divide-rule">
            {recent.map((a) => (
              <li key={a.id} className="flex items-center gap-3 px-5 py-2.5 text-[13px]">
                <span className="font-[600] text-ink">{String(a.byName ?? "Someone")}</span>
                <span className="text-graphite">
                  {String(a.action)} {String(a.target)}
                  {a.detail ? ` — ${String(a.detail)}` : ""}
                </span>
                <span className="ml-auto whitespace-nowrap text-[12px] text-graphite-light">{ago(a.at)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-8 text-center text-[13.5px] text-graphite">Changes made in the dashboard are logged here.</p>
        )}
      </Card>
    </div>
  );
}
