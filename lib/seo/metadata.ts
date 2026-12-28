import "server-only";
import type { Metadata } from "next";
import type { SeoPageKey } from "@/config/pages";
import { siteConfig } from "@/config/site";
import { getPageSeo, getProfile } from "@/lib/content/queries";

export const absoluteUrl = (path: string) => `${siteConfig.url}${path === "/" ? "" : path}`;

type Share = {
  title: string;
  description: string;
  path: string;
  image: string;
  noIndex?: boolean;
  canonical?: string;
  article?: { publishedAt: string; tags: string[] };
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
    alternates: { canonical: share.canonical ?? absoluteUrl(share.path) },
    robots: share.noIndex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      title,
      description: share.description,
      url: absoluteUrl(share.path),
      siteName: name,
      locale: siteConfig.locale,
      images,
      ...(share.article
        ? { type: "article", publishedTime: share.article.publishedAt, tags: share.article.tags, authors: [name] }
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
