import Image from "next/image";
import Link from "next/link";
import { routes } from "@/config/routes";
import type { Post } from "@/lib/blog/queries";
import { formatDay } from "@/lib/format";
import { PageHeading } from "./page-heading";

/** A whole post. The public page and the draft preview both use it, so they always look the same. */
export function PostArticle({ post }: { post: Post }) {
  return (
    <article>
      <PageHeading title={post.title} isSentence>
        {post.summary && <p>{post.summary}</p>}
        <p className="mt-6 text-body text-field-mute">
          <time dateTime={post.publishedAt.toISOString()}>{formatDay(post.publishedAt)}</time>, {post.minutes} min read
        </p>
      </PageHeading>
      <div className="shell band">
        {post.coverUrl && (
          <Image src={post.coverUrl} alt={post.coverAlt ?? ""} width={1600} height={840} preload sizes="(min-width: 1408px) 1280px, 94vw" className="mb-14 w-full rounded-screen" />
        )}
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            {/* Cleaned in lib/blog/html.ts, which allows plain article markup only. */}
            <div className="prose prose-lg prose-site" dangerouslySetInnerHTML={{ __html: post.html }} />
            <p className="mt-14">
              <Link href={routes.blog} className="text-link py-3 font-semibold">All posts</Link>
            </p>
          </div>
          <aside aria-label="About this post" className="grid content-start gap-10 lg:sticky lg:top-28 lg:max-h-[calc(100svh-8rem)] lg:self-start lg:overflow-y-auto">
            {post.headings.length > 1 && (
              <nav aria-labelledby="on-this-page" className="max-lg:hidden">
                <h2 id="on-this-page" className="heading text-lead">On this page</h2>
                <ul className="mt-3">
                  {post.headings.map(({ id, text }) => (
                    <li key={id}><a href={`#${id}`} className="block py-1.5 text-mute underline-offset-4 hover:text-ink hover:underline">{text}</a></li>
                  ))}
                </ul>
              </nav>
            )}
            {post.tags.length > 0 && (
              <section>
                <h2 className="heading text-lead">Topics</h2>
                <ul className="mt-3 flex flex-wrap gap-2 pb-1">
                  {post.tags.map((tag) => (
                    <li key={tag} className="rounded-key bg-panel px-3 py-1.5 text-small font-semibold shadow-[0_3px_0_var(--line)]">{tag}</li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </div>
    </article>
  );
}
