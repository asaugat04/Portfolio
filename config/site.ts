export const siteConfig = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  locale: "en_US",
  language: "en",
  brandColor: "#ffc200",
  analyticsId: process.env.NEXT_PUBLIC_GA_ID || undefined,
} as const;

export const themeConfig = {
  storageKey: "theme",
  colors: { light: "#ffffff", dark: "#080808" },
} as const;

/** The beat machine on the home page. Its 3 by 3 pad fits exactly nine keys. */
export const deviceConfig = {
  keys: 9,
  /** Beats per minute. */
  tempo: { min: 60, max: 200, step: 10, initial: 120 },
} as const;

/** Options for Lenis, which smooths the mouse wheel on the public pages. */
export const scrollConfig = {
  autoRaf: true,
  lerp: 0.11,
  anchors: true,
  allowNestedScroll: true,
  stopInertiaOnNavigate: true,
};

export const homeConfig = {
  featuredProjects: 4,
  latestPosts: 3,
} as const;
