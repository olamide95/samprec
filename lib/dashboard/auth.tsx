"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";

/* ============================================================================
 * Dashboard authentication and roles.
 * ----------------------------------------------------------------------------
 * Every staff account has a users/{uid} document holding its role. New
 * accounts start as "pending" until an administrator approves them. The very
 * first account ever created claims the administrator role (see
 * firestore.rules: system/bootstrap).
 * ========================================================================== */

export type Role = "admin" | "editor" | "operations" | "academy" | "hr" | "viewer" | "staff" | "pending";

export const roleLabels: Record<Role, string> = {
  admin: "Administrator",
  editor: "Website editor",
  operations: "Operations manager",
  academy: "Academy coordinator",
  hr: "HR & people manager",
  viewer: "Viewer",
  staff: "Staff member",
  pending: "Awaiting approval",
};

export const roleHelp: Record<Role, string> = {
  admin: "Everything, including users and roles.",
  editor: "Publishes website content: projects, insights, testimonials, clients, team, careers, courses.",
  operations: "Runs engagements, staff, temporary staff, assignments and tasks.",
  academy: "Manages courses, cohorts and enrolments.",
  hr: "Careers and applicants, HR policies and SOPs, internal training, performance reviews and supervisors.",
  viewer: "Can see everything, change nothing.",
  staff: "Their own workspace only: documents and templates, internal training, their reviews and — if they supervise — their team.",
  pending: "No access until approved.",
};

export interface Profile {
  uid: string;
  email: string;
  name: string;
  role: Role;
  photo?: string;
}

interface AuthState {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthState>({ user: null, profile: null, loading: true, signOut: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubProfile: (() => void) | undefined;
    let unsubAuth: (() => void) | undefined;
    (async () => {
      const [{ onAuthStateChanged }, { doc, onSnapshot }, { auth, db }] = await Promise.all([
        import("firebase/auth"),
        import("firebase/firestore"),
        import("@/lib/firebase/client"),
      ]);
      unsubAuth = onAuthStateChanged(auth(), (u) => {
        setUser(u);
        unsubProfile?.();
        if (!u) {
          setProfile(null);
          setLoading(false);
          return;
        }
        unsubProfile = onSnapshot(
          doc(db(), "users", u.uid),
          (snap) => {
            const d = snap.data() as Partial<Profile> | undefined;
            setProfile(
              d
                ? { uid: u.uid, email: u.email ?? "", name: d.name || u.displayName || u.email || "Staff", role: (d.role as Role) ?? "pending", photo: d.photo }
                : { uid: u.uid, email: u.email ?? "", name: u.displayName || u.email || "Staff", role: "pending" },
            );
            setLoading(false);
          },
          () => {
            setProfile({ uid: u.uid, email: u.email ?? "", name: u.email ?? "Staff", role: "pending" });
            setLoading(false);
          },
        );
      });
    })();
    return () => {
      unsubAuth?.();
      unsubProfile?.();
    };
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      profile,
      loading,
      signOut: async () => {
        const [{ signOut }, { auth }] = await Promise.all([import("firebase/auth"), import("@/lib/firebase/client")]);
        await signOut(auth());
      },
    }),
    [user, profile, loading],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);

/** Roles that see the practice console (everything except an ordinary staff member's own workspace). */
export const STAFF: Role[] = ["admin", "editor", "operations", "academy", "hr", "viewer"];
/** Everyone employed by the firm — all approved roles. */
export const EMPLOYEES: Role[] = [...STAFF, "staff"];

/** True when the role is one of `allowed` (admins always pass). */
export function can(role: Role | undefined, allowed: Role[]) {
  if (!role || role === "pending") return false;
  return role === "admin" || allowed.includes(role);
}
