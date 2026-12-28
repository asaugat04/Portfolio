import "server-only";
import { PrismaNeon } from "@prisma/adapter-neon";
import { env } from "@/config/env";
import { PrismaClient } from "@/lib/generated/prisma/client";

const createClient = () =>
  new PrismaClient({ adapter: new PrismaNeon({ connectionString: env.DATABASE_URL }) });

const globalForDb = globalThis as unknown as { db?: ReturnType<typeof createClient> };

export const db = globalForDb.db ?? createClient();

// Hot reload would otherwise open a new pool on every edit.
if (process.env.NODE_ENV !== "production") globalForDb.db = db;
