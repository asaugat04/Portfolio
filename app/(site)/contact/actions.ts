"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { contactSchema, type ContactValues } from "@/lib/contact/schema";
import { notifyOwner, takeSendSlot } from "@/lib/contact/send";
import { getProfile } from "@/lib/content/queries";
import { db } from "@/lib/db";

export type ContactResult = { ok: true } | { ok: false; message: string };

export async function sendMessage(values: ContactValues): Promise<ContactResult> {
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return { ok: false, message: "Check the form and send it again." };

  const { website, ...message } = parsed.data;
  // A script filled the hidden field. It gets the same answer as everyone, and nothing is stored.
  if (website) return { ok: true };

  const requestHeaders = await headers();
  const address = requestHeaders.get("x-real-ip") ?? requestHeaders.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

  try {
    if (!(await takeSendSlot(address))) {
      return { ok: false, message: "You have sent several messages already. Try again in an hour, or email me directly." };
    }
    await db.message.create({ data: { ...message, subject: message.subject || null } });
  } catch (error) {
    console.error("Contact form failed:", error);
    return { ok: false, message: "Your message was not sent. Try again, or email me directly." };
  }

  const { email } = await getProfile();
  after(() => notifyOwner(email, message));
  return { ok: true };
}
