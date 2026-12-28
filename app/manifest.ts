import type { MetadataRoute } from "next";
import { themeConfig } from "@/config/site";
import { getProfile } from "@/lib/content/queries";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { name, role } = await getProfile();
  return {
    name: `${name}, ${role}`,
    short_name: name.split(" ")[0],
    start_url: "/",
    display: "minimal-ui",
    background_color: themeConfig.colors.dark,
    theme_color: themeConfig.colors.dark,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
