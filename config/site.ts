export const siteConfig = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  locale: "en_US",
  language: "en",
  brandColor: "#ffc200",
  analyticsId: process.env.NEXT_PUBLIC_GA_ID || undefined,
} as const;

export const themeConfig = {
  storageKey: "theme",
  colors: { light: "#ffc200", dark: "#1d1f23" },
} as const;

export const deviceConfig = {
  /** The 3D device has a 3 by 3 pad. More keys would need a different object. */
  maxKeys: 9,
  maxProjectsOnScreen: 3,
} as const;

export const homeConfig = {
  featuredProjects: 4,
  latestPosts: 3,
} as const;
