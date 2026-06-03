"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerUser } from "@/actions/auth.actions";
import styles from "./register.module.css";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await registerUser(formData);

    if (result.success) {
      router.push("/login?registered=true");
    } else {
      setError(result.error || "เกิดข้อผิดพลาด");
      setLoading(false);
    }
  }

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoAccent}>BAR</span>BOOK
        </Link>
        <h1 className={styles.title}>สมัครสมาชิก</h1>
        <p className={styles.subtitle}>สร้างบัญชีเพื่อเริ่มจองร้านเหล้า</p>
      </div>

      {error && (
        <div className={styles.errorMessage}>
          <span>⚠️</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.inputGroup}>
          <label htmlFor="name" className={styles.label}>ชื่อ</label>
          <input id="name" name="name" type="text" placeholder="ชื่อของคุณ" className={styles.input} required />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="email" className={styles.label}>อีเมล</label>
          <input id="email" name="email" type="email" placeholder="your@email.com" className={styles.input} required />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="password" className={styles.label}>รหัสผ่าน</label>
          <input id="password" name="password" type="password" placeholder="อย่างน้อย 6 ตัวอักษร" className={styles.input} required minLength={6} />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="confirmPassword" className={styles.label}>ยืนยันรหัสผ่าน</label>
          <input id="confirmPassword" name="confirmPassword" type="password" placeholder="กรอกรหัสผ่านอีกครั้ง" className={styles.input} required />
        </div>

        <button type="submit" className={styles.submitBtn} disabled={loading} id="register-submit">
          {loading ? <span className={styles.spinner} /> : "สมัครสมาชิก"}
        </button>
      </form>

      <p className={styles.footer}>
        มีบัญชีอยู่แล้ว?{" "}
        <Link href="/login" className={styles.link}>เข้าสู่ระบบ</Link>
      </p>
    </div>
  );
}
