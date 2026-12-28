import { siteConfig } from "@/config/site";
import type { Theme } from "@/lib/theme/use-theme";

/** The device wears the colours the page is not using. */
export const devicePalette: Record<Theme, Record<"casing" | "well" | "cap" | "active" | "knob" | "mark", string>> = {
  light: {
    casing: "#242424",
    well: "#0d0d0d",
    cap: "#f4f5f5",
    active: siteConfig.brandColor,
    knob: siteConfig.brandColor,
    mark: "#121212",
  },
  dark: {
    casing: siteConfig.brandColor,
    well: "#121212",
    cap: "#232323",
    active: siteConfig.brandColor,
    knob: "#1c1c1c",
    mark: siteConfig.brandColor,
  },
};
