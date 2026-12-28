import type { Metadata } from "next";
import { PasswordForm } from "@/components/admin/password-form";
import { ScreenHeading } from "@/components/admin/screen-heading";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const admin = await requireAdmin();
  return (
    <>
      <ScreenHeading title="Account" description={`Signed in as ${admin.email}`} />
      <PasswordForm />
    </>
  );
}
