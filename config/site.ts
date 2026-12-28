export const siteConfig = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  locale: "en_US",
  language: "en",
  brandColor: "#ffc200",
} as const;

/** Vercel sets both of these while it builds. Visits to a computer or a preview never count in Google Analytics. */
export const analyticsConfig = {
  googleId: process.env.VERCEL_ENV === "production" ? "G-5CZP95N89G" : undefined,
  isOnVercel: process.env.VERCEL === "1",
} as const;

export const themeConfig = {
  storageKey: "theme",
  colors: { light: "#ffffff", dark: "#080808" },
} as const;

/** The mountain on the home page. The limits keep it readable however many jobs there are. */
export const journeyConfig = {
  /** Past jobs with a camp of their own. Older ones share the first camp. */
  maxCamps: 6,
  /** Current jobs with a flag on the summit. */
  maxSummitJobs: 3,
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
