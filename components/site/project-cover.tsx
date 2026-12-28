import clsx from "clsx";
import Image from "next/image";
import type { Project } from "@/lib/content/queries";

/** A photo of the product, or a drawn cover when there is none yet. */
export function ProjectCover({ project, sizes, priority = false, className }: {
  project: Pick<Project, "title" | "kind" | "coverUrl" | "coverAlt">;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={clsx("relative aspect-[8/5] overflow-clip rounded-screen bg-[#0d0d0d] p-[2.2%] dark:bg-[#2b2b2b]", className)}>
      <div className="relative size-full overflow-clip rounded-[0.625rem]">
        {project.coverUrl ? (
          <Image src={project.coverUrl} alt={project.coverAlt ?? ""} fill sizes={sizes} preload={priority} className="scroll-drift object-cover object-top transition-[scale] duration-500 group-hover:scale-[1.025]" />
        ) : (
          <div aria-hidden="true" className="@container relative size-full bg-[#1a1a1a] text-white dark:bg-[#0d0d0d]">
            <p className="display absolute inset-x-[6%] bottom-[8%] " style={{ fontSize: `min(13cqi, ${Math.floor(112 / longestWord(project.title))}cqi)` }}>{project.title}</p>
            <KeyRow />
          </div>
        )}
      </div>
    </div>
  );
}

/** A long name gets smaller letters, so no word is ever broken in two. */
const longestWord = (title: string) => Math.max(...title.split(/\s+/).map((word) => word.length));

function KeyRow() {
  return (
    <svg viewBox="0 0 220 60" className="absolute top-[8%] right-[6%] w-[38%]" fill="none">
      {[0, 1, 2].map((index) => (
        <g key={index} transform={`translate(${index * 74 + 4} 4)`}>
          <rect width="60" height="54" rx="9" fill={index === 1 ? "#a87f00" : "#000000"} />
          <rect x="6" y="3" width="48" height="40" rx="7" fill={index === 1 ? "#ffc200" : "#303030"} />
        </g>
      ))}
    </svg>
  );
}
