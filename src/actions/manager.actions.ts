"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// ──────────────────────────────────────────
// Authorization Helper
// ──────────────────────────────────────────

/**
 * Verify that the current user is a BAR_MANAGER for the given bar(s).
 */
async function verifyManagerSession() {
  const session = await auth();
  if (!session?.user?.id) return null;
  if ((session.user as { role?: string }).role !== "BAR_MANAGER") return null;
  return session.user;
}

export async function getManagerBars(userId: string) {
  const assignments = await prisma.barManager.findMany({
    where: { userId },
    include: {
      bar: { select: { id: true, name: true } },
    },
  });
  return assignments.map((a) => a.bar);
}

export async function verifyManagerAccess(barId: string): Promise<boolean> {
  const user = await verifyManagerSession();
  if (!user) return false;

  const assignment = await prisma.barManager.findUnique({
    where: {
      userId_barId: {
        userId: user.id,
        barId,
      },
    },
  });
  return !!assignment;
}

// ──────────────────────────────────────────
// Dashboard Stats (scoped to manager's bars)
// ──────────────────────────────────────────

export async function getManagerDashboardStats(barIds: string[]) {
  const user = await verifyManagerSession();
  if (!user) throw new Error("Unauthorized");

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [
    totalTables,
    todayReservations,
    totalRevenue,
    recentReservations,
    bars,
  ] = await Promise.all([
    prisma.barTable.count({
      where: { barId: { in: barIds }, isActive: true },
    }),
    prisma.reservation.count({
      where: {
        table: { barId: { in: barIds } },
        reserveDate: { gte: today, lt: tomorrow },
        status: { in: ["PENDING", "CONFIRMED"] },
      },
    }),
    prisma.payment.aggregate({
      where: {
        status: "COMPLETED",
        reservation: {
          table: { barId: { in: barIds } },
        },
      },
      _sum: { amount: true },
    }),
    prisma.reservation.findMany({
      where: {
        table: { barId: { in: barIds } },
      },
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        table: {
          include: {
            bar: { select: { name: true } },
          },
        },
      },
    }),
    prisma.bar.findMany({
      where: { id: { in: barIds } },
      select: { name: true },
    }),
  ]);

  return {
    totalTables,
    todayReservations,
    totalRevenue: totalRevenue._sum.amount || 0,
    recentReservations,
    barNames: bars.map((b) => b.name),
  };
}

// ──────────────────────────────────────────
// Tables (scoped)
// ──────────────────────────────────────────

export async function getManagerTables(barIds: string[]) {
  const user = await verifyManagerSession();
  if (!user) throw new Error("Unauthorized");

  return prisma.barTable.findMany({
    where: { barId: { in: barIds } },
    orderBy: [{ barId: "asc" }, { tableNumber: "asc" }],
    include: {
      bar: { select: { id: true, name: true } },
    },
  });
}

// ──────────────────────────────────────────
// Reservations (scoped)
// ──────────────────────────────────────────

export async function getManagerReservations(
  barIds: string[],
  filters?: {
    status?: string;
    date?: string;
  }
) {
  const user = await verifyManagerSession();
  if (!user) throw new Error("Unauthorized");

  const where: Record<string, unknown> = {
    table: { barId: { in: barIds } },
  };

  if (filters?.status) {
    where.status = filters.status;
  }

  if (filters?.date) {
    const date = new Date(filters.date);
    date.setHours(0, 0, 0, 0);
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    where.reserveDate = { gte: date, lt: nextDay };
  }

  return prisma.reservation.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, email: true } },
      table: {
        include: {
          bar: { select: { id: true, name: true } },
        },
      },
      payment: true,
    },
  });
}

// ──────────────────────────────────────────
// Manager Mutations (scoped)
// ──────────────────────────────────────────

export async function managerConfirmReservation(id: string) {
  const user = await verifyManagerSession();
  if (!user) return { success: false, error: "ไม่มีสิทธิ์" };

  try {
    const reservation = await prisma.reservation.findUnique({
      where: { id },
      include: { table: true },
    });

    if (!reservation) return { success: false, error: "ไม่พบการจอง" };

    // Verify manager has access to this bar
    const hasAccess = await verifyManagerAccess(reservation.table.barId);
    if (!hasAccess) return { success: false, error: "ไม่มีสิทธิ์จัดการร้านนี้" };

    await prisma.reservation.update({
      where: { id },
      data: { status: "CONFIRMED" },
    });

    revalidatePath("/manager/reservations");
    revalidatePath("/my-reservations");
    revalidatePath(`/reserve/${reservation.table.barId}/tables`);
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถยืนยันการจองได้" };
  }
}

export async function managerCancelReservation(id: string) {
  const user = await verifyManagerSession();
  if (!user) return { success: false, error: "ไม่มีสิทธิ์" };

  try {
    const reservation = await prisma.reservation.findUnique({
      where: { id },
      include: { table: true },
    });

    if (!reservation) return { success: false, error: "ไม่พบการจอง" };

    const hasAccess = await verifyManagerAccess(reservation.table.barId);
    if (!hasAccess) return { success: false, error: "ไม่มีสิทธิ์จัดการร้านนี้" };

    if (reservation.status === "CANCELLED") {
      return { success: false, error: "การจองนี้ถูกยกเลิกแล้ว" };
    }

    await prisma.reservation.update({
      where: { id },
      data: { status: "CANCELLED" },
    });

    await prisma.payment.updateMany({
      where: { reservationId: id, status: "COMPLETED" },
      data: { status: "REFUNDED" },
    });

    revalidatePath("/manager/reservations");
    revalidatePath("/my-reservations");
    revalidatePath(`/reserve/${reservation.table.barId}/tables`);
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถยกเลิกการจองได้" };
  }
}
