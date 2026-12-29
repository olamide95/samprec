import { PillarNav } from "@/components/layout/PillarNav";
import { AcademyDataProvider } from "@/components/academy/AcademyData";
import { getCohorts, getCourses } from "@/lib/content";
import { pillarSections } from "@/data/samprecData";

export const revalidate = 60;

export default async function AcademyLayout({ children }: { children: React.ReactNode }) {
  const [courses, cohorts] = await Promise.all([getCourses(), getCohorts()]);
  return (
    <AcademyDataProvider courses={courses} cohorts={cohorts}>
      <PillarNav theme="academy" brand={pillarSections.academy.brand} links={pillarSections.academy.links} cta={pillarSections.academy.cta} />
      {children}
    </AcademyDataProvider>
  );
}
