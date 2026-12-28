import { spawn, type ChildProcess } from "node:child_process";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../../lib/generated/prisma/client";

/**
 * These tests drive a real production build. `npm run test:security` builds it first with this address.
 * They use the database in .env.local, and remove every row they add.
 */
export const port = 54850;
export const base = `http://localhost:${port}`;

export const db = new PrismaClient({ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL }) });

export const owner = { email: process.env.ADMIN_EMAIL ?? "", password: process.env.ADMIN_PASSWORD ?? "" };

/** Marks everything a test writes, so cleaning up can never touch real content. */
export const marker = `zz-test-${process.pid}`;

let server: ChildProcess | undefined;

export async function startServer() {
  // Empty mail settings: no test may ever send an email.
  const env = { ...process.env, RESEND_API_KEY: "", CONTACT_FROM_EMAIL: "" };
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { env, stdio: "ignore" });
  for (let tries = 0; tries < 60; tries++) {
    if (server.exitCode !== null) throw new Error(`The server stopped. Is port ${port} in use, or the build missing?`);
    if (await fetch(`${base}/robots.txt`).then((response) => response.ok, () => false)) return;
    await wait(250);
  }
  throw new Error("The server did not start.");
}

/** Addresses reserved for documentation, so they never belong to a visitor. */
const usedAddresses = new Set<string>();
let lastAddress = 0;
export function freshAddress() {
  const address = `203.0.113.${++lastAddress}`;
  usedAddresses.add(address);
  return address;
}

export async function cleanUp() {
  const secret = process.env.BETTER_AUTH_SECRET ?? "";
  const keys = [...usedAddresses].map((address) => createHmac("sha256", secret).update(address).digest("hex"));
  await db.project.deleteMany({ where: { slug: { startsWith: marker } } });
  await db.message.deleteMany({ where: { name: { startsWith: marker } } });
  await db.contactThrottle.deleteMany({ where: { key: { in: keys } } });
  await db.rateLimit.deleteMany({ where: { key: { startsWith: "203.0.113." } } });
  await db.session.deleteMany({ where: { ipAddress: { startsWith: "203.0.113." } } });
  await db.$disconnect();
  server?.kill();
}

export function signIn(password: string, address = freshAddress(), origin = base) {
  return fetch(`${base}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin, "x-forwarded-for": address },
    body: JSON.stringify({ email: owner.email, password }),
  });
}

export const cookieFrom = (response: Response) =>
  response.headers.getSetCookie().map((cookie) => cookie.split(";")[0]).join("; ");

export const forgedCookie = "better-auth.session_token=forged-token.Zm9yZ2VkLXNpZ25hdHVyZQ%3D%3D";

type Action = { id: string; name: string; file: string };

/** Read from the build, so an action added later is tested without anyone remembering to list it. */
export function allActions(): Action[] {
  const manifest = JSON.parse(readFileSync(".next/server/server-reference-manifest.json", "utf8"));
  return Object.entries(manifest.node as Record<string, { exportedName: string; filename: string }>)
    .map(([id, { exportedName, filename }]) => ({ id, name: exportedName, file: filename }))
    .filter((action) => !action.name.startsWith("$$"));
}

type Result = { ok: boolean; message?: string; data?: never; fieldErrors?: Record<string, string> };

export async function callAction(name: string, input: unknown, options: { path?: string; headers?: Record<string, string> } = {}) {
  const action = allActions().find((candidate) => candidate.name === name);
  if (!action) throw new Error(`No action called ${name}`);
  const response = await fetch(base + (options.path ?? "/admin/projects"), {
    method: "POST",
    redirect: "manual",
    headers: { "next-action": action.id, "content-type": "text/plain;charset=UTF-8", accept: "text/x-component", origin: base, ...options.headers },
    body: JSON.stringify([input]),
  });
  const text = await response.text();
  const row = text.split("\n").find((line) => /^[0-9a-f]+:\{"ok":/.test(line));
  return { status: response.status, text, result: row ? (JSON.parse(row.slice(row.indexOf(":") + 1)) as Result) : null };
}
