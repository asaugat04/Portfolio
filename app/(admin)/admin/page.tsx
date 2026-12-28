import type { Metadata } from "next";
import clsx from "clsx";
import Link from "next/link";
import { ScreenHeading } from "@/components/admin/screen-heading";
import { adminScreens } from "@/config/admin-navigation";
import { countUnread, getAdminProfile, listRecords } from "@/lib/admin/repository";

export const metadata: Metadata = { title: { absolute: "Dashboard" } };

export default async function AdminHomePage() {
  const [profile, unread, projects, posts] = await Promise.all([getAdminProfile(), countUnread(), listRecords("projects"), listRecords("posts")]);

  const todo = [
    posts.length === 0 && { text: "Write your first blog post", href: adminScreens.record("posts", "new") },
    !profile.resumePublicId && { text: "Upload your resume as a PDF", href: adminScreens.resume },
    !profile.photoUrl && { text: "Add a photo", href: adminScreens.profile },
    ...projects.flatMap((project) => [
      !project.coverUrl && { text: `Add a cover image to ${project.title}`, href: adminScreens.record("projects", project.id) },
      !project.outcome && { text: `Write what came of ${project.title}`, href: adminScreens.record("projects", project.id) },
    ]),
  ].filter((item): item is { text: string; href: string } => Boolean(item));

  return (
    <>
      <ScreenHeading title={`Hello, ${profile.name.split(" ")[0]}`} />
      <Link href={adminScreens.messages} className={clsx("block rounded-screen p-6 underline-offset-4 hover:underline sm:p-8", unread > 0 ? "bg-brand text-on-brand" : "bg-panel")}>
        <span className="heading text-title">
          {unread === 0 ? "No unread messages" : unread === 1 ? "One unread message" : `${unread} unread messages`}
        </span>
      </Link>
      {todo.length > 0 && (
        <section className="mt-10">
          <h2 className="heading text-lead">What would make the site stronger</h2>
          <ul className="mt-4 divide-y divide-line rounded-screen bg-panel px-5">
            {todo.map((item) => (
              <li key={item.text}>
                <Link href={item.href} className="block py-3.5 font-semibold underline-offset-4 hover:underline">{item.text}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
