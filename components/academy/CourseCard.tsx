import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatNaira, type Course } from "@/data/samprecData";

export function CourseCard({ course }: { course: Course }) {
  return (
    <article className="group relative flex h-full flex-col rounded-[3px] border border-rule bg-white p-7 transition-all hover:-translate-y-1">
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-[3px] bg-ink px-2.5 py-1.5 font-mono text-sm font-semibold text-brass-bright">{course.code}</span>
        <span className="rounded-[2px] bg-brass-pale px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-brass">{course.level}</span>
      </div>
      <p className="t-label mt-6 text-graphite-light">{course.category}</p>
      <h3 className="font-display mt-2 text-xl font-semibold tracking-tight">
        <Link href={`/academy/courses/${course.slug}`} className="after:absolute after:inset-0">
          {course.title}
        </Link>
      </h3>
      <p className="mt-2 flex-1 text-[15px] leading-relaxed text-graphite">{course.summary}</p>
      <div className="mt-6 flex items-center justify-between border-t border-rule pt-4">
        <span className="font-mono text-xs text-graphite-light">
          {course.outlinePending ? "Outline on request" : `${course.modules.length} modules`}
          {course.duration && ` · ${course.duration}`}
          {course.feeNaira ? ` · ${formatNaira(course.feeNaira)}` : ""}
        </span>
        <ArrowUpRight className="size-5 text-graphite-light transition-all group-hover:rotate-45 group-hover:text-brass" />
      </div>
    </article>
  );
}
