"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// ──────────────────────────────────────────
// Queries (Admin only — page-level protection)
// ──────────────────────────────────────────

export async function getAllManagerAssignments() {
  return prisma.barManager.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, email: true, role: true } },
      bar: { select: { id: true, name: true } },
    },
  });
}

export async function getAllUsersForAssignment() {
  return prisma.user.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });
}

export async function getAllBarsForAssignment() {
  return prisma.bar.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
    },
  });
}

// ──────────────────────────────────────────
// Mutations (Admin only)
// ──────────────────────────────────────────

export async function assignManagerToBar(formData: FormData) {
  const userId = formData.get("userId") as string;
  const barId = formData.get("barId") as string;

  if (!userId || !barId) {
    return { success: false, error: "กรุณาเลือกผู้ใช้และร้าน" };
  }

  try {
    // First, ensure the user has BAR_MANAGER role
    await prisma.user.update({
      where: { id: userId },
      data: { role: "BAR_MANAGER" },
    });

    // Create assignment
    await prisma.barManager.create({
      data: { userId, barId },
    });

    revalidatePath("/admin/managers");
    return { success: true };
  } catch {
    return {
      success: false,
      error: "ไม่สามารถกำหนดผู้จัดการได้ อาจมีการกำหนดซ้ำ",
    };
  }
}

export async function removeManagerFromBar(formData: FormData) {
  const userId = formData.get("userId") as string;
  const barId = formData.get("barId") as string;

  if (!userId || !barId) {
    return { success: false, error: "ข้อมูลไม่ถูกต้อง" };
  }

  try {
    await prisma.barManager.delete({
      where: {
        userId_barId: { userId, barId },
      },
    });

    // Check if user still manages any bars
    const remainingBars = await prisma.barManager.count({
      where: { userId },
    });

    // If no bars left, demote back to USER
    if (remainingBars === 0) {
      await prisma.user.update({
        where: { id: userId },
        data: { role: "USER" },
      });
    }

    revalidatePath("/admin/managers");
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถลบผู้จัดการได้" };
  }
}
