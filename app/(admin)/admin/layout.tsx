import Link from "next/link";
import { AdminMenu, AdminNav } from "@/components/admin/admin-nav";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { ThemeKnob } from "@/components/site/theme-knob";
import { routes } from "@/config/routes";

/** The frame holds no private data. Every page below checks the session before it reads anything. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-svh flex-col overflow-y-auto bg-panel p-4 lg:flex">
        <Link href={routes.admin} className="heading mb-6 px-3 pt-2 text-lead">Dashboard</Link>
        <nav aria-label="Dashboard"><AdminNav /></nav>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 bg-field px-4 text-on-field sm:px-8">
          <div className="flex items-center gap-2">
            <AdminMenu />
            <a href={routes.home} target="_blank" className="py-2 font-semibold underline-offset-4 hover:underline">View site</a>
          </div>
          <div className="flex items-center gap-2">
            <ThemeKnob />
            <SignOutButton />
          </div>
        </header>
        <main className="max-w-5xl px-4 py-8 sm:px-8 sm:py-12">{children}</main>
      </div>
    </div>
  );
}
