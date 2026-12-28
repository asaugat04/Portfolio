import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordEditor } from "@/components/admin/editors";
import { ScreenHeading } from "@/components/admin/screen-heading";
import { ButtonAnchor } from "@/components/ui/button";
import { adminScreens } from "@/config/admin-navigation";
import { routes } from "@/config/routes";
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
      <ScreenHeading
        title={title}
        action={
          key === "posts" && record ? (
            <span className="flex flex-wrap gap-4">
              <ButtonAnchor href={adminScreens.postPreview(record.id)} target="_blank" tone="plain">Preview</ButtonAnchor>
              {record.isPublished && <ButtonAnchor href={routes.post(String(record.slug))} target="_blank" tone="plain">View on the site</ButtonAnchor>}
            </span>
          ) : undefined
        }
      />
      <RecordEditor resource={key} id={record?.id ?? null} title={title} values={toFormValues(resource.fields, record)} media={media} />
    </>
  );
}
