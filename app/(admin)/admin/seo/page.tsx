import type { Metadata } from "next";
import { SeoEditor } from "@/components/admin/editors";
import { ScreenHeading } from "@/components/admin/screen-heading";
import { seoPageKeys, seoPages } from "@/config/pages";
import { toFormValues } from "@/lib/admin/fields";
import { listMedia, listPageSeo } from "@/lib/admin/repository";
import { seoFields } from "@/lib/admin/resources";

export const metadata: Metadata = { title: "Search and sharing" };

export default async function SeoPage() {
  const [saved, media] = await Promise.all([listPageSeo(), listMedia()]);
  return (
    <>
      <ScreenHeading title="Search and sharing" description="What Google and shared links show for each page. Projects have their own fields on the project screen." />
      <div className="grid gap-3">
        {seoPageKeys.map((key) => (
          <details key={key} name="seo" className="rounded-screen bg-paper open:pb-2">
            <summary className="flex min-h-14 items-center justify-between gap-4 rounded-key bg-panel px-5 font-semibold">
              {seoPages[key].label}
              <span className="text-small font-normal text-mute">{seoPages[key].path}</span>
            </summary>
            <div className="pt-3">
              <SeoEditor pageKey={key} values={toFormValues(seoFields, saved.find((row) => row.key === key) ?? { ...seoPages[key] })} media={media} />
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
