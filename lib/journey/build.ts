import { journeyConfig } from "@/config/site";
import { formatPeriod } from "@/lib/format";

type ExperienceInput = { id: string; role: string; company: string; startDate: Date; endDate: Date | null };

export type Job = { id: string; role: string; company: string; period: string };

/** A place on the trail. `more` counts the jobs that belong here and are not listed. */
export type Stop = { id: string; kind: "camp" | "older" | "summit"; jobs: Job[]; more: number };

/**
 * Turns the jobs from the dashboard into places on the trail, from the foot of the mountain to the summit.
 * The summit is now: every job without an end date. Without one, the latest job stands there.
 */
export function buildJourney(experience: readonly ExperienceInput[]): Stop[] {
  if (experience.length === 0) return [];
  const toJob = ({ id, role, company, startDate, endDate }: ExperienceInput): Job => ({ id, role, company, period: formatPeriod(startDate, endDate) });
  const byStart = [...experience].sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  const current = byStart.filter((job) => job.endDate === null);
  const summit = current.length > 0 ? current : byStart.slice(-1);
  const past = byStart.filter((job) => !summit.includes(job));

  const { maxCamps, maxSummitJobs } = journeyConfig;
  const olderCount = past.length > maxCamps ? past.length - maxCamps + 1 : 0;
  return [
    ...(olderCount > 0 ? [{ id: "older", kind: "older" as const, jobs: [], more: olderCount }] : []),
    ...past.slice(olderCount).map((job) => ({ id: job.id, kind: "camp" as const, jobs: [toJob(job)], more: 0 })),
    { id: "summit", kind: "summit", jobs: summit.slice(0, maxSummitJobs).map(toJob), more: Math.max(0, summit.length - maxSummitJobs) },
  ];
}
