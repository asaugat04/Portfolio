"use client";

import { Menu, X } from "lucide-react";
import { useRef } from "react";
import { NavLinks } from "./nav-links";

/** A native dialog: it traps focus, closes with Escape and returns focus by itself. */
export function MobileMenu({ hasBlog }: { hasBlog: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <div className="md:hidden">
      <button type="button" aria-label="Open menu" onClick={() => dialog.current?.showModal()} className="grid size-11 place-items-center">
        <Menu aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        data-lenis-prevent
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-field text-on-field"
      >
        <div className="shell flex h-18 items-center justify-end">
          <button type="button" aria-label="Close menu" onClick={close} className="grid size-11 place-items-center">
            <X aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Main" className="shell pb-12">
          <NavLinks hasBlog={hasBlog} onNavigate={close} className="display -ml-3 text-display" />
        </nav>
      </dialog>
    </div>
  );
}
