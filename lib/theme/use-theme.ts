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

/**
 * The circle that opens from the knob is drawn on a picture of the page. Safari leaves the sticky header out of
 * that picture, so the header vanishes until the circle is done. Safari and touch screens change at once instead.
 */
const canReveal = () =>
  "startViewTransition" in document &&
  !("GestureEvent" in window) &&
  !window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches;

/** For the sun on the home page: the colours fade while it is being dragged, and the drag goes on. */
function setTheme(theme: Theme) {
  if (theme === readTheme()) return;
  const root = document.documentElement;
  root.dataset.themeFade = "";
  applyTheme(theme);
  setTimeout(() => delete root.dataset.themeFade, 600);
}

export function useTheme() {
  const theme = useSyncExternalStore<Theme>(subscribe, readTheme, () => "light");

  const toggleTheme = useCallback((origin?: { x: number; y: number }) => {
    const next = readTheme() === "dark" ? "light" : "dark";
    if (!canReveal()) return applyTheme(next);

    const root = document.documentElement.style;
    root.setProperty("--reveal-x", `${origin?.x ?? window.innerWidth / 2}px`);
    root.setProperty("--reveal-y", `${origin?.y ?? 0}px`);
    document.startViewTransition(() => flushSync(() => applyTheme(next)));
  }, []);

  return { theme, toggleTheme, setTheme };
}
