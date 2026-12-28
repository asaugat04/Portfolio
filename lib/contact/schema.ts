import { z } from "zod";
import { contactLimits } from "@/config/limits";

const singleLine = (max: number) =>
  z.string().trim().max(max, `Keep it under ${max} characters`).regex(/^[^\r\n]*$/, "Keep it on one line");

export const contactSchema = z.object({
  name: singleLine(contactLimits.name).min(1, "Enter your name"),
  email: z.email("Enter an email address I can reply to").max(contactLimits.email),
  subject: singleLine(contactLimits.subject),
  body: z
    .string()
    .trim()
    .min(contactLimits.body.min, "Write at least a sentence")
    .max(contactLimits.body.max, `Keep it under ${contactLimits.body.max} characters`),
  /** Hidden from people. Only a script fills it in. */
  website: z.string().max(200),
});

export type ContactValues = z.infer<typeof contactSchema>;
