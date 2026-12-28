import { deviceConfig } from "@/config/site";

type SkillInput = { name: string; keyLabel: string | null; onDevice: boolean };
type ProjectInput = { slug: string; title: string; technologies: string[] };

export type DeviceKey = {
  name: string;
  label: string;
  projects: { slug: string; title: string }[];
};

/** "React.js", "ReactJS" and "react" are the same thing to a reader. */
const normalise = (value: string) => value.toLowerCase().replace(/[^a-z0-9+#]/g, "").replace(/js$/, "");

export function buildDeviceKeys(skills: SkillInput[], projects: ProjectInput[]): DeviceKey[] {
  return skills
    .filter((skill) => skill.onDevice)
    .slice(0, deviceConfig.maxKeys)
    .map((skill) => ({
      name: skill.name,
      label: skill.keyLabel || skill.name.slice(0, 5),
      projects: projects
        .filter((project) => project.technologies.some((tech) => normalise(tech) === normalise(skill.name)))
        .map(({ slug, title }) => ({ slug, title })),
    }));
}
