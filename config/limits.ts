const MB = 1024 * 1024;

export const uploadLimits = {
  folder: "portfolio",
  image: { maxBytes: 8 * MB, formats: ["jpg", "jpeg", "png", "webp", "avif"] },
  document: { maxBytes: 5 * MB, formats: ["pdf"] },
} as const;

export type UploadKind = "image" | "document";

export const authLimits = {
  minPasswordLength: 12,
  sessionSeconds: 60 * 60 * 24 * 7,
  sessionRefreshSeconds: 60 * 60 * 24,
  signIn: { windowSeconds: 15 * 60, max: 5 },
} as const;

export const contactLimits = {
  windowMs: 60 * 60 * 1000,
  max: 5,
  name: 80,
  email: 254,
  subject: 120,
  body: { min: 10, max: 4000 },
} as const;

export const blogLimits = {
  /** Characters of HTML, room for about 20,000 words. */
  body: 200_000,
  wordsPerMinute: 220,
  /** Used when a post has no summary of its own. */
  excerpt: 200,
} as const;
