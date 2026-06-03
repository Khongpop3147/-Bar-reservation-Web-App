"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginAction } from "@/actions/auth.actions";
import styles from "./login.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await loginAction(formData);

    if (result.success) {
      router.push("/");
      router.refresh();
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
        <h1 className={styles.title}>เข้าสู่ระบบ</h1>
        <p className={styles.subtitle}>ยินดีต้อนรับกลับ เข้าสู่ระบบเพื่อจองโต๊ะ</p>
      </div>

      {error && (
        <div className={styles.errorMessage}>
          <span>⚠️</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.inputGroup}>
          <label htmlFor="email" className={styles.label}>
            อีเมล
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="your@email.com"
            className={styles.input}
            required
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="password" className={styles.label}>
            รหัสผ่าน
          </label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            className={styles.input}
            required
          />
        </div>

        <button
          type="submit"
          className={styles.submitBtn}
          disabled={loading}
          id="login-submit"
        >
          {loading ? (
            <span className={styles.spinner} />
          ) : (
            "เข้าสู่ระบบ"
          )}
        </button>
      </form>

      <p className={styles.footer}>
        ยังไม่มีบัญชี?{" "}
        <Link href="/register" className={styles.link}>
          สมัครสมาชิก
        </Link>
      </p>
    </div>
  );
}
