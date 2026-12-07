import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Figure } from "@/components/ui/Figure";
import { projectImage } from "@/data/imagery";
import type { Project } from "@/lib/cms/types";

export function ProjectCard({ project, priority }: { project: Project; index?: number; priority?: boolean }) {
  return (
    <Link href={`/projects/${project.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-[2px]">
        <Figure
          slot={projectImage[project.slug] ?? "heroSecondary"}
          src={project.image}
          ratio="aspect-[4/3]"
          priority={priority}
          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
          imgClassName="transition-transform duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[12px] font-[600] text-ink backdrop-blur">
          {project.sector}
        </span>
        <span className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-ink/60 text-white opacity-0 backdrop-blur transition-all duration-500 group-hover:opacity-100">
          <ArrowUpRight className="size-4" />
        </span>
      </div>
      <div className="pt-5">
        <p className="text-[13px] text-graphite">
          {project.location}
          {project.year ? ` · ${project.year}` : ""}
        </p>
        <h3 className="t-title mt-2 text-[24px] text-ink transition-colors group-hover:text-brass">{project.title}</h3>
        <p className="mt-3 line-clamp-2 text-[15px] leading-relaxed text-graphite">{project.summary}</p>
      </div>
    </Link>
  );
}
