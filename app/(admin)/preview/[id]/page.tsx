import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostArticle } from "@/components/site/post-article";
import { adminScreens } from "@/config/admin-navigation";
import { getPostRow } from "@/lib/admin/repository";
import { toPost } from "@/lib/blog/queries";

export const metadata: Metadata = { title: "Preview" };

/** The last saved version, published or not, as visitors would see it. */
export default async function PreviewPage({ params }: PageProps<"/preview/[id]">) {
  const row = await getPostRow((await params).id);
  if (!row) notFound();
  return (
    <>
      <p className="sticky top-0 z-40 flex flex-wrap justify-center gap-x-6 bg-brand px-4 py-2 font-semibold text-on-brand">
        Preview of the last saved version
        <Link href={adminScreens.record("posts", row.id)} className="underline underline-offset-4">Back to editing</Link>
      </p>
      <main><PostArticle post={toPost(row)} /></main>
    </>
  );
}
