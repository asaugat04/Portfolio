"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useRef } from "react";
import { adminNavigation } from "@/config/admin-navigation";
import { routes } from "@/config/routes";

type NavProps = { onNavigate?: () => void };

export function AdminNav(props: NavProps) {
  // The address is only known per request. Until then the same links show without the current one marked.
  return (
    <Suspense fallback={<NavList {...props} pathname="" />}>
      <CurrentNav {...props} />
    </Suspense>
  );
}

const CurrentNav = (props: NavProps) => <NavList {...props} pathname={usePathname()} />;

function NavList({ onNavigate, pathname }: NavProps & { pathname: string }) {
  const isCurrent = (href: string) => (href === routes.admin ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
  return (
    <div className="grid gap-6">
      {adminNavigation.map((group) => (
        <div key={group.label}>
          <h2 className="px-3 pb-1 text-small text-mute">{group.label}</h2>
          <ul>
            {group.items.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} onClick={onNavigate} aria-current={isCurrent(href) ? "page" : undefined} className="block rounded-key px-3 py-2.5 font-semibold hover:bg-paper aria-[current=page]:bg-brand aria-[current=page]:text-on-brand lg:py-2">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function AdminMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <div className="lg:hidden">
      <button type="button" aria-label="Open menu" onClick={() => dialog.current?.showModal()} className="grid size-11 place-items-center">
        <Menu aria-hidden="true" />
      </button>
      <dialog ref={dialog} aria-label="Menu" className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-panel p-4 text-ink">
        <div className="flex justify-end">
          <button type="button" aria-label="Close menu" onClick={close} className="grid size-11 place-items-center">
            <X aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Dashboard"><AdminNav onNavigate={close} /></nav>
      </dialog>
    </div>
  );
}
