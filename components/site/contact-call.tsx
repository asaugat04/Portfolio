"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { routes } from "@/config/routes";

/** The big invitation above the footer. The contact page already is that. */
export function ContactCall({ email }: { email: string }) {
  if (usePathname() === routes.contact) return null;
  return (
    <div data-over-keys className="w-fit">
      <h2 className="display text-[clamp(3rem,1rem+10vw,10rem)]">
        <Link href={routes.contact} className="underline decoration-brand decoration-[0.08em] underline-offset-[0.12em] hover:decoration-[0.16em]">
          Write to me
        </Link>
      </h2>
      <p className="mt-6 text-lead">
        <a href={`mailto:${email}`} className="break-all underline-offset-4 hover:underline">{email}</a>
      </p>
    </div>
  );
}
