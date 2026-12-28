import Link from "next/link";
import { routes } from "@/config/routes";
import type { Post } from "@/lib/blog/queries";
import { formatDay } from "@/lib/format";

export function PostList({ posts, headingLevel: Heading = "h2" }: { posts: Post[]; headingLevel?: "h2" | "h3" }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {posts.map((post) => (
        <li key={post.slug} className="scroll-rise group relative grid gap-x-10 gap-y-2 py-8 md:grid-cols-[12rem_1fr]">
          <p className="text-small text-mute">
            <time dateTime={post.publishedAt.toISOString()}>{formatDay(post.publishedAt)}</time>
            <span className="block">{post.minutes} min read</span>
          </p>
          <div>
            <Heading className="heading text-title">
              <Link href={routes.post(post.slug)} className="decoration-brand decoration-[0.12em] underline-offset-[0.16em] group-hover:underline after:absolute after:inset-0">
                {post.title}
              </Link>
            </Heading>
            <p className="mt-2 max-w-[62ch] text-mute">{post.excerpt}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
