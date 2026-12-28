import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { PostArticle } from "@/components/site/post-article";
import { placeholderSlug, routes } from "@/config/routes";
import { getMovedTo, getPost, getPosts } from "@/lib/blog/queries";
import { getProfile } from "@/lib/content/queries";
import { JsonLd, postGraph } from "@/lib/seo/json-ld";
import { entryMetadata, postShareImage } from "@/lib/seo/metadata";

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
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt,
    path: routes.post(post.slug),
    image: postShareImage(post),
    canonical: post.canonical,
    article: { publishedAt: post.publishedAt, updatedAt: post.updatedAt, tags: post.tags },
  });
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [post, profile] = await Promise.all([getPost(slug), getProfile()]);
  if (!post) {
    const movedTo = await getMovedTo(slug);
    if (movedTo) permanentRedirect(routes.post(movedTo));
    notFound();
  }
  return (
    <>
      <JsonLd data={postGraph(post, profile)} />
      <PostArticle post={post} />
    </>
  );
}
