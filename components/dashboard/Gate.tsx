"use client";

import { Loader2, ShieldAlert } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { AuthProvider, roleLabels, useAuth } from "@/lib/dashboard/auth";
import { Shell } from "./Shell";
import { Btn, FeedbackProvider } from "./ui";

function Inner({ children }: { children: ReactNode }) {
  const { user, profile, loading, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname.startsWith("/dashboard/login");

  useEffect(() => {
    if (loading) return;
    if (!user && !isLogin) router.replace(`/dashboard/login?next=${encodeURIComponent(pathname)}`);
    if (user && profile && profile.role !== "pending" && isLogin) router.replace(profile.role === "staff" ? "/dashboard/me" : "/dashboard");
    if (profile?.role === "staff" && pathname === "/dashboard") router.replace("/dashboard/me");
  }, [loading, user, profile, isLogin, pathname, router]);

  if (isLogin) return <>{children}</>;

  if (loading || !user || !profile)
    return (
      <div className="flex min-h-screen items-center justify-center bg-limestone text-[14px] text-graphite">
        <Loader2 className="mr-2 size-4 animate-spin" /> Opening the practice console…
      </div>
    );

  if (profile.role === "pending")
    return (
      <div className="flex min-h-screen items-center justify-center bg-limestone p-6">
        <div className="max-w-md rounded-2xl border border-rule bg-white p-8 text-center">
          <ShieldAlert className="mx-auto size-10 text-warn" />
          <h1 className="mt-4 text-[20px] font-[700] text-ink">{roleLabels.pending}</h1>
          <p className="mt-2 text-[14px] text-graphite">
            Your account (<b>{profile.email}</b>) has been created. An administrator needs to give it a role before you
            can use the dashboard. This page updates by itself as soon as they do.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Btn href="/">Back to website</Btn>
            <Btn variant="primary" onClick={() => signOut()}>
              Sign out
            </Btn>
          </div>
        </div>
      </div>
    );

  return <Shell>{children}</Shell>;
}

export function Gate({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <FeedbackProvider>
        <Inner>{children}</Inner>
      </FeedbackProvider>
    </AuthProvider>
  );
}
