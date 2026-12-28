"use client";

import { useCallback, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { themeConfig } from "@/config/site";

export type Theme = "light" | "dark";

const changeEvent = "themechange";

const readTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function subscribe(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  return () => window.removeEventListener(changeEvent, onChange);
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeConfig.colors[theme]);
  try {
    localStorage.setItem(themeConfig.storageKey, theme);
  } catch {
    // Storage can be blocked. The choice then lasts for this visit.
  }
  window.dispatchEvent(new Event(changeEvent));
}

export function useTheme() {
  const theme = useSyncExternalStore<Theme>(subscribe, readTheme, () => "light");

  const toggleTheme = useCallback((origin?: { x: number; y: number }) => {
    const next = readTheme() === "dark" ? "light" : "dark";
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || still) return applyTheme(next);

    const root = document.documentElement.style;
    root.setProperty("--reveal-x", `${origin?.x ?? window.innerWidth / 2}px`);
    root.setProperty("--reveal-y", `${origin?.y ?? 0}px`);
    document.startViewTransition(() => flushSync(() => applyTheme(next)));
  }, []);

  return { theme, toggleTheme };
}
