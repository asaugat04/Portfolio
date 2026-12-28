import type { MetadataRoute } from "next";
import { seoPageKeys } from "@/config/pages";
import { routes } from "@/config/routes";
import { getPosts } from "@/lib/blog/queries";
import { getPageSeo, getProjects } from "@/lib/content/queries";
import { absoluteUrl } from "@/lib/seo/metadata";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, projects, posts] = await Promise.all([Promise.all(seoPageKeys.map(getPageSeo)), getProjects(), getPosts()]);
  return [
    ...pages
      .filter((page) => !page.noIndex && (posts.length > 0 || page.path !== routes.blog))
      .map((page) => ({ url: absoluteUrl(page.path), ...(page.updatedAt && { lastModified: page.updatedAt }) })),
    ...projects.map((project) => ({
      url: absoluteUrl(routes.project(project.slug)),
      lastModified: project.updatedAt,
      ...(project.coverUrl && { images: [project.coverUrl] }),
    })),
    // A post that names another page as the original is not ours to list.
    ...posts
      .filter((post) => !post.canonicalUrl)
      .map((post) => ({
        url: absoluteUrl(routes.post(post.slug)),
        lastModified: post.updatedAt,
        ...(post.coverUrl && { images: [post.coverUrl] }),
      })),
  ];
}
