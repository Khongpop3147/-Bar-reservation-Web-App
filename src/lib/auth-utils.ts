import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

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

/**
 * Require BAR_MANAGER role — redirects to home if not a bar manager.
 * Returns the user and their managed bars.
 */
export async function requireManager() {
  const user = await requireAuth();
  if (user.role !== "BAR_MANAGER") {
    redirect("/");
  }

  const managedBars = await prisma.barManager.findMany({
    where: { userId: user.id },
    include: {
      bar: { select: { id: true, name: true } },
    },
  });

  return { user, managedBars };
}

/**
 * Require ADMIN or BAR_MANAGER role — redirects to home if neither.
 * Returns the user and allowedBarIds (array of strings if MANAGER, null if ADMIN).
 */
export async function requireAdminOrManager() {
  const user = await requireAuth();
  
  if (user.role === "ADMIN") {
    return { user, allowedBarIds: null };
  }
  
  if (user.role === "BAR_MANAGER") {
    const managedBars = await prisma.barManager.findMany({
      where: { userId: user.id },
      select: { barId: true },
    });
    
    const allowedBarIds = managedBars.map(m => m.barId);
    return { user, allowedBarIds };
  }
  
  redirect("/");
}
