import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectCover } from "@/components/site/project-cover";
import { ButtonAnchor } from "@/components/ui/button";
import { placeholderSlug, routes } from "@/config/routes";
import { getProject, getProjects } from "@/lib/content/queries";
import { paragraphs } from "@/lib/format";
import { JsonLd, projectGraph } from "@/lib/seo/json-ld";
import { absoluteUrl, entryMetadata } from "@/lib/seo/metadata";

// A new project is rendered in full on its first visit, with a real 404 for an unknown address.
export const ensureStatic = "navigation";
// The first visit waits for the finished page instead of showing an empty shell.
export const instant = false;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.length ? projects.map(({ slug }) => ({ slug })) : [{ slug: placeholderSlug }];
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return {};
  return entryMetadata({
    title: project.seoTitle ?? `${project.title}, ${project.kind.toLowerCase()}`,
    description: project.seoDescription ?? project.summary,
    path: routes.project(project.slug),
    image: absoluteUrl(`/og/project/${project.slug}`),
  });
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const projects = await getProjects();
  const index = projects.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;

  return (
    <article>
      <JsonLd data={projectGraph(project)} />
      <div className="bg-field text-on-field">
        <div className="shell pt-10 pb-[clamp(6rem,16vw,14rem)] md:pt-20">
          <p className="font-semibold">{project.kind}{project.year ? `, ${project.year}` : ""}</p>
          <h1 className="display mt-3 text-display">{project.title}</h1>
          <p className="mt-6 max-w-[52ch] text-lead">{project.summary}</p>
          {(project.liveUrl || project.repoUrl) && (
            <div className="mt-9 flex flex-wrap gap-x-4 gap-y-5">
              {project.liveUrl && <ButtonAnchor href={project.liveUrl} target="_blank" rel="noopener noreferrer">Open the live site</ButtonAnchor>}
              {project.repoUrl && <ButtonAnchor href={project.repoUrl} tone="plain" target="_blank" rel="noopener noreferrer">Read the code</ButtonAnchor>}
            </div>
          )}
        </div>
      </div>

      <div className="shell -mt-[clamp(3.5rem,11vw,10rem)]">
        <ProjectCover project={project} sizes="(min-width: 1408px) 1280px, 94vw" priority />
      </div>

      <div className="shell band grid gap-x-16 gap-y-12 lg:grid-cols-[1.7fr_1fr]">
        <div className="grid content-start gap-12">
          {project.problem && <Part title="The problem">{paragraphs(project.problem).map((text) => <p key={text}>{text}</p>)}</Part>}
          {project.highlights.length > 0 && (
            <Part title="What I built">
              <ul className="grid gap-4">
                {project.highlights.map((item) => (
                  <li key={item} className="grid grid-cols-[auto_1fr] gap-4">
                    <span aria-hidden="true" className="mt-[0.5em] h-[0.7em] w-[0.7em] rounded-[0.2em] bg-brand shadow-[0_2px_0_#a87f00]" />
                    {item}
                  </li>
                ))}
              </ul>
            </Part>
          )}
          {project.outcome && <Part title="What came of it">{paragraphs(project.outcome).map((text) => <p key={text}>{text}</p>)}</Part>}
        </div>
        <div className="grid content-start gap-10">
          {project.role && <Side title="My part"><p>{project.role}</p></Side>}
          {project.technologies.length > 0 && (
            <Side title="Built with">
              <ul className="flex flex-wrap gap-2">
                {project.technologies.map((name) => (
                  <li key={name} className="rounded-key bg-panel px-3 py-1.5 text-small font-semibold shadow-[0_3px_0_var(--line)]">{name}</li>
                ))}
              </ul>
            </Side>
          )}
        </div>
      </div>

      {next && (
        <nav aria-label="Next project" className="bg-panel">
          <div className="shell band">
            <p className="font-semibold text-mute">Next project</p>
            <Link href={routes.project(next.slug)} prefetch className="scroll-rise display mt-2 inline-block text-display decoration-brand decoration-[0.08em] underline-offset-[0.12em] hover:underline">
              {next.title}
            </Link>
          </div>
        </nav>
      )}
    </article>
  );
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="scroll-rise">
      <h2 className="heading text-title">{title}</h2>
      <div className="mt-4 grid max-w-[62ch] gap-4 text-lead">{children}</div>
    </section>
  );
}

function Side({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="heading text-lead">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
