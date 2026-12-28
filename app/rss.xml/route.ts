import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { getPosts } from "@/lib/blog/queries";
import { getPageSeo, getProfile } from "@/lib/content/queries";
import { absoluteUrl } from "@/lib/seo/metadata";

const escapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (text: string) => text.replace(/[&<>"]/g, (character) => escapes[character]);
const cdata = (html: string) => `<![CDATA[${html.replaceAll("]]>", "]]]]><![CDATA[>")}]]>`;

/** The full text of every post, for feed readers. */
export async function GET() {
  const [posts, profile, page] = await Promise.all([getPosts(), getProfile(), getPageSeo("blog")]);
  const items = posts.map(
    (post) => `<item>
<title>${escape(post.title)}</title>
<link>${escape(absoluteUrl(routes.post(post.slug)))}</link>
<guid isPermaLink="false">${post.id}</guid>
<pubDate>${post.publishedAt.toUTCString()}</pubDate>
<dc:creator>${escape(profile.name)}</dc:creator>
<description>${escape(post.excerpt)}</description>
${post.tags.map((tag) => `<category>${escape(tag)}</category>`).join("")}
<content:encoded>${cdata(post.html)}</content:encoded>
</item>`,
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escape(`${page.title} | ${profile.name}`)}</title>
<link>${absoluteUrl(routes.blog)}</link>
<description>${escape(page.description)}</description>
<language>${siteConfig.language}</language>
<atom:link href="${absoluteUrl(routes.feed)}" rel="self" type="application/rss+xml"/>
${items.join("\n")}
</channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
