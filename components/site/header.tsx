import Link from "next/link";
import { routes } from "@/config/routes";
import { getPosts } from "@/lib/blog/queries";
import { getProfile } from "@/lib/content/queries";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { ThemeKnob } from "./theme-knob";

export async function Header() {
  const [{ name }, posts] = await Promise.all([getProfile(), getPosts()]);
  const hasBlog = posts.length > 0;
  return (
    <header className="sticky top-0 z-40 bg-field text-on-field">
      <div className="shell flex h-18 items-center justify-between gap-4">
        <Link href={routes.home} className="heading py-3 text-lg whitespace-nowrap">
          {name}
        </Link>
        <div className="flex items-center gap-1 md:gap-3">
          <nav aria-label="Main" className="hidden md:block">
            <NavLinks hasBlog={hasBlog} className="flex items-center gap-1" />
          </nav>
          <ThemeKnob />
          <MobileMenu hasBlog={hasBlog} />
        </div>
      </div>
    </header>
  );
}
