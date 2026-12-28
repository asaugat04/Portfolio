import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { devOrigins } from "@/config/dev";
import { env } from "@/config/env";
import { authLimits } from "@/config/limits";
import { siteConfig } from "@/config/site";
import { db } from "@/lib/db";

export const auth = betterAuth({
  baseURL: siteConfig.url,
  trustedOrigins: devOrigins,
  secret: env.BETTER_AUTH_SECRET,
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    // One owner, created by the seed. Nobody can register.
    disableSignUp: true,
    minPasswordLength: authLimits.minPasswordLength,
  },
  session: {
    expiresIn: authLimits.sessionSeconds,
    updateAge: authLimits.sessionRefreshSeconds,
  },
  rateLimit: {
    enabled: true,
    // Memory is not shared between serverless instances.
    storage: "database",
    customRules: {
      "/sign-in/email": { window: authLimits.signIn.windowSeconds, max: authLimits.signIn.max },
      "/change-password": { window: authLimits.signIn.windowSeconds, max: authLimits.signIn.max },
    },
  },
  telemetry: { enabled: false },
  plugins: [nextCookies()],
});
