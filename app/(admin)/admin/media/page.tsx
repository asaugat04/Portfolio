import type { Metadata } from "next";
import { MediaLibrary } from "@/components/admin/media-library";
import { ScreenHeading } from "@/components/admin/screen-heading";
import { uploadLimits } from "@/config/limits";
import { listMedia } from "@/lib/admin/repository";

export const metadata: Metadata = { title: "Media library" };

export default async function MediaPage() {
  const items = await listMedia();
  return (
    <>
      <ScreenHeading title="Media library" description={`Images for projects, certificates and sharing. JPG, PNG, WebP or AVIF, up to ${uploadLimits.image.maxBytes / 1024 / 1024} MB.`} />
      <MediaLibrary items={items} />
    </>
  );
}
