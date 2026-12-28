import type { Metadata } from "next";
import { PageHeading } from "@/components/site/page-heading";
import { PostList } from "@/components/site/post-list";
import { ButtonLink } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { getPosts } from "@/lib/blog/queries";
import { pageMetadata } from "@/lib/seo/metadata";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("blog");

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHeading title="Blog">
        <p>Notes on React, Next.js, TypeScript and shipping web products.</p>
      </PageHeading>
      <div className="shell band">
        {posts.length > 0 ? (
          <PostList posts={posts} />
        ) : (
          <div className="max-w-[48ch]">
            <h2 className="heading text-title">The first post is on its way</h2>
            <p className="mt-3 mb-8 text-lead text-mute">Until then, the projects show how I work.</p>
            <ButtonLink href={routes.work}>See the work</ButtonLink>
          </div>
        )}
      </div>
    </>
  );
}
