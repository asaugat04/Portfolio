"use client";

import { useTheme } from "@/lib/theme/use-theme";

/** The same knob as on the 3D device, for every page. */
export function ThemeKnob() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={theme === "dark"}
      aria-label="Dark mode"
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        toggleTheme({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
      }}
      className="grid size-11 shrink-0 place-items-center rounded-full"
    >
      <span className="relative block size-8 -rotate-45 rounded-full bg-on-field shadow-[0_3px_0_var(--field-line)] transition-transform duration-500 dark:rotate-45 dark:bg-brand">
        <span className="absolute top-1 left-1/2 h-3 w-1 -translate-x-1/2 rounded-full bg-brand dark:bg-on-brand" />
      </span>
    </button>
  );
}
