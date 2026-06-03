"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// ──────────────────────────────────────────
// Mutations
// ──────────────────────────────────────────

export async function processPayment(
  reservationId: string,
  method: "CREDIT_CARD" | "PROMPTPAY" | "CASH"
) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };
  }

  try {
    // Find the reservation
    const reservation = await prisma.reservation.findUnique({
      where: { id: reservationId },
      include: { payment: true },
    });

    if (!reservation) {
      return { success: false, error: "ไม่พบการจอง" };
    }

    // Verify ownership
    if (reservation.userId !== session.user.id) {
      return { success: false, error: "ไม่มีสิทธิ์ชำระเงินสำหรับการจองนี้" };
    }

    // Check if already paid
    if (reservation.payment?.status === "COMPLETED") {
      return { success: false, error: "การจองนี้ชำระเงินแล้ว" };
    }

    if (reservation.status === "CANCELLED") {
      return { success: false, error: "ไม่สามารถชำระเงินสำหรับการจองที่ยกเลิกแล้ว" };
    }

    // Simulate payment processing (mock)
    // In production, integrate with Stripe/PromptPay here
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Create or update payment record
    if (reservation.payment) {
      await prisma.payment.update({
        where: { id: reservation.payment.id },
        data: {
          method,
          status: "COMPLETED",
          paidAt: new Date(),
        },
      });
    } else {
      await prisma.payment.create({
        data: {
          reservationId,
          amount: reservation.totalPrice,
          method,
          status: "COMPLETED",
          paidAt: new Date(),
        },
      });
    }

    // Update reservation status to confirmed
    await prisma.reservation.update({
      where: { id: reservationId },
      data: { status: "CONFIRMED" },
    });

    revalidatePath("/my-reservations");
    revalidatePath("/admin/reservations");
    return { success: true };
  } catch {
    return { success: false, error: "การชำระเงินล้มเหลว กรุณาลองใหม่" };
  }
}
