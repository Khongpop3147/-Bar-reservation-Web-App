"use server";

import { hash } from "bcryptjs";
import { signIn } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { loginSchema, registerSchema } from "@/utils/validators";
import { AuthError } from "next-auth";

export async function registerUser(formData: FormData) {
  const raw = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    confirmPassword: formData.get("confirmPassword") as string,
  };

  const validated = registerSchema.safeParse(raw);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0].message };
  }

  try {
    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email: validated.data.email },
    });

    if (existing) {
      return { success: false, error: "อีเมลนี้ถูกใช้งานแล้ว" };
    }

    // Hash password and create user
    const passwordHash = await hash(validated.data.password, 12);
    await prisma.user.create({
      data: {
        name: validated.data.name,
        email: validated.data.email,
        passwordHash,
      },
    });

    return { success: true };
  } catch {
    return { success: false, error: "ไม่สามารถสร้างบัญชีได้ กรุณาลองใหม่" };
  }
}

export async function loginAction(formData: FormData) {
  const raw = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const validated = loginSchema.safeParse(raw);
  if (!validated.success) {
    return { success: false, error: validated.error.issues[0].message };
  }

  try {
    await signIn("credentials", {
      email: validated.data.email,
      password: validated.data.password,
      redirect: false,
    });

    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
    }
    throw error;
  }
}

export async function loginWithLineAction() {
  await signIn("line", { redirectTo: "/" });
}
