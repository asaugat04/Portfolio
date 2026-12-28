import type { Metadata } from "next";
import { ContactEditor } from "@/components/admin/editors";
import { RefreshBlogButton } from "@/components/admin/refresh-blog-button";
import { ScreenHeading } from "@/components/admin/screen-heading";
import { toFormValues } from "@/lib/admin/fields";
import { getAdminProfile } from "@/lib/admin/repository";
import { contactFields } from "@/lib/admin/resources";

export const metadata: Metadata = { title: "Contact details" };

export default async function ContactDetailsPage() {
  const profile = await getAdminProfile();
  return (
    <>
      <ScreenHeading title="Contact details" description="How people reach you, your profiles and your blog address." action={profile.hashnodeHost ? <RefreshBlogButton /> : undefined} />
      <ContactEditor values={toFormValues(contactFields, profile)} />
    </>
  );
}
