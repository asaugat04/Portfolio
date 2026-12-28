"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

/**
 * Fades in the content of the next page. The header and footer stay still, and the first page is never delayed.
 * React's ViewTransition is not used here: it animates pictures of the page, and Safari leaves the sticky header out.
 */
export function PageTransition() {
  const pathname = usePathname();
  const shown = useRef(pathname);
  useLayoutEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.getElementById("main")?.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 340, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" });
  }, [pathname]);
  return null;
}
