"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// ──────────────────────────────────────────
// Queries
// ──────────────────────────────────────────

export async function getMyReservations() {
  const session = await auth();
  if (!session?.user?.id) return [];

  return prisma.reservation.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      table: {
        include: {
          bar: { select: { id: true, name: true, imageUrl: true, location: true } },
        },
      },
      payment: true,
    },
  });
}

export async function getReservationById(id: string) {
  return prisma.reservation.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      table: {
        include: {
          bar: true,
        },
      },
      payment: true,
    },
  });
}

export async function getAllReservationsAdmin(filters?: {
  status?: string;
  barId?: string;
  date?: string;
}) {
  const where: Record<string, unknown> = {};

  if (filters?.status) {
    where.status = filters.status;
  }

  if (filters?.barId) {
    where.table = { barId: filters.barId };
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
// Mutations
// ──────────────────────────────────────────

export async function createReservation(tableId: string, date: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };
  }

  try {
    // Verify table exists and is active
    const table = await prisma.barTable.findUnique({ where: { id: tableId } });
    if (!table || !table.isActive) {
      return { success: false, error: "ไม่พบโต๊ะที่เลือก" };
    }

    // Check if table is already reserved for this date
    const reserveDate = new Date(date);
    reserveDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(reserveDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const existing = await prisma.reservation.findFirst({
      where: {
        tableId,
        reserveDate: { gte: reserveDate, lt: nextDay },
        status: { in: ["PENDING", "CONFIRMED"] },
      },
    });

    if (existing) {
      return { success: false, error: "โต๊ะนี้ถูกจองแล้วในวันที่เลือก" };
    }

    // Create reservation
    const reservation = await prisma.reservation.create({
      data: {
        userId: session.user.id,
        tableId,
        reserveDate,
        totalPrice: table.pricePerNight,
        status: "PENDING",
      },
    });

    revalidatePath("/my-reservations");
    revalidatePath(`/reserve/${table.barId}/tables`);
    return { success: true, reservationId: reservation.id };
  } catch {
    return { success: false, error: "ไม่สามารถสร้างการจองได้ กรุณาลองใหม่" };
  }
}

export async function cancelReservation(id: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };
  }

  try {
    const reservation = await prisma.reservation.findUnique({ 
      where: { id },
      include: { table: true },
    });

    if (!reservation) {
      return { success: false, error: "ไม่พบการจอง" };
    }

    // Only allow owner or admin to cancel
    if (
      reservation.userId !== session.user.id &&
      (session.user as { role?: string }).role !== "ADMIN"
    ) {
      return { success: false, error: "ไม่มีสิทธิ์ยกเลิกการจองนี้" };
    }

    if (reservation.status === "CANCELLED") {
      return { success: false, error: "การจองนี้ถูกยกเลิกแล้ว" };
    }

    await prisma.reservation.update({
      where: { id },
      data: { status: "CANCELLED" },
    });

    // If there's a payment, mark as refunded
    await prisma.payment.updateMany({
      where: { reservationId: id, status: "COMPLETED" },
      data: { status: "REFUNDED" },
    });

    revalidatePath("/my-reservations");
    revalidatePath("/admin/reservations");
    revalidatePath(`/reserve/${reservation.table.barId}/tables`);
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถยกเลิกการจองได้" };
  }
}

export async function confirmReservation(id: string) {
  try {
    const reservation = await prisma.reservation.update({
      where: { id },
      data: { status: "CONFIRMED" },
      include: { table: true },
    });
    revalidatePath("/admin/reservations");
    revalidatePath("/my-reservations");
    revalidatePath(`/reserve/${reservation.table.barId}/tables`);
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถยืนยันการจองได้" };
  }
}

// ──────────────────────────────────────────
// Stats (Admin)
// ──────────────────────────────────────────

export async function getDashboardStats() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [
    totalBars,
    totalTables,
    todayReservations,
    totalRevenue,
    recentReservations,
    totalUsers,
  ] = await Promise.all([
    prisma.bar.count({ where: { isActive: true } }),
    prisma.barTable.count({ where: { isActive: true } }),
    prisma.reservation.count({
      where: {
        reserveDate: { gte: today, lt: tomorrow },
        status: { in: ["PENDING", "CONFIRMED"] },
      },
    }),
    prisma.payment.aggregate({
      where: { status: "COMPLETED" },
      _sum: { amount: true },
    }),
    prisma.reservation.findMany({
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
    prisma.user.count(),
  ]);

  return {
    totalBars,
    totalTables,
    todayReservations,
    totalRevenue: totalRevenue._sum.amount || 0,
    recentReservations,
    totalUsers,
  };
}
