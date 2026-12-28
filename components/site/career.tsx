import type { Education, Experience } from "@/lib/content/queries";
import { formatPeriod } from "@/lib/format";

const rowClass = "grid gap-x-10 gap-y-2 scroll-rise py-9 first:pt-0 last:pb-0 md:grid-cols-[13rem_1fr]";

export function ExperienceList({ items }: { items: Experience[] }) {
  return (
    <ol className="divide-y divide-line">
      {items.map((job) => (
        <li key={job.id} className={rowClass}>
          <p className="text-mute">
            {formatPeriod(job.startDate, job.endDate)}
            {job.location && <span className="block text-small">{job.location}</span>}
          </p>
          <div>
            <h3 className="heading text-title">{job.role}</h3>
            <p className="mt-1 font-semibold">
              {job.companyUrl ? <a href={job.companyUrl} className="text-link" target="_blank" rel="noopener noreferrer">{job.company}</a> : job.company}
            </p>
            <p className="mt-4 max-w-[62ch] text-lead">{job.summary}</p>
            {job.highlights.length > 0 && (
              <ul className="mt-4 grid max-w-[66ch] list-disc gap-2 pl-5 marker:text-mute">
                {job.highlights.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
            {job.technologies.length > 0 && <p className="mt-4 max-w-[66ch] text-small text-mute">Worked with {job.technologies.join(", ")}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function EducationList({ items }: { items: Education[] }) {
  return (
    <ol className="divide-y divide-line">
      {items.map((school) => (
        <li key={school.id} className={rowClass}>
          <p className="text-mute">{formatPeriod(school.startDate, school.endDate)}</p>
          <div>
            <h3 className="heading text-title">{school.degree}</h3>
            <p className="mt-1 font-semibold">{school.institution}{school.location && <span className="font-normal text-mute">, {school.location}</span>}</p>
            {school.description && <p className="mt-3 max-w-[62ch]">{school.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
