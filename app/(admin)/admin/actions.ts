"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { cacheTags } from "@/config/cache";
import { seoPageKeys } from "@/config/pages";
import { ActionError, adminAction, parseFields } from "@/lib/admin/action";
import { buildSchema } from "@/lib/admin/fields";
import { tableFor } from "@/lib/admin/repository";
import { contactFields, getResource, profileFields, resourceKeys, seoFields } from "@/lib/admin/resources";
import { db } from "@/lib/db";
import { publishPost, savePost, type PostInput } from "@/lib/blog/save";
import { deleteAsset, signUpload, verifyUpload } from "@/lib/media/cloudinary";

const id = z.string().min(1).max(64);
const resource = z.enum(resourceKeys);
const values = z.record(z.string(), z.unknown());
const kind = z.enum(["image", "document"]);
const publicId = z.string().max(200);

type SeoValues = { title: string; description: string; imageUrl: string | null; noIndex: boolean };

const publish = () => updateTag(cacheTags.content);

// ---------------------------------------------------------------- lists

export const saveRecord = adminAction(
  z.object({ resource, id: id.nullable(), values }),
  async (input) => {
    const data = parseFields(buildSchema(getResource(input.resource).fields), input.values);
    if (input.resource === "posts") {
      const saved = await savePost(input.id, data as PostInput);
      publish();
      return saved;
    }
    const table = tableFor(input.resource);
    if (input.id) {
      await table.update({ where: { id: input.id }, data });
      publish();
      return { id: input.id };
    }
    // New entries go first, which is where the newest job or project belongs.
    const { _min } = await table.aggregate({ _min: { position: true } });
    const created = await table.create({ data: { ...data, position: (_min.position ?? 0) - 1 } });
    publish();
    return { id: created.id };
  },
);

export const deleteRecord = adminAction(z.object({ resource, id }), async (input) => {
  await tableFor(input.resource).delete({ where: { id: input.id } });
  publish();
});

export const setPublished = adminAction(z.object({ resource, id, isPublished: z.boolean() }), async (input) => {
  if (input.resource === "posts" && input.isPublished) await publishPost(input.id);
  else await tableFor(input.resource).update({ where: { id: input.id }, data: { isPublished: input.isPublished } });
  publish();
});

export const reorderRecords = adminAction(
  z.object({ resource, ids: z.array(id).max(200) }),
  async ({ resource: key, ids }) => {
    if (new Set(ids).size !== ids.length || (await tableFor(key).count()) !== ids.length) {
      throw new ActionError("The list changed somewhere else. Reload the page and order it again.");
    }
    const table = tableFor(key);
    await Promise.all(ids.map((recordId, position) => table.update({ where: { id: recordId }, data: { position } })));
    publish();
  },
);

// ---------------------------------------------------------------- single screens

export const saveProfile = adminAction(values, async (input) => {
  await db.profile.update({ where: { id: "profile" }, data: parseFields(buildSchema(profileFields), input) });
  publish();
});

export const saveContact = adminAction(values, async (input) => {
  await db.profile.update({ where: { id: "profile" }, data: parseFields(buildSchema(contactFields), input) });
  publish();
});

export const savePageSeo = adminAction(z.object({ key: z.enum(seoPageKeys), values }), async (input) => {
  const data = parseFields(buildSchema(seoFields), input.values) as SeoValues;
  await db.pageSeo.upsert({ where: { key: input.key }, create: { ...data, key: input.key }, update: data });
  publish();
});

// ---------------------------------------------------------------- uploads

export const prepareUpload = adminAction(kind, async (input) => signUpload(input));

export const registerImage = adminAction(
  z.object({ publicId, name: z.string().trim().min(1).max(200) }),
  async (input) => {
    const asset = await verifyUpload("image", input.publicId).catch(toActionError);
    return db.media.upsert({
      where: { publicId: asset.publicId },
      create: { ...asset, name: input.name },
      update: {},
    });
  },
);

export const deleteImage = adminAction(id, async (input) => {
  const media = await db.media.findUniqueOrThrow({ where: { id: input } });
  const used = await findImageUse(media.url);
  if (used) throw new ActionError(`That image is still used by ${used}. Change it there first.`);
  await deleteAsset(media.publicId);
  await db.media.delete({ where: { id: media.id } });
});

export const replaceResume = adminAction(z.object({ publicId }), async (input) => {
  const asset = await verifyUpload("document", input.publicId).catch(toActionError);
  const { resumePublicId } = await db.profile.findUniqueOrThrow({ where: { id: "profile" } });
  await db.profile.update({
    where: { id: "profile" },
    data: { resumePublicId: asset.publicId, resumeUpdatedAt: new Date() },
  });
  if (resumePublicId && resumePublicId !== asset.publicId) await deleteAsset(resumePublicId);
  publish();
});

function toActionError(error: unknown): never {
  throw new ActionError(error instanceof Error ? error.message : "Cloudinary did not accept that file.");
}

async function findImageUse(url: string) {
  const [profile, project, post, certification, seo] = await Promise.all([
    db.profile.findFirst({ where: { photoUrl: url } }),
    db.project.findFirst({ where: { coverUrl: url } }),
    db.post.findFirst({ where: { OR: [{ coverUrl: url }, { shareImageUrl: url }, { body: { contains: url } }] } }),
    db.certification.findFirst({ where: { imageUrl: url } }),
    db.pageSeo.findFirst({ where: { imageUrl: url } }),
  ]);
  if (profile) return "your profile";
  if (project) return `the project “${project.title}”`;
  if (post) return `the post “${post.title}”`;
  if (certification) return `the certification “${certification.title}”`;
  if (seo) return "a page's share image";
  return null;
}

// ---------------------------------------------------------------- messages

export const setMessageRead = adminAction(z.object({ id, isRead: z.boolean() }), async (input) => {
  await db.message.update({ where: { id: input.id }, data: { isRead: input.isRead } });
  refresh();
});

export const deleteMessage = adminAction(id, async (input) => {
  await db.message.delete({ where: { id: input } });
  refresh();
});
