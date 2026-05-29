import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/**
 * Get the current authenticated user's session
 */
export async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
}

/**
 * Require authentication — redirects to login if not authenticated.
 * Use in Server Components for secondary verification.
 */
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

/**
 * Require admin role — redirects to home if not admin.
 * Use in Server Components for secondary verification.
 */
export async function requireAdmin() {
  const user = await requireAuth();
  if (user.role !== "ADMIN") {
    redirect("/");
  }
  return user;
}
