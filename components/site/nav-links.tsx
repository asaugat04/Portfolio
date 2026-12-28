"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNavigation } from "@/config/routes";

export function NavLinks({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className={className}>
      {mainNavigation.map(({ label, href }) => (
        <li key={href}>
          <Link
            href={href}
            onClick={onNavigate}
            aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}
            className="flex items-center rounded-key px-3 py-2 min-h-11 font-semibold decoration-brand decoration-[0.18em] underline-offset-[0.35em] hover:underline aria-[current=page]:bg-brand aria-[current=page]:text-on-brand aria-[current=page]:no-underline"
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
