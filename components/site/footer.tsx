import Link from "next/link";
import { ContactCall } from "./contact-call";
import { ExternalLink } from "@/components/ui/external-link";
import { navigation } from "@/config/routes";
import { getProfile } from "@/lib/content/queries";
import { socialLinks } from "@/lib/seo/json-ld";

/** Always black, so the light page also ends in black and yellow. */
export async function Footer() {
  const profile = await getProfile();
  const linkClass = "inline-block min-w-11 py-3 font-semibold underline-offset-4 hover:underline";
  return (
    <footer data-theme="dark" className="bg-field text-on-field">
      <div className="shell band grid gap-14">
        <ContactCall email={profile.email} />
        <div className="flex flex-wrap justify-between gap-x-12 gap-y-6 border-field-line not-first:border-t not-first:pt-6 text-small">
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6">
              {navigation(Boolean(profile.hashnodeHost)).map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className={linkClass}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <ul aria-label="Profiles" className="flex flex-wrap gap-x-6">
            {socialLinks(profile).map(({ label, href }) => (
              <li key={href}>
                <ExternalLink href={href} rel="me noopener noreferrer" className={linkClass}>{label}</ExternalLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
