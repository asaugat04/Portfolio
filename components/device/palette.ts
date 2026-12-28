import { siteConfig } from "@/config/site";
import type { Theme } from "@/lib/theme/use-theme";

/** The device wears the colours the page is not using. */
export const devicePalette: Record<Theme, Record<"casing" | "well" | "cap" | "legend" | "active" | "activeLegend" | "knob" | "mark", string>> = {
  light: {
    casing: "#2b2e34",
    well: "#17191c",
    cap: "#f4f5f5",
    legend: "#1d1f23",
    active: siteConfig.brandColor,
    activeLegend: "#1d1f23",
    knob: siteConfig.brandColor,
    mark: "#1d1f23",
  },
  dark: {
    casing: siteConfig.brandColor,
    well: "#1d1f23",
    cap: "#33373e",
    legend: "#f4f5f5",
    active: "#ffffff",
    activeLegend: "#1d1f23",
    knob: "#2b2e34",
    mark: siteConfig.brandColor,
  },
};
