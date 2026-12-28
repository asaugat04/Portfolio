import type { Metadata } from "next";
import Image from "next/image";
import { EducationList, ExperienceList } from "@/components/site/career";
import { PageHeading } from "@/components/site/page-heading";
import { getCertifications, getEducation, getExperience, getProfile, getSkills } from "@/lib/content/queries";
import { groupSkills } from "@/lib/content/group-skills";
import { formatMonth, paragraphs } from "@/lib/format";
import { JsonLd, personGraph } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("about");

export default async function AboutPage() {
  const [profile, experience, education, skills, certifications] = await Promise.all([
    getProfile(), getExperience(), getEducation(), getSkills(), getCertifications(),
  ]);

  return (
    <>
      <JsonLd data={{ "@type": "ProfilePage", mainEntity: personGraph(profile, { experience, education, skills }) }} />
      <PageHeading title="About" />

      <div className="shell band grid items-start gap-x-16 gap-y-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="grid max-w-[60ch] gap-6 text-lead">
          {paragraphs(profile.about).map((text) => <p key={text}>{text}</p>)}
        </div>
        {profile.photoUrl && (
          <Image src={profile.photoUrl} alt={profile.photoAlt ?? profile.name} width={400} height={400} preload sizes="(min-width: 1024px) 34vw, 90vw" className="aspect-square w-full max-w-sm rounded-screen object-cover lg:-mt-48 lg:justify-self-end" />
        )}
      </div>

      {experience.length > 0 && (
        <section aria-labelledby="experience" className="bg-panel">
          <div className="shell band">
            <h2 id="experience" className="scroll-rise display mb-14 text-display">Experience</h2>
            <ExperienceList items={experience} />
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section aria-labelledby="skills" className="shell band">
          <h2 id="skills" className="scroll-rise display text-display">Skills</h2>
          <dl className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {groupSkills(skills).map(({ group, names }) => (
              <div key={group} className="scroll-rise">
                <dt className="heading text-lead">{group}</dt>
                <dd className="mt-4 flex flex-wrap gap-x-2 gap-y-2.5">
                  {names.map((name) => (
                    <span key={name} className="rounded-key bg-panel px-3 py-1.5 font-semibold shadow-[0_4px_0_var(--line)]">{name}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {education.length > 0 && (
        <section aria-labelledby="education" className="bg-panel">
          <div className="shell band">
            <h2 id="education" className="scroll-rise display mb-14 text-display">Education</h2>
            <EducationList items={education} />
          </div>
        </section>
      )}

      {certifications.length > 0 && (
        <section aria-labelledby="certifications" className="shell band">
          <h2 id="certifications" className="scroll-rise display text-display">Certifications</h2>
          <ul className="mt-12 grid gap-x-10 gap-y-12 md:grid-cols-2">
            {certifications.map((item) => (
              <li key={item.id}>
                {item.imageUrl && (
                  <a href={item.imageUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open the ${item.title} certificate`} className="scroll-key block overflow-clip rounded-screen bg-panel p-2.5">
                    <Image src={item.imageUrl} alt="" width={800} height={560} sizes="(min-width: 768px) 45vw, 90vw" className="aspect-[10/7] w-full rounded-key object-cover" />
                  </a>
                )}
                <h3 className="heading mt-5 text-title">{item.title}</h3>
                <p className="mt-1 text-mute">{item.issuer}{item.issuedAt && `, ${formatMonth(item.issuedAt)}`}</p>
                {item.description && <p className="mt-3 max-w-[52ch]">{item.description}</p>}
                {item.credentialUrl && <p className="mt-2"><a href={item.credentialUrl} target="_blank" rel="noopener noreferrer" className="text-link py-3 font-semibold">Check the credential</a></p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
