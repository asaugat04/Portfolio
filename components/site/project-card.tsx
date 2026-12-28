import clsx from "clsx";
import Link from "next/link";
import { routes } from "@/config/routes";
import type { Project } from "@/lib/content/queries";
import { ProjectCover } from "./project-cover";

export function ProjectCard({ project, wide = false, headingLevel: Heading = "h3" }: {
  project: Project;
  wide?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <article className={clsx("group relative", wide && "grid items-end gap-x-10 lg:grid-cols-[2fr_1fr]")}>
      <ProjectCover className="scroll-key" project={project} sizes={wide ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 768px) 45vw, 100vw"} />
      <div className="mt-5 lg:pb-3">
        <Heading className="heading text-title">
          {/* The whole card is the target, with one link for screen readers. */}
          <Link href={routes.project(project.slug)} className="decoration-brand decoration-[0.12em] underline-offset-[0.16em] group-hover:underline after:absolute after:inset-0">
            {project.title}
          </Link>
        </Heading>
        <p className="mt-1 font-semibold text-mute">{project.kind}</p>
        <p className="mt-3 max-w-[48ch]">{project.summary}</p>
      </div>
    </article>
  );
}
