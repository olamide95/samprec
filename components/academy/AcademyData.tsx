"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { CmsCohort, CmsCourse } from "@/lib/cms/types";

/** Live courses and cohorts (from the CMS) for the Academy's client components. */
const Ctx = createContext<{ courses: CmsCourse[]; cohorts: CmsCohort[] }>({ courses: [], cohorts: [] });

export function AcademyDataProvider({ courses, cohorts, children }: { courses: CmsCourse[]; cohorts: CmsCohort[]; children: ReactNode }) {
  return <Ctx.Provider value={{ courses, cohorts }}>{children}</Ctx.Provider>;
}

export function useAcademy() {
  const v = useContext(Ctx);
  return { ...v, getCourse: (slug: string) => v.courses.find((c) => c.slug === slug) };
}
