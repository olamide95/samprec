import { PillarNav } from "@/components/layout/PillarNav";
import { AcademyDataProvider } from "@/components/academy/AcademyData";
import { getCohorts, getCourses } from "@/lib/content";

export const revalidate = 60;

export default async function AcademyLayout({ children }: { children: React.ReactNode }) {
  const [courses, cohorts] = await Promise.all([getCourses(), getCohorts()]);
  return (
    <AcademyDataProvider courses={courses} cohorts={cohorts}>
      <PillarNav
        theme="academy"
        brand="Samprec Academy"
        links={[
          { label: "Overview", href: "/academy" },
          { label: "Courses", href: "/academy/courses" },
          { label: "Schedule", href: "/academy/schedule" },
          { label: "Corporate training", href: "/academy/corporate" },
        ]}
        cta={{ label: "Enrol now", href: "/academy/enrol" }}
      />
      {children}
    </AcademyDataProvider>
  );
}
