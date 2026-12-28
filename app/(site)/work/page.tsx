import type { Metadata } from "next";
import { PageHeading } from "@/components/site/page-heading";
import { ProjectCard } from "@/components/site/project-card";
import { routes } from "@/config/routes";
import { getProjects } from "@/lib/content/queries";
import { JsonLd, listGraph } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("work");

export default async function WorkPage() {
  const projects = await getProjects();
  return (
    <>
      <JsonLd data={listGraph("CollectionPage", "Work", routes.work, projects.map(({ title, slug }) => ({ name: title, path: routes.project(slug) })))} />
      <PageHeading title="Work">
        <p>Products I have helped build, and the part I played in each.</p>
      </PageHeading>
      <div className="shell band">
        {projects.length === 0 ? (
          <p className="text-lead">Projects are being written up. Check back soon.</p>
        ) : (
          <ul className="grid gap-x-10 gap-y-16 md:grid-cols-2">
            {projects.map((project, index) => (
              // Every third project takes the full width, which keeps the grid from reading as a table.
              <li key={project.id} className={index % 3 === 0 ? "md:col-span-2" : undefined}>
                <ProjectCard project={project} wide={index % 3 === 0} headingLevel="h2" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
