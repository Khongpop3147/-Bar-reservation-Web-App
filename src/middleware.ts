import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextResponse } from "next/server";

/**
 * Middleware uses the lightweight auth config (no pg/prisma imports)
 * so it can run safely in Edge Runtime.
 */
export default NextAuth(authConfig).auth((req) => {
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;
  const { nextUrl } = req;
  const { pathname } = nextUrl;

  // Admin routes — require admin role
  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", nextUrl));
    }
    if (role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", nextUrl));
    }
  }

  // Manager routes — require BAR_MANAGER role
  if (pathname.startsWith("/manager")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", nextUrl));
    }
    if (role !== "BAR_MANAGER") {
      return NextResponse.redirect(new URL("/", nextUrl));
    }
  }

  // Protected routes — require auth
  if (
    pathname.startsWith("/reserve") ||
    pathname.startsWith("/my-reservations")
  ) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", nextUrl);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Auth pages — redirect if already logged in
  if (pathname === "/login" || pathname === "/register") {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/", nextUrl));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/admin/:path*",
    "/manager/:path*",
    "/reserve/:path*",
    "/my-reservations/:path*",
    "/login",
    "/register",
  ],
};

