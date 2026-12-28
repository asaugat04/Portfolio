import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cacheTags } from "@/config/cache";
import { blogLimits } from "@/config/limits";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { db } from "@/lib/db";
import type { Post as PostRow } from "@/lib/generated/prisma/client";
import { cleanPostHtml, linkHeadings, plainText } from "./html";

function shorten(text: string) {
  if (text.length <= blogLimits.excerpt) return text;
  return `${text.slice(0, blogLimits.excerpt).replace(/\s+\S*$/, "")}…`;
}

/** A stored post with everything the pages show about it. */
export function toPost(row: PostRow) {
  const text = plainText(row.body);
  const words = text.split(" ").length;
  return {
    ...row,
    /** Only what was written by hand. The first lines would repeat right under the title. */
    summary: row.excerpt,
    excerpt: row.excerpt ?? shorten(text),
    // Only a draft preview has no date yet.
    publishedAt: row.publishedAt ?? row.updatedAt,
    canonical: row.canonicalUrl ?? `${siteConfig.url}${routes.post(row.slug)}`,
    words,
    minutes: Math.max(1, Math.round(words / blogLimits.wordsPerMinute)),
    ...linkHeadings(cleanPostHtml(row.body)),
  };
}

export async function getPosts() {
  "use cache";
  cacheLife("max");
  cacheTag(cacheTags.content);
  const rows = await db.post.findMany({ where: { isPublished: true }, orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }] });
  return rows.map(toPost);
}

export async function getPost(slug: string) {
  const posts = await getPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}

/** The current address of a post that used to live at this one. */
export async function getMovedTo(slug: string) {
  const posts = await getPosts();
  return posts.find((post) => post.previousSlugs.includes(slug))?.slug ?? null;
}

export type Post = ReturnType<typeof toPost>;
