import "server-only";
import { PrismaNeon } from "@prisma/adapter-neon";
import { env } from "@/config/env";
import { PrismaClient } from "@/lib/generated/prisma/client";

const createClient = () =>
  new PrismaClient({ adapter: new PrismaNeon({ connectionString: env.DATABASE_URL }) });

const globalForDb = globalThis as unknown as { db?: unknown };

// After `prisma generate` the class is a new one, and a client made from the old one asks for columns that are gone.
export const db = globalForDb.db instanceof PrismaClient ? globalForDb.db : createClient();

// Hot reload would otherwise open a new pool on every edit.
if (process.env.NODE_ENV !== "production") globalForDb.db = db;
