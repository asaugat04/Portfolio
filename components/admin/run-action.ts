"use client";

import { toast } from "sonner";
import type { ActionResult } from "@/lib/admin/action";

/** Runs a dashboard action and says how it went. A dropped connection is a result too. */
export async function runAction<T>(call: () => Promise<ActionResult<T>>, success?: string): Promise<ActionResult<T>> {
  try {
    const result = await call();
    if (!result.ok) toast.error(result.message);
    else if (success) toast.success(success);
    return result;
  } catch {
    const message = "No answer from the server. Check your connection and try again.";
    toast.error(message);
    return { ok: false, message };
  }
}
