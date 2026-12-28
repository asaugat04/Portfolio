import type { NextConfig } from "next";
import { localAddresses } from "./config/dev";
import { oldResumeLinks, routes } from "./config/routes";
import { imageHosts, securityHeaders } from "./config/security";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  allowedDevOrigins: localAddresses,
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: imageHosts.map((hostname) => ({ protocol: "https", hostname })),
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  redirects() {
    return oldResumeLinks.map((source) => ({ source, destination: routes.resume, permanent: true }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
