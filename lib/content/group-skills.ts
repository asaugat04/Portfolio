import { skillGroups } from "@/lib/admin/resources";
import type { Skill } from "./queries";

export function groupSkills(skills: Skill[]) {
  return skillGroups
    .map((group) => ({ group, names: skills.filter((skill) => skill.group === group).map((skill) => skill.name) }))
    .filter(({ names }) => names.length > 0);
}
