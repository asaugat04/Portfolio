import type { Metadata } from "next";
import { ProfileEditor } from "@/components/admin/editors";
import { ScreenHeading } from "@/components/admin/screen-heading";
import { toFormValues } from "@/lib/admin/fields";
import { getAdminProfile, listMedia } from "@/lib/admin/repository";
import { profileFields } from "@/lib/admin/resources";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const [profile, media] = await Promise.all([getAdminProfile(), listMedia()]);
  return (
    <>
      <ScreenHeading title="Profile" description="Who you are, on the home page and About." />
      <ProfileEditor values={toFormValues(profileFields, profile)} media={media} />
    </>
  );
}
