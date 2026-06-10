"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { requireAdminOrManager } from "@/lib/auth-utils";

import { 
  sendLinePushMessage, 
  buildNewReservationMessage,
  buildCustomerReservationMessage,
  buildCustomerStatusUpdateMessage,
  buildManagerStatusUpdateMessage
} from "@/lib/line-notify";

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

  const { allowedBarIds } = await requireAdminOrManager();

  if (filters?.status) {
    where.status = filters.status;
  }

  if (allowedBarIds) {
    if (filters?.barId && !allowedBarIds.includes(filters.barId)) {
      return []; // Requesting bar they don't own
    }
    where.table = { barId: filters?.barId || { in: allowedBarIds } };
  } else if (filters?.barId) {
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
    const table = await prisma.barTable.findUnique({
      where: { id: tableId },
      include: { bar: { select: { id: true, name: true, lineChannelToken: true, lineTargetId: true } } },
    });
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

    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { lineUserId: true, name: true, email: true },
    });

    // 🔔 Send LINE push message to bar manager & customer (fire-and-forget)
    if (table.bar.lineChannelToken) {
      // 1. Notify Manager
      if (table.bar.lineTargetId) {
        const managerMsg = buildNewReservationMessage({
          barName: table.bar.name,
          tableNumber: table.tableNumber,
          seats: table.seats,
          reserveDate,
          totalPrice: table.pricePerNight,
          customerName: currentUser?.name || currentUser?.email || "ไม่ระบุชื่อ",
        });
        sendLinePushMessage(table.bar.lineChannelToken, table.bar.lineTargetId, managerMsg).catch(() => {});
      }

      // 2. Notify Customer (if they logged in via LINE)
      if (currentUser?.lineUserId) {
        const customerMsg = buildCustomerReservationMessage({
          barName: table.bar.name,
          tableNumber: table.tableNumber,
          reserveDate,
        });
        sendLinePushMessage(table.bar.lineChannelToken, currentUser.lineUserId, customerMsg).catch(() => {});
      }
    }

    revalidatePath("/my-reservations");
    revalidatePath(`/reserve/${table.bar.id}/tables`);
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
      include: { 
        table: { include: { bar: true } },
        user: { select: { lineUserId: true } }
      },
    });

    if (!reservation) {
      return { success: false, error: "ไม่พบการจอง" };
    }

    // Only allow owner, admin, or manager of that specific bar to cancel
    const isOwner = reservation.userId === session.user.id;
    const isAdmin = (session.user as { role?: string }).role === "ADMIN";
    
    let isManagerOfBar = false;
    if ((session.user as { role?: string }).role === "BAR_MANAGER") {
      const manager = await prisma.barManager.findUnique({
        where: { userId_barId: { userId: session.user.id, barId: reservation.table.barId } }
      });
      if (manager) isManagerOfBar = true;
    }

    if (!isOwner && !isAdmin && !isManagerOfBar) {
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

    // Notify Customer
    if (reservation.table.bar.lineChannelToken && reservation.user.lineUserId) {
      const msg = buildCustomerStatusUpdateMessage({
        barName: reservation.table.bar.name,
        tableNumber: reservation.table.tableNumber,
        reserveDate: reservation.reserveDate,
        status: "CANCELLED"
      });
      sendLinePushMessage(reservation.table.bar.lineChannelToken, reservation.user.lineUserId, msg).catch(() => {});
    }

    // Notify Manager/Admin
    if (reservation.table.bar.lineChannelToken && reservation.table.bar.lineTargetId) {
      const msg = buildManagerStatusUpdateMessage({
        barName: reservation.table.bar.name,
        tableNumber: reservation.table.tableNumber,
        reserveDate: reservation.reserveDate,
        status: "CANCELLED"
      });
      sendLinePushMessage(reservation.table.bar.lineChannelToken, reservation.table.bar.lineTargetId, msg).catch(() => {});
    }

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
    const { allowedBarIds } = await requireAdminOrManager();
    const reservation = await prisma.reservation.findUnique({ 
      where: { id }, 
      include: { 
        table: { include: { bar: true } },
        user: { select: { lineUserId: true } }
      } 
    });
    
    if (!reservation) {
      return { success: false, error: "ไม่พบการจอง" };
    }

    if (allowedBarIds && !allowedBarIds.includes(reservation.table.barId)) {
      return { success: false, error: "ไม่มีสิทธิ์ยืนยันการจองนี้" };
    }

    await prisma.reservation.update({
      where: { id },
      data: { status: "CONFIRMED" },
    });

    // Notify Customer
    if (reservation.table.bar.lineChannelToken && reservation.user.lineUserId) {
      const msg = buildCustomerStatusUpdateMessage({
        barName: reservation.table.bar.name,
        tableNumber: reservation.table.tableNumber,
        reserveDate: reservation.reserveDate,
        status: "CONFIRMED"
      });
      sendLinePushMessage(reservation.table.bar.lineChannelToken, reservation.user.lineUserId, msg).catch(() => {});
    }

    // Notify Manager/Admin
    if (reservation.table.bar.lineChannelToken && reservation.table.bar.lineTargetId) {
      const msg = buildManagerStatusUpdateMessage({
        barName: reservation.table.bar.name,
        tableNumber: reservation.table.tableNumber,
        reserveDate: reservation.reserveDate,
        status: "CONFIRMED"
      });
      sendLinePushMessage(reservation.table.bar.lineChannelToken, reservation.table.bar.lineTargetId, msg).catch(() => {});
    }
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
  const { allowedBarIds } = await requireAdminOrManager();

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
    prisma.bar.count({ 
      where: allowedBarIds ? { id: { in: allowedBarIds }, isActive: true } : { isActive: true } 
    }),
    prisma.barTable.count({ 
      where: allowedBarIds ? { barId: { in: allowedBarIds }, isActive: true } : { isActive: true } 
    }),
    prisma.reservation.count({
      where: {
        reserveDate: { gte: today, lt: tomorrow },
        status: { in: ["PENDING", "CONFIRMED"] },
        ...(allowedBarIds ? { table: { barId: { in: allowedBarIds } } } : {}),
      },
    }),
    prisma.payment.aggregate({
      where: { 
        status: "COMPLETED",
        ...(allowedBarIds ? { reservation: { table: { barId: { in: allowedBarIds } } } } : {}),
      },
      _sum: { amount: true },
    }),
    prisma.reservation.findMany({
      take: 5,
      where: allowedBarIds ? { table: { barId: { in: allowedBarIds } } } : undefined,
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
