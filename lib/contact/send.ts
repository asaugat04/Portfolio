import "server-only";
import { createHmac } from "node:crypto";
import { Resend } from "resend";
import { env } from "@/config/env";
import { contactLimits } from "@/config/limits";
import { db } from "@/lib/db";
import { canSend, recordSend } from "./throttle";
import type { ContactValues } from "./schema";

/** Counts one message for a visitor. Returns false when they have sent too many. */
export async function takeSendSlot(address: string) {
  const key = createHmac("sha256", env.BETTER_AUTH_SECRET).update(address).digest("hex");
  return db.$transaction(async (tx) => {
    // Two requests at the same moment must not both read the old count.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))`;
    const row = await tx.contactThrottle.findUnique({ where: { key } });
    const current = row && { count: row.count, windowStart: row.windowStart.getTime() };
    const now = Date.now();
    if (!canSend(current, now, contactLimits)) return false;
    const next = recordSend(current, now, contactLimits);
    const data = { count: next.count, windowStart: new Date(next.windowStart) };
    await tx.contactThrottle.upsert({ where: { key }, create: { key, ...data }, update: data });
    return true;
  });
}

/** Plain text only, so nothing a visitor types is ever read as HTML. */
export async function notifyOwner(to: string, message: Omit<ContactValues, "website">) {
  if (!env.RESEND_API_KEY || !env.CONTACT_FROM_EMAIL) return;
  const { error } = await new Resend(env.RESEND_API_KEY).emails.send({
    from: env.CONTACT_FROM_EMAIL,
    to,
    replyTo: message.email,
    subject: message.subject || `Message from ${message.name}`,
    text: `${message.body}\n\nFrom ${message.name} <${message.email}>, sent through the contact form.`,
  });
  // The message is already saved in the dashboard, so a failed email loses nothing.
  if (error) console.error("Contact email failed:", error.name);
}
