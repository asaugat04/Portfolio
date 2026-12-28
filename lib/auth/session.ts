import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { routes } from "@/config/routes";
import { auth } from "./server";

export const getAdmin = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session ? { id: session.user.id, email: session.user.email, name: session.user.name } : null;
});

/** For pages: sends a signed-out visitor to the login page. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect(routes.login);
  return admin;
}
