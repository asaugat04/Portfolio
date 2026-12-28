import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordEditor } from "@/components/admin/editors";
import { ScreenHeading } from "@/components/admin/screen-heading";
import { adminScreens } from "@/config/admin-navigation";
import { toFormValues } from "@/lib/admin/fields";
import { getRecord, listMedia } from "@/lib/admin/repository";
import { getResource, isResourceKey } from "@/lib/admin/resources";

export const metadata: Metadata = { title: "Edit" };

export default async function RecordPage({ params }: PageProps<"/admin/[resource]/[id]">) {
  const { resource: key, id } = await params;
  if (!isResourceKey(key)) notFound();
  const resource = getResource(key);
  const isNew = id === "new";
  const [record, media] = await Promise.all([isNew ? null : getRecord(key, id), listMedia()]);
  if (!isNew && !record) notFound();
  const title = record ? String(record[resource.titleField]) : `Add ${resource.singular}`;
  return (
    <>
      <p className="mb-3"><Link href={adminScreens.list(key)} className="text-link inline-block py-1 font-semibold">{resource.label}</Link></p>
      <ScreenHeading title={title} />
      <RecordEditor resource={key} id={record?.id ?? null} title={title} values={toFormValues(resource.fields, record)} media={media} />
    </>
  );
}
