import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cacheTags } from "@/config/cache";
import { blogLimits } from "@/config/limits";
import { getProfile } from "@/lib/content/queries";
import { parseFeed, type Post } from "./feed";

/**
 * Posts come from the blog's RSS feed. Hashnode's GraphQL API needs a paid plan since May 2026,
 * and the feed is free and carries the full text.
 */
async function fetchPosts(host: string): Promise<Post[]> {
  const response = await fetch(`https://${host}/rss.xml`, {
    signal: AbortSignal.timeout(blogLimits.timeoutMs),
    headers: { accept: "application/rss+xml, application/xml" },
  });
  if (!response.ok) throw new Error(`Feed answered ${response.status}`);
  const xml = await response.text();
  if (xml.length > blogLimits.maxFeedBytes) throw new Error("Feed is too large");
  return parseFeed(xml);
}

export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheTag(cacheTags.blog, cacheTags.content);
  const { hashnodeHost } = await getProfile();
  if (!hashnodeHost) {
    cacheLife("max");
    return [];
  }
  try {
    const posts = await fetchPosts(hashnodeHost);
    cacheLife("hours");
    return posts;
  } catch (error) {
    // Hashnode being down must not take the site down. Try again soon.
    console.error("Could not read the Hashnode feed:", error instanceof Error ? error.message : error);
    cacheLife("minutes");
    return [];
  }
}

export async function getPost(slug: string) {
  return (await getPosts()).find((post) => post.slug === slug) ?? null;
}
