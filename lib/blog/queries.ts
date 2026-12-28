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

type Feed = { posts: Post[]; isDown: boolean };

export async function getFeed(): Promise<Feed> {
  "use cache";
  cacheTag(cacheTags.blog, cacheTags.content);
  const { hashnodeHost } = await getProfile();
  if (!hashnodeHost) {
    cacheLife("max");
    return { posts: [], isDown: false };
  }
  try {
    const posts = await fetchPosts(hashnodeHost);
    cacheLife("hours");
    return { posts, isDown: false };
  } catch (error) {
    // Hashnode being down must not take the site down. Try again soon.
    console.error("Could not read the Hashnode feed:", error instanceof Error ? error.message : error);
    cacheLife("minutes");
    return { posts: [], isDown: true };
  }
}

export const getPosts = async () => (await getFeed()).posts;

/** Throws while the feed is down. "Not found" would tell search engines to drop a post that still exists. */
export async function getPost(slug: string) {
  const { posts, isDown } = await getFeed();
  if (isDown) throw new Error("The blog feed is not answering");
  return posts.find((post) => post.slug === slug) ?? null;
}
