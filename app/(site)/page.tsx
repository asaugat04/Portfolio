import { Device } from "@/components/device/device";
import { buildDeviceKeys } from "@/lib/content/device";
import { getProfile, getProjects, getSkills } from "@/lib/content/queries";

export default async function HomePage() {
  const [profile, projects, skills] = await Promise.all([getProfile(), getProjects(), getSkills()]);
  return (
    <main className="bg-field text-on-field">
      <div className="shell grid min-h-svh items-center gap-8 py-10 lg:grid-cols-2">
        <h1 className="display text-display">{profile.name}</h1>
        <Device keys={buildDeviceKeys(skills, projects)} name={profile.name.split(" ")[0]} role={profile.role} />
      </div>
    </main>
  );
}
