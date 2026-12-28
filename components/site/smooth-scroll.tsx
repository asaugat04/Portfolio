"use client";

import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { scrollConfig } from "@/config/site";

/** Smooths the mouse wheel. Touch keeps its own feel, and Lenis stands down for people who ask for less motion. */
export function SmoothScroll() {
  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    void import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis(scrollConfig);
      stop = () => lenis.destroy();
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);
  return null;
}
