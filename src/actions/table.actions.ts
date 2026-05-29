"use server";

import prisma from "@/lib/prisma";
import { tableSchema } from "@/utils/validators";
import { revalidatePath } from "next/cache";

// ──────────────────────────────────────────
// Queries
// ──────────────────────────────────────────

export async function getTablesByBarId(barId: string) {
  return prisma.barTable.findMany({
    where: { barId, isActive: true },
    orderBy: { tableNumber: "asc" },
  });
}

export async function getTablesWithAvailability(barId: string, date: string) {
  const reserveDate = new Date(date);
  reserveDate.setHours(0, 0, 0, 0);

  const nextDay = new Date(reserveDate);
  nextDay.setDate(nextDay.getDate() + 1);

  const tables = await prisma.barTable.findMany({
    where: { barId, isActive: true },
    orderBy: { tableNumber: "asc" },
    include: {
      reservations: {
        where: {
          reserveDate: {
            gte: reserveDate,
            lt: nextDay,
          },
          status: { in: ["PENDING", "CONFIRMED"] },
        },
      },
    },
  });

  return tables.map((table) => ({
    ...table,
    isAvailable: table.reservations.length === 0,
    reservations: undefined, // Don't expose reservation details
  }));
}

export async function getAllTablesAdmin(barId?: string) {
  return prisma.barTable.findMany({
    where: barId ? { barId } : {},
    orderBy: [{ barId: "asc" }, { tableNumber: "asc" }],
    include: {
      bar: { select: { id: true, name: true } },
    },
  });
}

// ──────────────────────────────────────────
// Mutations (Admin)
// ──────────────────────────────────────────

export async function createTable(formData: FormData) {
  const raw = {
    barId: formData.get("barId") as string,
    tableNumber: formData.get("tableNumber") as string,
    seats: formData.get("seats") as string,
    pricePerNight: formData.get("pricePerNight") as string,
  };

  const validated = tableSchema.safeParse(raw);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0].message };
  }

  try {
    await prisma.barTable.create({ data: validated.data });
    revalidatePath("/admin/tables");
    return { success: true };
  } catch {
    return {
      success: false,
      error: "ไม่สามารถสร้างโต๊ะได้ หมายเลขโต๊ะอาจซ้ำ",
    };
  }
}

export async function updateTable(id: string, formData: FormData) {
  const raw = {
    barId: formData.get("barId") as string,
    tableNumber: formData.get("tableNumber") as string,
    seats: formData.get("seats") as string,
    pricePerNight: formData.get("pricePerNight") as string,
  };

  const validated = tableSchema.safeParse(raw);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0].message };
  }

  try {
    await prisma.barTable.update({ where: { id }, data: validated.data });
    revalidatePath("/admin/tables");
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถอัปเดตโต๊ะได้" };
  }
}

export async function toggleTableActive(id: string) {
  try {
    const table = await prisma.barTable.findUnique({ where: { id } });
    if (!table) return { success: false, error: "ไม่พบโต๊ะ" };

    await prisma.barTable.update({
      where: { id },
      data: { isActive: !table.isActive },
    });
    revalidatePath("/admin/tables");
    revalidatePath(`/reserve/${table.barId}/tables`);
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถอัปเดตสถานะโต๊ะได้" };
  }
}

export async function toggleTableFormAction(formData: FormData) {
  const id = formData.get("id") as string;
  if (id) await toggleTableActive(id);
}

export async function deleteTable(id: string) {
  try {
    await prisma.barTable.delete({ where: { id } });
    revalidatePath("/admin/tables");
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถลบโต๊ะได้ อาจมีการจองอยู่" };
  }
}

// ──────────────────────────────────────────
// Floor Plan Actions
// ──────────────────────────────────────────

export async function saveFloorPlan(
  barId: string,
  tables: { id: string; posX: number; posY: number; width: number; height: number }[]
) {
  try {
    await prisma.$transaction(
      tables.map((t) =>
        prisma.barTable.update({
          where: { id: t.id },
          data: {
            posX: t.posX,
            posY: t.posY,
            width: t.width,
            height: t.height,
          },
        })
      )
    );
    revalidatePath("/admin/tables");
    revalidatePath(`/reserve/${barId}/tables`);
    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถบันทึกแผนผังได้" };
  }
}

export async function createTableWithPosition(data: {
  barId: string;
  tableNumber: number;
  seats: number;
  pricePerNight: number;
  posX: number;
  posY: number;
  width: number;
  height: number;
}) {
  try {
    const table = await prisma.barTable.create({ data });
    revalidatePath("/admin/tables");
    return { success: true, table };
  } catch {
    return { success: false, error: "ไม่สามารถสร้างโต๊ะได้" };
  }
}
