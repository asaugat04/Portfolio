import type { Metadata } from "next";
import { EducationList, ExperienceList } from "@/components/site/career";
import { PageHeading } from "@/components/site/page-heading";
import { ButtonAnchor } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { getEducation, getExperience, getProfile, getSkills } from "@/lib/content/queries";
import { groupSkills } from "@/lib/content/group-skills";
import { formatDay } from "@/lib/format";
import { JsonLd, resumeGraph } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("resume");

export default async function ResumePage() {
  const [profile, experience, education, skills] = await Promise.all([getProfile(), getExperience(), getEducation(), getSkills()]);
  return (
    <>
      <JsonLd data={resumeGraph(profile, { experience, education, skills })} />
      <PageHeading title="Resume">
        <p>{profile.role} in {profile.location}</p>
        {profile.resumePublicId && (
          <div className="mt-9 print:hidden">
            <ButtonAnchor href={routes.resumeFile}>Download the PDF</ButtonAnchor>
            {profile.resumeUpdatedAt && <p className="mt-4 text-small">Updated {formatDay(profile.resumeUpdatedAt)}</p>}
          </div>
        )}
      </PageHeading>
      <div className="shell band grid gap-20">
        <p className="max-w-[60ch] text-lead">{profile.intro}</p>
        {experience.length > 0 && <section><h2 className="heading mb-10 text-title">Experience</h2><ExperienceList items={experience} /></section>}
        {education.length > 0 && <section><h2 className="heading mb-10 text-title">Education</h2><EducationList items={education} /></section>}
        {skills.length > 0 && (
          <section>
            <h2 className="heading mb-10 text-title">Skills</h2>
            <dl className="divide-y divide-line">
              {groupSkills(skills).map(({ group, names }) => (
                <div key={group} className="grid gap-x-10 py-4 first:pt-0 md:grid-cols-[13rem_1fr]">
                  <dt className="font-semibold">{group}</dt>
                  <dd>{names.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </>
  );
}
