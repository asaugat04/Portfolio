import "server-only";
import { io } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { routes } from "@/config/routes";
import { auth } from "./server";

export const getAdmin = cache(async () => {
  const requestHeaders = await headers();
  // The session check compares dates, so it has to wait for a real request and never run in a prefetch.
  await io();
  const session = await auth.api.getSession({ headers: requestHeaders });
  return session ? { id: session.user.id, email: session.user.email, name: session.user.name } : null;
});

/** For pages: sends a signed-out visitor to the login page. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect(routes.login);
  return admin;
}
