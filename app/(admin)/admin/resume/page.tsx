import type { Metadata } from "next";
import { ResumeUpload } from "@/components/admin/resume-upload";
import { ScreenHeading } from "@/components/admin/screen-heading";
import { routes } from "@/config/routes";
import { getAdminProfile } from "@/lib/admin/repository";
import { formatDay } from "@/lib/format";

export const metadata: Metadata = { title: "Resume file" };

export default async function ResumeFilePage() {
  const { resumePublicId, resumeUpdatedAt } = await getAdminProfile();
  return (
    <>
      <ScreenHeading title="Resume file" description="The PDF people download. The Resume page itself is built from your experience, education and skills." />
      <div className="rounded-screen bg-panel p-6 sm:p-8">
        {resumePublicId ? (
          <p className="mb-7">
            <a href={routes.resumeFile} className="text-link font-semibold">Current PDF</a>
            {resumeUpdatedAt && <span className="text-mute">, uploaded {formatDay(resumeUpdatedAt)}</span>}
          </p>
        ) : (
          <p className="mb-7 text-mute">No PDF yet. The download button stays hidden until you add one.</p>
        )}
        <ResumeUpload hasFile={Boolean(resumePublicId)} />
      </div>
    </>
  );
}
