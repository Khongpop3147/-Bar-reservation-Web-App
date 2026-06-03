import { z } from "zod";

/**
 * Validation schemas using Zod
 */

export const loginSchema = z.object({
  email: z.string().email("กรุณากรอกอีเมลที่ถูกต้อง"),
  password: z.string().min(1, "กรุณากรอกรหัสผ่าน"),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, "ชื่อต้องมีอย่างน้อย 2 ตัวอักษร"),
    email: z.string().email("กรุณากรอกอีเมลที่ถูกต้อง"),
    password: z.string().min(6, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"),
    confirmPassword: z.string().min(1, "กรุณายืนยันรหัสผ่าน"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "รหัสผ่านไม่ตรงกัน",
    path: ["confirmPassword"],
  });

export const barSchema = z.object({
  name: z.string().min(1, "กรุณากรอกชื่อร้าน"),
  description: z.string().min(10, "คำอธิบายต้องมีอย่างน้อย 10 ตัวอักษร"),
  imageUrl: z.string().url("กรุณากรอก URL รูปภาพที่ถูกต้อง").or(z.string().startsWith("/")),
  location: z.string().min(1, "กรุณากรอกที่ตั้ง"),
  openTime: z.string().regex(/^\d{2}:\d{2}$/, "รูปแบบเวลาไม่ถูกต้อง (HH:mm)"),
  closeTime: z.string().regex(/^\d{2}:\d{2}$/, "รูปแบบเวลาไม่ถูกต้อง (HH:mm)"),
});

export const tableSchema = z.object({
  barId: z.string().min(1, "กรุณาเลือกร้าน"),
  tableNumber: z.coerce.number().int().positive("หมายเลขโต๊ะต้องเป็นจำนวนเต็มบวก"),
  seats: z.coerce.number().int().min(1, "จำนวนที่นั่งต้องมีอย่างน้อย 1").max(20, "จำนวนที่นั่งสูงสุด 20"),
  pricePerNight: z.coerce.number().positive("ราคาต้องมากกว่า 0"),
});

export const reservationSchema = z.object({
  tableId: z.string().min(1, "กรุณาเลือกโต๊ะ"),
  reserveDate: z.string().min(1, "กรุณาเลือกวันที่"),
});

export const paymentSchema = z.object({
  reservationId: z.string().min(1),
  method: z.enum(["CREDIT_CARD", "PROMPTPAY", "CASH"]),
});

// Type inference from schemas
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type BarInput = z.infer<typeof barSchema>;
export type TableInput = z.infer<typeof tableSchema>;
export type ReservationInput = z.infer<typeof reservationSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;
