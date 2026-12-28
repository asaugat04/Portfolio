import { analyticsConfig } from "./site";

const isDev = process.env.NODE_ENV === "development";
const analytics = analyticsConfig.googleId ? ["https://*.googletagmanager.com", "https://*.google-analytics.com", "https://*.analytics.google.com"] : [];

export const imageHosts = ["res.cloudinary.com", "cdn.hashnode.com"] as const;

/**
 * Pages are prerendered, so a per-request nonce is not possible (see the Next.js CSP guide).
 * Inline scripts are therefore allowed, and stored content is sanitised before it is rendered.
 */
const directives: Record<string, readonly string[]> = {
  "default-src": ["'self'"],
  "script-src": ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : []), ...analytics],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", "blob:", ...imageHosts.map((host) => `https://${host}`), ...analytics],
  "font-src": ["'self'"],
  "connect-src": ["'self'", "https://api.cloudinary.com", ...(isDev ? ["ws:"] : []), ...analytics],
  "worker-src": ["'self'", "blob:"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
};

export const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: Object.entries(directives)
      .map(([name, sources]) => `${name} ${sources.join(" ")}`)
      .join("; "),
  },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];
