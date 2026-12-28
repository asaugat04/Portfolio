import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { placeholderSlug, routes } from "@/config/routes";
import { getPost, getPosts } from "@/lib/blog/queries";
import { getProfile } from "@/lib/content/queries";
import { formatDay } from "@/lib/format";
import { JsonLd, postGraph } from "@/lib/seo/json-ld";
import { absoluteUrl, entryMetadata } from "@/lib/seo/metadata";

export const ensureStatic = "navigation";
// The first visit waits for the finished page instead of showing an empty shell.
export const instant = false;

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.length ? posts.map(({ slug }) => ({ slug })) : [{ slug: placeholderSlug }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return entryMetadata({
    title: post.title,
    description: post.excerpt,
    path: routes.post(post.slug),
    image: post.coverUrl ?? absoluteUrl(`/og/post/${post.slug}`),
    // Hashnode holds the original. Two pages with the same text would compete in search.
    canonical: post.url,
    article: { publishedAt: post.publishedAt, tags: post.tags },
  });
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const [post, profile] = await Promise.all([params.then(({ slug }) => getPost(slug)), getProfile()]);
  if (!post) notFound();
  return (
    <article>
      <JsonLd data={postGraph(post, profile)} />
      <div className="bg-field text-on-field">
        <div className="shell pt-10 pb-12 md:pt-20 md:pb-20">
          <h1 className="display max-w-[20ch] text-display">{post.title}</h1>
          <p className="mt-6"><time dateTime={post.publishedAt}>{formatDay(new Date(post.publishedAt))}</time>, {post.minutes} min read</p>
        </div>
      </div>
      <div className="shell band">
        {post.coverUrl && (
          <Image src={post.coverUrl} alt="" width={1600} height={840} preload sizes="(min-width: 1024px) 960px, 94vw" className="mb-14 w-full max-w-5xl rounded-screen" />
        )}
        {/* Cleaned in lib/blog/feed.ts, which allows plain article markup only. */}
        <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
        <p className="mt-16 flex flex-wrap gap-x-8">
          <Link href={routes.blog} className="text-link py-3 font-semibold">All posts</Link>
          <a href={post.url} target="_blank" rel="noopener noreferrer" className="text-link py-3 font-semibold">Comment on Hashnode</a>
        </p>
      </div>
    </article>
  );
}
