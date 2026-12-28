import Link from "next/link";
import { FooterKeys } from "./footer-keys";
import { ContactCall } from "./contact-call";
import { ExternalLink } from "@/components/ui/external-link";
import { navigation } from "@/config/routes";
import { getPosts } from "@/lib/blog/queries";
import { getProfile } from "@/lib/content/queries";
import { socialLinks } from "@/lib/seo/json-ld";

/** Always black, so the light page also ends in black and yellow. */
export async function Footer() {
  const [profile, posts] = await Promise.all([getProfile(), getPosts()]);
  const linkClass = "inline-block min-w-11 py-3 font-semibold underline-offset-4 hover:underline";
  return (
    <footer data-theme="dark" className="relative overflow-clip bg-field text-on-field">
      <FooterKeys />
      <div className="shell relative flex min-h-[34rem] flex-col justify-end gap-20 pt-24 pb-8 lg:min-h-[46rem] lg:gap-28">
        <ContactCall email={profile.email} />
        <div className="flex flex-wrap justify-between gap-x-12 gap-y-2 text-small">
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6">
              {navigation(posts.length > 0).map(({ label, href }) => (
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
