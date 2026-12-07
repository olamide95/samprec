"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Google Analytics for Firebase — loaded after hydration, never on the dashboard. */
export function Analytics() {
  const path = usePathname();
  useEffect(() => {
    if (path.startsWith("/dashboard")) return;
    let cancelled = false;
    (async () => {
      const { getAnalytics, isSupported, logEvent } = await import("firebase/analytics");
      const { firebaseApp } = await import("@/lib/firebase/client");
      if (cancelled || !(await isSupported())) return;
      logEvent(getAnalytics(firebaseApp()), "page_view", { page_path: path });
    })().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [path]);
  return null;
}
