import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cacheTags } from "@/config/cache";
import { seoPages, type SeoPageKey } from "@/config/pages";
import { db } from "@/lib/db";

const visible = {
  where: { isPublished: true },
  orderBy: [{ position: "asc" as const }, { id: "asc" as const }],
};

function cacheContent() {
  cacheLife("max");
  cacheTag(cacheTags.content);
}

export async function getProfile() {
  "use cache";
  cacheContent();
  return db.profile.findUniqueOrThrow({ where: { id: "profile" } });
}

export async function getProjects() {
  "use cache";
  cacheContent();
  return db.project.findMany(visible);
}

export async function getProject(slug: string) {
  const projects = await getProjects();
  return projects.find((project) => project.slug === slug) ?? null;
}

export async function getExperience() {
  "use cache";
  cacheContent();
  return db.experience.findMany(visible);
}

export async function getEducation() {
  "use cache";
  cacheContent();
  return db.education.findMany(visible);
}

export async function getSkills() {
  "use cache";
  cacheContent();
  return db.skill.findMany(visible);
}

export async function getCertifications() {
  "use cache";
  cacheContent();
  return db.certification.findMany(visible);
}

export async function getServices() {
  "use cache";
  cacheContent();
  return db.service.findMany(visible);
}

export async function getTestimonials() {
  "use cache";
  cacheContent();
  return db.testimonial.findMany(visible);
}

export async function getPageSeo(key: SeoPageKey) {
  "use cache";
  cacheContent();
  const saved = await db.pageSeo.findUnique({ where: { key } });
  const { title, description, path } = seoPages[key];
  return { title, description, imageUrl: null, noIndex: false, updatedAt: null, ...saved, path };
}

export type Profile = Awaited<ReturnType<typeof getProfile>>;
export type Project = Awaited<ReturnType<typeof getProjects>>[number];
export type Experience = Awaited<ReturnType<typeof getExperience>>[number];
export type Education = Awaited<ReturnType<typeof getEducation>>[number];
export type Skill = Awaited<ReturnType<typeof getSkills>>[number];
export type Certification = Awaited<ReturnType<typeof getCertifications>>[number];
