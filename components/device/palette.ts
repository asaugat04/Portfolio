import { siteConfig } from "@/config/site";
import type { Theme } from "@/lib/theme/use-theme";

/** The device wears the colours the page is not using. */
export const devicePalette: Record<Theme, Record<"casing" | "well" | "cap" | "legend" | "active" | "activeLegend" | "knob" | "mark", string>> = {
  light: {
    casing: "#242424",
    well: "#0d0d0d",
    cap: "#f4f5f5",
    legend: "#121212",
    active: siteConfig.brandColor,
    activeLegend: "#121212",
    knob: siteConfig.brandColor,
    mark: "#121212",
  },
  dark: {
    casing: siteConfig.brandColor,
    well: "#121212",
    cap: "#232323",
    legend: "#f4f5f5",
    active: "#ffffff",
    activeLegend: "#121212",
    knob: "#1c1c1c",
    mark: siteConfig.brandColor,
  },
};
