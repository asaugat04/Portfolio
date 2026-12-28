import "server-only";
import { z } from "zod";
import { getAdmin } from "@/lib/auth/session";
import { Prisma } from "@/lib/generated/prisma/client";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

/** An expected problem whose message is safe and useful to show. */
export class ActionError extends Error {}

/**
 * The only way to write a dashboard action. It checks the session first, then the input,
 * and never lets an internal error message reach the browser.
 */
export function adminAction<S extends z.ZodType, T>(schema: S, run: (input: z.output<S>) => Promise<T>) {
  return async (input: z.input<S>): Promise<ActionResult<T>> => {
    if (!(await getAdmin())) return { ok: false, message: "You are signed out. Sign in and try again." };

    const parsed = schema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "That request was not valid." };

    try {
      return { ok: true, data: await run(parsed.data) };
    } catch (error) {
      if (error instanceof FieldErrors) {
        return { ok: false, message: "Check the marked fields.", fieldErrors: error.fields };
      }
      if (error instanceof ActionError) return { ok: false, message: error.message };
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") return { ok: false, message: "Another entry already uses that name or address." };
        if (error.code === "P2025") return { ok: false, message: "That entry no longer exists. Reload the page." };
      }
      console.error("Dashboard action failed:", error);
      return { ok: false, message: "That did not save. Try again in a moment." };
    }
  };
}

export class FieldErrors extends Error {
  constructor(readonly fields: Record<string, string>) {
    super("Invalid fields");
  }
}

/** Validates form values and reports every problem next to its field. */
export function parseFields<S extends z.ZodType>(schema: S, values: unknown): z.output<S> {
  const parsed = schema.safeParse(values);
  if (parsed.success) return parsed.data;
  const fields: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const name = String(issue.path[0] ?? "");
    if (name && !fields[name]) fields[name] = issue.message;
  }
  if (Object.keys(fields).length === 0) throw new ActionError("That request was not valid.");
  throw new FieldErrors(fields);
}
