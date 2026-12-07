import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { WaitlistForm } from "@/components/academy/InterestForms";
import { getCohorts, getCourses } from "@/lib/content";
import { Tag } from "@/components/ui/kit";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Schedule & Intakes — Samprec Academy", description: "Upcoming Samprec Academy cohorts and intake dates. Join the waitlist for the next intake.", path: "/academy/schedule" });

export const revalidate = 60;

export default async function SchedulePage() {
  const [cohorts, courses] = await Promise.all([getCohorts(), getCourses()]);
  const getCourse = (slug: string) => courses.find((c) => c.slug === slug);
  const upcoming = [...cohorts].filter((c) => c.startDate >= new Date().toISOString().slice(0, 10)).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const byMonth = upcoming.reduce<Record<string, typeof upcoming>>((acc, c) => {
    const k = new Date(c.startDate).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    (acc[k] ??= []).push(c);
    return acc;
  }, {});

  return (
    <>
      <section className="border-b border-rule bg-white">
        <div className="container-grid py-14 md:py-20">
          <p className="t-label text-brass">Academy / Schedule</p>
          <h1 className="font-display mt-5 text-4xl font-semibold tracking-tight md:text-6xl">Schedule & intakes</h1>
          <p className="mt-4 max-w-2xl text-lg text-graphite">Published cohorts for classroom and virtual delivery. Corporate cohorts are scheduled on request.</p>
        </div>
      </section>

      <section className="bg-limestone py-14 md:py-20">
        <div className="container-grid grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {upcoming.length > 0 ? (
              <div className="space-y-10">
                {Object.entries(byMonth).map(([month, list]) => (
                  <div key={month}>
                    <p className="t-label text-graphite-light">{month}</p>
                    <ul className="mt-4 divide-y divide-rule overflow-hidden rounded-[3px] bg-white ring-1 ring-rule">
                      {list.map((c) => {
                        const course = getCourse(c.courseSlug);
                        if (!course) return null;
                        return (
                          <li key={c.id} className="grid items-center gap-4 p-5 sm:grid-cols-12">
                            <div className="font-mono text-sm sm:col-span-2">{new Date(c.startDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}</div>
                            <div className="sm:col-span-6">
                              <Link href={`/academy/courses/${course.slug}`} className="font-semibold hover:text-brass">{course.title}</Link>
                              <p className="text-xs text-graphite-light">{c.mode}{c.seats ? ` · ${c.seats} seats` : ""}</p>
                            </div>
                            <div className="sm:col-span-2"><Tag>{c.status}</Tag></div>
                            <div className="sm:col-span-2 sm:text-right">
                              {c.status !== "Full" && <Link href={`/academy/enrol?course=${course.slug}`} className="text-sm font-semibold text-brass hover:underline">Enrol</Link>}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[3px] bg-white p-10 ring-1 ring-rule">
                <CalendarDays className="size-10 text-brass" />
                <h2 className="font-display mt-6 text-3xl font-semibold tracking-tight">The next intake calendar is being finalised.</h2>
                <p className="mt-4 text-graphite">Join the waitlist and you&apos;ll be first to hear when dates open — with priority seat allocation. You can also enrol now on any course and the Academy will place you in the earliest cohort.</p>
                <Link href="/academy/courses" className="mt-6 inline-block font-semibold text-brass hover:underline">Browse courses</Link>
              </div>
            )}
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-[3px] bg-white p-8 ring-1 ring-rule lg:sticky lg:top-[200px]">
              <p className="t-label text-brass">Waitlist</p>
              <h2 className="font-display mt-3 text-2xl font-semibold tracking-tight">Get notified of dates</h2>
              <div className="mt-6"><WaitlistForm /></div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
