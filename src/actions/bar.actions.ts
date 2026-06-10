"use server";

import prisma from "@/lib/prisma";
import { barSchema } from "@/utils/validators";
import { revalidatePath } from "next/cache";
import { requireAdminOrManager } from "@/lib/auth-utils";

// ──────────────────────────────────────────
// Queries
// ──────────────────────────────────────────

export async function getAllBars() {
  return prisma.bar.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { tables: true } },
    },
  });
}

export async function getAllBarsAdmin() {
  const { allowedBarIds } = await requireAdminOrManager();

  return prisma.bar.findMany({
    where: allowedBarIds ? { id: { in: allowedBarIds } } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { tables: true } },
    },
  });
}

export async function getBarById(id: string) {
  return prisma.bar.findUnique({
    where: { id },
    include: {
      tables: {
        where: { isActive: true },
        orderBy: { tableNumber: "asc" },
      },
    },
  });
}

export async function searchBars(query: string) {
  return prisma.bar.findMany({
    where: {
      isActive: true,
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { location: { contains: query, mode: "insensitive" } },
      ],
    },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { tables: true } },
    },
  });
}

// ──────────────────────────────────────────
// Mutations (Admin)
// ──────────────────────────────────────────

export async function createBar(formData: FormData) {
  const { user } = await requireAdminOrManager();
  if (user.role !== "ADMIN") return { success: false, error: "ไม่มีสิทธิ์สร้างร้านใหม่" };

  const raw = {
    name: formData.get("name") as string,
    description: formData.get("description") as string,
    imageUrl: formData.get("imageUrl") as string,
    location: formData.get("location") as string,
    openTime: formData.get("openTime") as string,
    closeTime: formData.get("closeTime") as string,
  };

  const validated = barSchema.safeParse(raw);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0].message };
  }

  const lineChannelToken = (formData.get("lineChannelToken") as string) || null;
  const lineTargetId = (formData.get("lineTargetId") as string) || null;

  try {
    await prisma.bar.create({ data: { ...validated.data, lineChannelToken, lineTargetId } });
    revalidatePath("/");
    revalidatePath("/admin/bars");
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถสร้างร้านได้ กรุณาลองใหม่" };
  }
}

export async function updateBar(id: string, formData: FormData) {
  const { allowedBarIds } = await requireAdminOrManager();
  if (allowedBarIds && !allowedBarIds.includes(id)) {
    return { success: false, error: "ไม่มีสิทธิ์แก้ไขร้านนี้" };
  }

  const raw = {
    name: formData.get("name") as string,
    description: formData.get("description") as string,
    imageUrl: formData.get("imageUrl") as string,
    location: formData.get("location") as string,
    openTime: formData.get("openTime") as string,
    closeTime: formData.get("closeTime") as string,
  };

  const validated = barSchema.safeParse(raw);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0].message };
  }

  const lineChannelToken = (formData.get("lineChannelToken") as string) || null;
  const lineTargetId = (formData.get("lineTargetId") as string) || null;

  try {
    await prisma.bar.update({ where: { id }, data: { ...validated.data, lineChannelToken, lineTargetId } });
    revalidatePath("/");
    revalidatePath("/admin/bars");
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถอัปเดตร้านได้ กรุณาลองใหม่" };
  }
}

export async function toggleBarActive(id: string) {
  try {
    const { allowedBarIds } = await requireAdminOrManager();
    if (allowedBarIds && !allowedBarIds.includes(id)) {
      return { success: false, error: "ไม่มีสิทธิ์แก้ไขร้านนี้" };
    }

    const bar = await prisma.bar.findUnique({ where: { id } });
    if (!bar) return { success: false, error: "ไม่พบร้าน" };

    await prisma.bar.update({
      where: { id },
      data: { isActive: !bar.isActive },
    });
    revalidatePath("/");
    revalidatePath("/admin/bars");
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถอัปเดตสถานะร้านได้" };
  }
}

export async function deleteBar(id: string) {
  try {
    const { user } = await requireAdminOrManager();
    if (user.role !== "ADMIN") return { success: false, error: "ไม่มีสิทธิ์ลบร้าน" };

    await prisma.bar.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/admin/bars");
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถลบร้านได้ อาจมีการจองอยู่" };
  }
}

// ──────────────────────────────────────────
// Floor Plan Actions
// ──────────────────────────────────────────

export async function saveStageConfig(barId: string, stage: { posX: number; posY: number; width: number; height: number }) {
  try {
    const { allowedBarIds } = await requireAdminOrManager();
    if (allowedBarIds && !allowedBarIds.includes(barId)) {
      return { success: false, error: "ไม่มีสิทธิ์แก้ไขแผนผังร้านนี้" };
    }

    await prisma.bar.update({
      where: { id: barId },
      data: { stageConfig: stage },
    });
    revalidatePath(`/admin/tables`);
    revalidatePath(`/reserve/${barId}/tables`);
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถบันทึกตำแหน่งเวทีได้" };
  }
}

// ──────────────────────────────────────────
// LINE Messaging API
// ──────────────────────────────────────────

export async function saveLineSettings(barId: string, channelToken: string, targetId: string) {
  try {
    const { allowedBarIds } = await requireAdminOrManager();
    if (allowedBarIds && !allowedBarIds.includes(barId)) {
      return { success: false, error: "ไม่มีสิทธิ์แก้ไขร้านนี้" };
    }

    await prisma.bar.update({
      where: { id: barId },
      data: {
        lineChannelToken: channelToken || null,
        lineTargetId: targetId || null,
      },
    });
    revalidatePath("/admin/bars");
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถบันทึกการตั้งค่า LINE ได้" };
  }
}

export async function testLineMessage(barId: string) {
  try {
    const { allowedBarIds } = await requireAdminOrManager();
    if (allowedBarIds && !allowedBarIds.includes(barId)) {
      return { success: false, error: "ไม่มีสิทธิ์" };
    }

    const bar = await prisma.bar.findUnique({
      where: { id: barId },
      select: { name: true, lineChannelToken: true, lineTargetId: true },
    });

    if (!bar) return { success: false, error: "ไม่พบร้าน" };
    if (!bar.lineChannelToken) return { success: false, error: "ยังไม่ได้ใส่ Channel Access Token" };
    if (!bar.lineTargetId) return { success: false, error: "ยังไม่ได้ใส่ User/Group ID" };

    const { sendLinePushMessage } = await import("@/lib/line-notify");

    const testMsg = `✅ ทดสอบการเชื่อมต่อสำเร็จ!
━━━━━━━━━━━━━━━
🏪 ร้าน: ${bar.name}
📌 ระบบแจ้งเตือนการจองพร้อมใช้งานแล้ว`;

    const sent = await sendLinePushMessage(bar.lineChannelToken, bar.lineTargetId, testMsg);

    if (sent) {
      return { success: true };
    } else {
      return {
        success: false,
        error: "ส่งไม่สำเร็จ — ตรวจสอบว่า:\n1. คุณได้เพิ่ม Official Account เป็นเพื่อนใน LINE แล้ว\n2. Channel Access Token ถูกต้อง\n3. User/Group ID ถูกต้อง",
      };
    }
  } catch {
    return { success: false, error: "เกิดข้อผิดพลาดในการส่งข้อความ" };
  }
}
