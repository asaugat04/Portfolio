import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { routes } from "@/config/routes";

/** A quick redirect for visitors with no session cookie. Pages and actions check the real session. */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();
  return NextResponse.redirect(new URL(routes.login, request.url));
}

export const config = { matcher: ["/admin/:path*", "/preview/:path*"] };
