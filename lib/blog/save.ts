import "server-only";
import { ActionError } from "@/lib/admin/action";
import { db } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import { hasContent } from "./html";

/** The validated fields of the posts screen, in lib/admin/resources.ts. */
export type PostInput = Omit<Prisma.PostUncheckedCreateInput, "body" | "publishedAt" | "previousSlugs"> & {
  body: string | null;
  publishedAt: Date | null;
  isPublished: boolean;
};

const dayOf = (date?: Date | null) => date?.toISOString().slice(0, 10);

function assertReady(body: string) {
  if (!hasContent(body)) throw new ActionError("The post is empty. Write something before you publish it.");
}

export async function savePost(id: string | null, input: PostInput) {
  const body = input.body ?? "";
  if (input.isPublished) assertReady(body);
  const current = id ? await db.post.findUniqueOrThrow({ where: { id } }) : null;

  // The form only knows the day. Keep the exact time while the day is the same.
  const chosen = current && dayOf(input.publishedAt) === dayOf(current.publishedAt) ? current.publishedAt : input.publishedAt;
  const publishedAt = chosen ?? (input.isPublished ? new Date() : null);

  const previousSlugs = new Set(current?.previousSlugs);
  if (current?.publishedAt && current.slug !== input.slug) previousSlugs.add(current.slug);
  previousSlugs.delete(input.slug);

  const data = { ...input, body, publishedAt, previousSlugs: [...previousSlugs] };
  const saved = current ? await db.post.update({ where: { id: current.id }, data }) : await db.post.create({ data });
  return { id: saved.id };
}

export async function publishPost(id: string) {
  const post = await db.post.findUniqueOrThrow({ where: { id } });
  assertReady(post.body);
  await db.post.update({ where: { id }, data: { isPublished: true, publishedAt: post.publishedAt ?? new Date() } });
}
