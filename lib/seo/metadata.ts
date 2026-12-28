import "server-only";
import type { Metadata } from "next";
import type { SeoPageKey } from "@/config/pages";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import type { Post } from "@/lib/blog/queries";
import { getPageSeo, getProfile } from "@/lib/content/queries";
import { imageVariant } from "@/lib/media/url";

export const absoluteUrl = (path: string) => `${siteConfig.url}${path === "/" ? "" : path}`;

type Share = {
  title: string;
  description: string;
  path: string;
  image: string;
  noIndex?: boolean;
  canonical?: string;
  article?: { publishedAt: Date; updatedAt: Date; tags: string[] };
};

async function buildMetadata(share: Share): Promise<Metadata> {
  const { name } = await getProfile();
  // The owner's name belongs in every search result, once.
  const title = share.title.includes(name) ? share.title : `${share.title} | ${name}`;
  const images = [{ url: share.image, width: 1200, height: 630, alt: share.title }];
  return {
    title,
    description: share.description,
    authors: [{ name, url: siteConfig.url }],
    alternates: { canonical: share.canonical ?? absoluteUrl(share.path), types: { "application/rss+xml": absoluteUrl(routes.feed) } },
    robots: share.noIndex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      title,
      description: share.description,
      url: absoluteUrl(share.path),
      siteName: name,
      locale: siteConfig.locale,
      images,
      ...(share.article
        ? { type: "article", publishedTime: share.article.publishedAt.toISOString(), modifiedTime: share.article.updatedAt.toISOString(), tags: share.article.tags, authors: [name] }
        : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title, description: share.description, images },
  };
}

export async function pageMetadata(key: SeoPageKey) {
  const seo = await getPageSeo(key);
  return buildMetadata({ ...seo, image: seo.imageUrl ?? absoluteUrl(`/og/page/${key}`) });
}

export const entryMetadata = buildMetadata;

/** The chosen share image, then the cover, then a generated one. Uploads are cut to the size social sites use. */
export function postShareImage(post: Post) {
  const chosen = post.shareImageUrl ?? post.coverUrl;
  return chosen ? imageVariant(chosen, "c_fill,g_auto,w_1200,h_630,f_jpg,q_auto") : absoluteUrl(`/og/post/${post.slug}`);
}
