import type { Metadata } from "next";
import { ContactEditor } from "@/components/admin/editors";
import { ScreenHeading } from "@/components/admin/screen-heading";
import { toFormValues } from "@/lib/admin/fields";
import { getAdminProfile } from "@/lib/admin/repository";
import { contactFields } from "@/lib/admin/resources";

export const metadata: Metadata = { title: "Contact details" };

export default async function ContactDetailsPage() {
  const profile = await getAdminProfile();
  return (
    <>
      <ScreenHeading title="Contact details" description="How people reach you, and your profiles." />
      <ContactEditor values={toFormValues(contactFields, profile)} />
    </>
  );
}
