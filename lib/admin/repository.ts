import "server-only";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import type { ResourceKey } from "./resources";

export type AdminRecord = { id: string; position: number; isPublished: boolean } & Record<string, unknown>;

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
  return tableFor(key).findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
}

export async function getRecord(key: ResourceKey, id: string) {
  await requireAdmin();
  return tableFor(key).findUnique({ where: { id } });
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
