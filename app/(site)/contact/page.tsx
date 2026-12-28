import type { Metadata } from "next";
import { ContactForm } from "@/components/site/contact-form";
import { PageHeading } from "@/components/site/page-heading";
import { ExternalLink } from "@/components/ui/external-link";
import { getProfile } from "@/lib/content/queries";
import { JsonLd, personGraph, socialLinks } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("contact");

export default async function ContactPage() {
  const profile = await getProfile();
  const social = socialLinks(profile);
  return (
    <>
      <JsonLd data={{ "@type": "ContactPage", mainEntity: personGraph(profile) }} />
      <PageHeading title="Contact">
        <p>Tell me about the role, the project or the question.</p>
      </PageHeading>
      <div className="shell band">
        <ContactForm email={profile.email} />
        <dl className="mt-20 grid gap-x-10 gap-y-8 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Email"><a href={`mailto:${profile.email}`} className="text-link break-all">{profile.email}</a></Detail>
          {profile.phone && <Detail label="Phone"><a href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`} className="text-link">{profile.phone}</a></Detail>}
          <Detail label="Location">{profile.location}</Detail>
          {social.length > 0 && (
            <Detail label="Elsewhere">
              <ul className="flex flex-wrap gap-x-4 gap-y-1">
                {social.map(({ label, href }) => <li key={href}><ExternalLink href={href} className="text-link">{label}</ExternalLink></li>)}
              </ul>
            </Detail>
          )}
        </dl>
      </div>
    </>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-mute">{label}</dt>
      <dd className="mt-1 font-semibold">{children}</dd>
    </div>
  );
}
