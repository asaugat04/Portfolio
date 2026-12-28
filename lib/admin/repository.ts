import "server-only";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { getResource, type ResourceKey } from "./resources";

type AdminRecord = { id: string; isPublished: boolean } & Record<string, unknown>;

/** The part of a Prisma model the generic screens use. */
type Table = {
  findMany(args: object): Promise<AdminRecord[]>;
  findUnique(args: object): Promise<AdminRecord | null>;
  count(): Promise<number>;
  aggregate(args: object): Promise<{ _min: { position: number | null } }>;
  create(args: object): Promise<AdminRecord>;
  update(args: object): Promise<AdminRecord>;
  delete(args: object): Promise<AdminRecord>;
};

const tables = {
  projects: db.project,
  posts: db.post,
  experience: db.experience,
  education: db.education,
  skills: db.skill,
  certifications: db.certification,
  services: db.service,
  testimonials: db.testimonial,
} satisfies Record<ResourceKey, unknown>;

// Prisma types every model apart. The registry's validated fields are what keep this safe.
export const tableFor = (key: ResourceKey) => tables[key] as unknown as Table;

export async function listRecords(key: ResourceKey) {
  await requireAdmin();
  const { dateField } = getResource(key);
  // Drafts have no date yet, and those come first.
  const orderBy = dateField ? [{ [dateField]: { sort: "desc", nulls: "first" } }, { createdAt: "desc" }] : [{ position: "asc" }, { id: "asc" }];
  return tableFor(key).findMany({ orderBy });
}

export async function getRecord(key: ResourceKey, id: string) {
  await requireAdmin();
  return tableFor(key).findUnique({ where: { id } });
}

export async function getPostRow(id: string) {
  await requireAdmin();
  return db.post.findUnique({ where: { id } });
}

export async function getAdminProfile() {
  await requireAdmin();
  return db.profile.findUniqueOrThrow({ where: { id: "profile" } });
}

export async function listPageSeo() {
  await requireAdmin();
  return db.pageSeo.findMany();
}

export async function listMedia() {
  await requireAdmin();
  return db.media.findMany({ orderBy: { createdAt: "desc" } });
}

export async function listMessages() {
  await requireAdmin();
  return db.message.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
}

export async function countUnread() {
  await requireAdmin();
  return db.message.count({ where: { isRead: false } });
}

export type MediaItem = Awaited<ReturnType<typeof listMedia>>[number];
export type MessageItem = Awaited<ReturnType<typeof listMessages>>[number];
