"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerUser, loginWithLineAction } from "@/actions/auth.actions";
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

      <div className={styles.divider}>
        <span>หรือ</span>
      </div>

      <form action={loginWithLineAction}>
        <button type="submit" className={styles.lineBtn}>
          <svg viewBox="0 0 24 24" className={styles.lineIcon}>
            <path fill="currentColor" d="M24 10.304c0-5.369-5.383-9.738-12-9.738-6.616 0-12 4.369-12 9.738 0 4.814 3.556 8.846 8.384 9.61.325.07.75.213.856.51.096.269.062.684.03.95l-.164 1.002c-.042.261-.202 1.037.91.567 1.112-.471 6.007-3.535 8.528-6.302 3.518-3.791 5.456-6.34 5.456-6.337zm-14.86 1.48h-2.188v-2.734c0-.361-.292-.656-.656-.656s-.656.295-.656.656v3.39c0 .361.292.656.656.656h2.844c.361 0 .656-.295.656-.656s-.295-.656-.656-.656zm6.812-2.734v3.39c0 .361-.292.656-.656.656h-2.188v-3.39c0-.361.292-.656.656-.656s.656.295.656.656zm-5.469.656v2.734c0 .361-.292.656-.656.656s-.656-.295-.656-.656v-3.39c0-.361.292-.656.656-.656s.656.295.656.656v.656h.656v-.656c0-.361.292-.656.656-.656s.656.295.656.656v3.39c0 .361-.292.656-.656.656s-.656-.295-.656-.656v-2.734zm5.469-1.312h-2.844c-.361 0-.656.295-.656.656v.656h.656v-.656h2.188v2.734h-2.188v-.656h-.656v1.312c0 .361.292.656.656.656h2.844c.361 0 .656-.295.656-.656s-.295-.656-.656-.656h-2.188v-.656h2.188c.361 0 .656-.295.656-.656v-.656c0-.361-.292-.656-.656-.656z"/>
          </svg>
          เข้าสู่ระบบด้วย LINE
        </button>
      </form>

      <p className={styles.footer}>
        มีบัญชีอยู่แล้ว?{" "}
        <Link href="/login" className={styles.link}>เข้าสู่ระบบ</Link>
      </p>
    </div>
  );
}
