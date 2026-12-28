import type { MetadataRoute } from "next";
import { seoPageKeys } from "@/config/pages";
import { routes } from "@/config/routes";
import { getPageSeo, getProfile, getProjects } from "@/lib/content/queries";
import { absoluteUrl } from "@/lib/seo/metadata";

/** Blog posts are left out because their canonical address is on Hashnode. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, projects, { hashnodeHost }] = await Promise.all([Promise.all(seoPageKeys.map(getPageSeo)), getProjects(), getProfile()]);
  return [
    ...pages
      .filter((page) => !page.noIndex && (hashnodeHost || page.path !== routes.blog))
      .map((page) => ({ url: absoluteUrl(page.path), ...(page.updatedAt && { lastModified: page.updatedAt }) })),
    ...projects.map((project) => ({
      url: absoluteUrl(routes.project(project.slug)),
      lastModified: project.updatedAt,
      ...(project.coverUrl && { images: [project.coverUrl] }),
    })),
  ];
}
