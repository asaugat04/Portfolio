import type { MetadataRoute } from "next";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: [routes.admin, routes.login, "/preview/", "/api/"] },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
