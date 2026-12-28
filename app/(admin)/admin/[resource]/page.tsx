import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecordList } from "@/components/admin/record-list";
import { ScreenHeading } from "@/components/admin/screen-heading";
import { ButtonLink } from "@/components/ui/button";
import { adminScreens } from "@/config/admin-navigation";
import { listRecords } from "@/lib/admin/repository";
import { getResource, isResourceKey } from "@/lib/admin/resources";

export async function generateMetadata({ params }: PageProps<"/admin/[resource]">): Promise<Metadata> {
  const { resource } = await params;
  return { title: isResourceKey(resource) ? getResource(resource).label : "Not found" };
}

export default async function ResourcePage({ params }: PageProps<"/admin/[resource]">) {
  const { resource: key } = await params;
  if (!isResourceKey(key)) notFound();
  const resource = getResource(key);
  const records = await listRecords(key);
  return (
    <>
      <ScreenHeading title={resource.label} description={resource.description} action={<ButtonLink href={adminScreens.record(key, "new")}>Add {resource.singular}</ButtonLink>} />
      {records.length === 0 ? (
        <p className="rounded-screen bg-panel p-8 text-mute">Nothing here yet. Add the first one and it appears on the site at once.</p>
      ) : (
        <>
          <RecordList
            resource={key}
            canReorder={!resource.dateField}
            items={records.map((record) => ({
              id: record.id,
              title: String(record[resource.titleField] ?? ""),
              detail: String(record[resource.detailField] ?? ""),
              isPublished: record.isPublished,
            }))}
          />
          {!resource.dateField && <p className="mt-4 text-small text-mute">Drag the handle to change the order on the site.</p>}
        </>
      )}
    </>
  );
}
