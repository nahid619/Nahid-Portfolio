// Sends people without a login from the dashboard to the login page. The data itself is protected in each
// API route (lib/auth.js), never only here.

import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

export async function proxy(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET }).catch(() => null);
  const inside = request.nextUrl.pathname.startsWith("/admin/dashboard");
  if (inside && !token) return NextResponse.redirect(new URL("/admin", request.url));
  if (!inside && token) return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/admin", "/admin/dashboard/:path*"] };
